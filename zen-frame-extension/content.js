(() => {
  let settings = null;
  let searchContext = null; // { studyHit, entHit } for the current /results search query, or null
  let pendingHideIncrement = 0;
  let flushTimer = null;
  let periodicTimer = null;

  const VIDEO_CONTAINER_SELECTORS = [
    "ytd-rich-item-renderer",
    "ytd-video-renderer",
    "ytd-compact-video-renderer",
    "ytd-grid-video-renderer",
    "ytd-playlist-renderer",
    "ytd-radio-renderer",
    "ytd-movie-renderer",
    "ytd-compact-movie-renderer",
    "ytd-show-renderer",
    "ytd-promoted-video-renderer",
    "ytd-display-ad-renderer",
    "ytd-in-feed-ad-layout-renderer",
    "ytd-brand-video-shelf-renderer",
    "ytd-compact-promoted-video-renderer"
  ].join(",");

  const SHORTS_SELECTORS = [
    "ytd-reel-item-renderer",
    "ytd-reel-shelf-renderer",
    "ytm-shorts-lockup-view-model",
    "ytm-shorts-lockup-view-model-v2",
    "ytd-rich-shelf-renderer[is-shorts]"
  ].join(",");

  // Old YouTube markup used stable ids/classes on these. Newer YouTube
  // (lockup / view-model based cards) uses different classes that shift
  // between experiments, so these lists are "best effort, first match wins" —
  // the aria-label / textContent fallback below is what actually keeps this
  // resilient when none of these match.
  const TITLE_SELECTORS = [
    "#video-title",
    "a#video-title",
    "yt-formatted-string#video-title",
    "h3 a",
    ".yt-lockup-metadata-view-model__title",
    "h3.yt-lockup-metadata-view-model__title span",
    "a.yt-lockup-metadata-view-model__title"
  ];
  const CHANNEL_SELECTORS = [
    "ytd-channel-name a",
    "#channel-name a",
    "#text.ytd-channel-name",
    ".ytd-channel-name",
    ".yt-content-metadata-view-model__metadata-row span",
    "yt-content-metadata-view-model span"
  ];

  function getText(el, selectors) {
    for (const sel of selectors) {
      const node = el.querySelector(sel);
      const text = node && node.textContent && node.textContent.trim();
      if (text) return text;
    }
    return "";
  }

  // Aggregate every readable signal on the card: visible text plus any
  // aria-label attributes. YouTube frequently puts the full accessible
  // title + channel + view-count string into an aria-label on the
  // thumbnail/title link, sometimes before (or instead of) the visible
  // text node is populated the way our TITLE_SELECTORS expect. This is a
  // deliberately noisy blob (duration, view counts, etc. included) — it's
  // used only for keyword matching, never for display.
  function getAggregateText(node) {
    let text = node.textContent ? node.textContent.trim() : "";
    if (node.getAttribute) {
      const selfLabel = node.getAttribute("aria-label");
      if (selfLabel) text += " " + selfLabel;
    }
    node.querySelectorAll?.("[aria-label]").forEach((el) => {
      const label = el.getAttribute("aria-label");
      if (label && label.length > 8) text += " " + label;
    });
    return text.trim();
  }

  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  // Word-boundary matching instead of plain substring search — avoids false
  // positives like a short keyword matching inside an unrelated word.
  function matchesAny(text, list) {
    return list.some((k) => {
      if (!k) return false;
      const escaped = escapeRegExp(k.toLowerCase());
      if (/^[\w\s-]+$/.test(k)) {
        return new RegExp(`\\b${escaped}\\b`, "i").test(text);
      }
      return text.includes(k.toLowerCase());
    });
  }

  function getSearchQuery() {
    if (!location.pathname.startsWith("/results")) return "";
    try {
      return new URLSearchParams(location.search).get("search_query") || "";
    } catch (e) {
      return "";
    }
  }

  function updateSearchContext() {
    const q = getSearchQuery();
    if (!q) {
      searchContext = null;
      return;
    }
    const qLower = q.toLowerCase();
    searchContext = {
      studyHit: matchesAny(qLower, settings.studyKeywords),
      entHit: matchesAny(qLower, settings.entertainmentKeywords)
    };
  }

  function classify(combinedText, channel) {
    const textLower = combinedText.toLowerCase();
    const channelLower = channel.toLowerCase();
    const combined = `${textLower} ${channelLower}`;

    if (settings.whitelistChannels.some((c) => c && channelLower.includes(c.toLowerCase()))) {
      return "show";
    }
    if (settings.blacklistChannels.some((c) => c && channelLower.includes(c.toLowerCase()))) {
      return "hide";
    }

    const studyHit = matchesAny(combined, settings.studyKeywords);
    const entHit = matchesAny(combined, settings.entertainmentKeywords);

    if (settings.mode === "strict") {
      return studyHit ? "show" : "hide";
    }

    // Search-intent-aware blocking: if the search query itself doesn't read
    // as study-related, treat the whole search as non-study and only let
    // through videos that themselves carry a recognizable study signal.
    // This is intentionally strict — a bare movie/song name search (no
    // keyword either way) used to fall through to normal blocklist logic
    // and let neutral-looking results (or ones with a coincidental
    // "tutorial"/"explained" in the title) slip past. Now search intent
    // wins over an individual video's own wording.
    if (searchContext && !searchContext.studyHit) {
      return studyHit ? "show" : "hide";
    }

    // Blocklist mode (feed/home pages, or a search that does read as study)
    if (entHit && !studyHit) return "hide";

    return "show";
  }

  function hideNode(node) {
    if (node.style.display !== "none") {
      node.style.display = "none";
      pendingHideIncrement += 1;
      scheduleFlush();
    }
  }

  function showNode(node) {
    node.style.display = "";
  }

  function scheduleFlush() {
    if (flushTimer) return;
    flushTimer = setTimeout(flushStats, 1500);
  }

  function flushStats() {
    flushTimer = null;
    if (pendingHideIncrement === 0) return;
    const inc = pendingHideIncrement;
    pendingHideIncrement = 0;
    chrome.storage.local.get(["blockedCount", "blockedToday", "statsDate"], (data) => {
      const today = new Date().toDateString();
      const sameDay = data.statsDate === today;
      chrome.storage.local.set({
        blockedCount: (data.blockedCount || 0) + inc,
        blockedToday: (sameDay ? (data.blockedToday || 0) : 0) + inc,
        statsDate: today
      });
    });
  }

  function processShortsContainer(node) {
    if (settings.blockShorts) {
      hideNode(node);
    }
    node.dataset.sfProcessed = "1";
  }

  function processVideoContainer(node) {
    const structuredTitle = getText(node, TITLE_SELECTORS);
    const channel = getText(node, CHANNEL_SELECTORS);
    const aggregateText = getAggregateText(node);

    if (!structuredTitle && !aggregateText) {
      // Completely empty skeleton — nothing to classify yet.
      return;
    }

    const classifyText = `${structuredTitle} ${aggregateText}`;
    const decision = classify(classifyText, channel);
    if (decision === "hide") {
      hideNode(node);
    } else {
      showNode(node);
    }

    // Only mark "done" once we got a proper structured title, OR after
    // several retries — this lets a card that first rendered with just an
    // aria-label/skeleton get re-classified once its real title text loads
    // in, without re-checking forever.
    const retries = parseInt(node.dataset.sfRetries || "0", 10);
    if (structuredTitle || retries >= 4) {
      node.dataset.sfProcessed = "1";
    } else {
      node.dataset.sfRetries = String(retries + 1);
    }
  }

  function scan(root) {
    if (!settings || !settings.enabled) return;

    if (root.matches && root.matches(SHORTS_SELECTORS)) {
      processShortsContainer(root);
    } else if (root.matches && root.matches(VIDEO_CONTAINER_SELECTORS)) {
      processVideoContainer(root);
    }

    root.querySelectorAll?.(SHORTS_SELECTORS).forEach(processShortsContainer);
    root.querySelectorAll?.(VIDEO_CONTAINER_SELECTORS).forEach(processVideoContainer);
  }

  function reprocessUnfinished() {
    if (!settings || !settings.enabled) return;
    document.querySelectorAll(VIDEO_CONTAINER_SELECTORS).forEach((n) => {
      if (n.dataset.sfProcessed !== "1") processVideoContainer(n);
    });
    document.querySelectorAll(SHORTS_SELECTORS).forEach((n) => {
      if (n.dataset.sfProcessed !== "1") processShortsContainer(n);
    });
  }

  function rescanAll() {
    updateSearchContext();

    if (!settings || !settings.enabled) {
      document.querySelectorAll(`${VIDEO_CONTAINER_SELECTORS},${SHORTS_SELECTORS}`).forEach((n) => {
        n.style.display = "";
      });
      return;
    }
    document.querySelectorAll(VIDEO_CONTAINER_SELECTORS).forEach((n) => {
      n.dataset.sfProcessed = "";
      n.dataset.sfRetries = "0";
      processVideoContainer(n);
    });
    document.querySelectorAll(SHORTS_SELECTORS).forEach((n) => {
      n.dataset.sfProcessed = "";
      processShortsContainer(n);
    });
  }

  const observer = new MutationObserver((mutations) => {
    if (!settings || !settings.enabled) return;
    for (const m of mutations) {
      if (m.type === "childList") {
        m.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) scan(node);
        });
      } else if (m.type === "characterData") {
        // Text filled in after the initial render (common on slow-loading
        // titles) — walk up to the nearest card and re-check it.
        const container = m.target.parentElement?.closest?.(
          `${VIDEO_CONTAINER_SELECTORS},${SHORTS_SELECTORS}`
        );
        if (container) {
          container.dataset.sfProcessed = "";
          scan(container);
        }
      }
    }
  });

  function startObserving() {
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true
    });
  }

  // YouTube is an SPA — full rescans on navigation between pages (covers
  // typing a new search query, clicking a video, going back, etc.).
  document.addEventListener("yt-navigate-finish", () => {
    setTimeout(rescanAll, 600);
  });

  function loadSettingsAndRun() {
    chrome.storage.sync.get(null, (data) => {
      settings = {
        enabled: true,
        mode: "blocklist",
        blockShorts: true,
        studyKeywords: [],
        entertainmentKeywords: [],
        whitelistChannels: [],
        blacklistChannels: [],
        ...data
      };
      rescanAll();
      startObserving();
      // Safety-net sweep: catches anything the observer missed (e.g. text
      // updates that don't fire a DOM event we're watching) without relying
      // on any single signal to be perfectly reliable.
      periodicTimer = setInterval(reprocessUnfinished, 1500);
    });
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync") return;
    chrome.storage.sync.get(null, (data) => {
      settings = { ...settings, ...data };
      rescanAll();
    });
  });

  loadSettingsAndRun();
})();
