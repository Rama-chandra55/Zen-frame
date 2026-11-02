# StudyFocus – YouTube Study Filter

## What's new in v1.3.0 — stricter search-result blocking

The previous version only auto-hid a whole search's results when the query
itself matched a known *entertainment* keyword. A bare movie or song name
(e.g. "MATTA", an artist's name) matches neither list, so it fell through to
normal per-video logic — and a video with a coincidental "explained" or
"tutorial" in its title could still slip past.

**Now the rule is flipped:** if your search query doesn't clearly read as
study-related (i.e. it doesn't hit anything in your study keyword list),
the whole search is treated as non-study — every result is hidden unless
that specific video's own title/channel also carries a real study signal,
or the channel is on your whitelist. Search intent now wins over an
individual video's wording, instead of the other way round.

This is deliberately strict, so one trade-off to know: if you search
something study-related using words that aren't in your study keyword list
(e.g. a niche framework name), it could get over-filtered too. If that
happens, add the missing term to your study keywords in Settings — that's
the one-click fix, and results update immediately without reloading the
extension.

## What's new in v1.2.0

Closes the remaining "1-2 videos still slip through" gaps:

- **More card types scanned**: added movie cards, show cards, promoted/ad
  video cards, and brand video shelves — previously only regular video cards
  were checked, so a promoted or "movie" style result could slide past
  untouched.
- **Accessible-label fallback**: if a card's title text hasn't finished
  rendering yet (or YouTube's markup shifts under an experiment), the
  extension now also reads `aria-label` attributes on the card, which
  YouTube usually fills with the full title + channel + view count even
  before the visible text node is ready. This makes matching far less
  dependent on exact class/id names holding steady.
- **Text-update watching**: previously a card was only re-checked when a
  whole new DOM node was inserted. Now text changes *inside* an
  already-inserted card (a title that fills in a beat later) trigger a
  re-check too, via `characterData` mutation observation.
- **Periodic safety-net sweep** every 1.5s that re-processes any card that
  never got a confident classification the first time — belt-and-suspenders
  against timing issues the observer alone might miss.

### Realistic expectation

This is keyword-based, not a real video-understanding model — a title with
literally no recognizable word in either list (rare, but possible) can still
slip through, and that's a fundamental limit of this approach, not a bug to
chase further. When you do spot a straggler, the fastest fix is one of:

- Add that **channel** to the blacklist in Settings (permanent, instant).
- Add the specific **word** from its title to the entertainment keyword list.

Both take effect immediately on already-open tabs — no need to reload the
extension.

## What's new in v1.1.0

- **Search-query-aware blocking.** Previously each video was only judged on
  its own title. Now, if the search you typed itself reads as entertainment
  (e.g. "MATTA full video", "prank videos"), *all* results from that search
  are hidden unless the individual video clearly matches a study keyword —
  so movie clips and songs with no obvious keyword in the title no longer
  slip through just because their own title looked neutral.
- **Much larger entertainment keyword list**, covering movies, music videos,
  jukeboxes, trailers, reels/status videos, and common Indian
  music-label/entertainment channel names (T-Series, Sun TV, Star Vijay,
  Zee Music, Aditya Music, Saregama, etc.) so mainstream movie/song content
  gets caught even outside of a search.
- **Word-boundary matching** instead of raw substring matching, so keywords
  like a hypothetical short "ai" don't accidentally match inside unrelated
  words (this also makes existing keywords more precise going forward).
- If you already had the extension loaded, your custom keyword/channel
  edits are preserved — the new default keywords are merged in alongside
  them, not overwritten.

### Applying this update to an already-installed copy

1. Replace the old folder's contents with the files from this zip (or
   unzip fresh and re-point "Load unpacked" at the new folder).
2. Go to `chrome://extensions`, find StudyFocus, and click the **reload**
   icon (circular arrow) on its card.
3. That's it — your saved keywords/channels/mode stay intact, and the new
   default entertainment keywords get merged in automatically.


A Chrome/Edge/Brave extension that hides entertainment / irrelevant videos on
YouTube's home page, search results, and recommendations sidebar — so mostly
study/educational content is left visible.

## How it works

- A content script (`content.js`) scans every video "card" YouTube renders
  (home feed, search results, watch-page recommendations, Shorts shelves).
- It reads the video's **title** and **channel name**, then classifies it
  using two keyword lists you control from the Settings page:
  - **Study keywords** — tutorial, lecture, course, physics, programming, exam, etc.
  - **Entertainment keywords** — prank, vlog, gameplay, meme, trailer, etc.
- Two modes:
  - **Blocklist mode** (default): hides a video only if it matches an
    entertainment keyword and does *not* also match a study keyword.
  - **Strict mode**: hides everything *except* videos that match a study
    keyword. Much stricter, but titles that don't clearly signal "study"
    (many do not) will get hidden too.
- Whitelist/blacklist specific channels to always show or always hide them,
  regardless of keywords.
- A `MutationObserver` re-scans as YouTube lazy-loads new videos while you
  scroll, and re-runs on YouTube's internal SPA navigation events (since
  YouTube doesn't do full page reloads between videos).
- All matching is done with simple string matching — no video is uploaded
  anywhere, nothing leaves your browser. Settings sync via
  `chrome.storage.sync` (so they follow you across signed-in Chrome
  profiles); block-count stats are kept in `chrome.storage.local`.

**Limitation to know going in:** this is keyword-based, not a real ML
classifier. It only reads what's visible in the title/channel name — it does
not watch the video or read the description. Expect some misses (e.g. a
study video titled cutely without any of your keywords) and some false
positives (e.g. "makeup tutorial" contains "tutorial"). Tune the keyword
lists in Settings to fit what you actually watch — that's the main lever.

## Folder contents

```
study-focus-extension/
├── manifest.json       Extension manifest (Manifest V3)
├── background.js       Seeds default settings on install
├── content.js          Core filtering logic, runs on youtube.com
├── popup.html/js       Toolbar popup: on/off toggle, stats, mode switch
├── options.html/js     Full settings page: keyword & channel lists
├── icons/               Toolbar icons
└── README.md           This file
```

## Setup (Chrome / Edge / Brave — Manifest V3 compatible)

1. **Download & unzip** this folder somewhere permanent (don't delete it
   after installing — the browser loads the extension directly from these
   files).
2. Open your browser and go to the extensions page:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
   - Brave: `brave://extensions`
3. Turn on **Developer mode** (toggle, usually top-right corner).
4. Click **Load unpacked**.
5. Select the `study-focus-extension` folder (the one containing
   `manifest.json` directly inside it).
6. The StudyFocus icon (🎓) should appear in your toolbar. Pin it for
   easy access (puzzle-piece icon → pin).
7. Open `youtube.com` — the home feed should immediately start hiding
   videos that match the default entertainment keywords.

## Using it

- **Click the toolbar icon** to:
  - Toggle filtering on/off instantly.
  - See how many videos have been hidden today / all-time.
  - Switch between Blocklist and Strict mode.
  - Jump to full Settings.
- **Open Settings** (gear icon in the popup, or right-click the extension
  icon → Options) to:
  - Edit the study/entertainment keyword lists (one per line, or comma
    separated).
  - Add channels you always trust (whitelist) or always want hidden
    (blacklist).
  - Toggle whether YouTube Shorts should be hidden outright (most Shorts
    are non-study content, so this is on by default).

Changes save immediately and apply to already-open YouTube tabs — you don't
need to reload the extension, just refresh the YouTube tab (or it'll pick up
on your next navigation within YouTube).

## Tuning tips

- If too much is getting hidden: switch to **Blocklist mode**, and remove
  overly broad entertainment keywords.
- If too much entertainment is slipping through: switch to **Strict mode**,
  or add more of the specific channels/keywords you want blocked to the
  blacklist/entertainment list.
- Add your favorite study channels to the **whitelist** so they're never
  hidden even if a title accidentally matches an entertainment keyword.

## Publishing it for yourself only (optional)

You don't need to publish this to the Chrome Web Store to use it personally
— "Load unpacked" keeps it installed as long as Developer mode stays on and
the folder isn't moved or deleted. If you ever want it on another computer,
just copy this folder over and repeat the "Load unpacked" step.
