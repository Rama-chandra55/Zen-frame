const studyKeywordsEl = document.getElementById("studyKeywords");
const entertainmentKeywordsEl = document.getElementById("entertainmentKeywords");
const whitelistChannelsEl = document.getElementById("whitelistChannels");
const blacklistChannelsEl = document.getElementById("blacklistChannels");
const blockShortsEl = document.getElementById("blockShorts");
const saveBtn = document.getElementById("saveBtn");
const savedMsg = document.getElementById("savedMsg");

function toLines(arr) {
  return (arr || []).join("\n");
}

function fromLines(text) {
  return text
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function load() {
  chrome.storage.sync.get(null, (data) => {
    studyKeywordsEl.value = toLines(data.studyKeywords);
    entertainmentKeywordsEl.value = toLines(data.entertainmentKeywords);
    whitelistChannelsEl.value = toLines(data.whitelistChannels);
    blacklistChannelsEl.value = toLines(data.blacklistChannels);
    blockShortsEl.checked = data.blockShorts !== false;

    const mode = data.mode || "blocklist";
    document.querySelector(`input[name="mode"][value="${mode}"]`).checked = true;
  });
}

saveBtn.addEventListener("click", () => {
  const mode = document.querySelector('input[name="mode"]:checked').value;
  chrome.storage.sync.set(
    {
      mode,
      blockShorts: blockShortsEl.checked,
      studyKeywords: fromLines(studyKeywordsEl.value),
      entertainmentKeywords: fromLines(entertainmentKeywordsEl.value),
      whitelistChannels: fromLines(whitelistChannelsEl.value),
      blacklistChannels: fromLines(blacklistChannelsEl.value)
    },
    () => {
      savedMsg.style.display = "inline";
      setTimeout(() => (savedMsg.style.display = "none"), 1800);
    }
  );
});

load();
