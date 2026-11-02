const enabledToggle = document.getElementById("enabledToggle");
const modeSelect = document.getElementById("modeSelect");
const todayCount = document.getElementById("todayCount");
const totalCount = document.getElementById("totalCount");
const optionsBtn = document.getElementById("optionsBtn");
const resetStatsBtn = document.getElementById("resetStatsBtn");

function refreshStats() {
  chrome.storage.local.get(["blockedCount", "blockedToday", "statsDate"], (data) => {
    const today = new Date().toDateString();
    const sameDay = data.statsDate === today;
    todayCount.textContent = sameDay ? (data.blockedToday || 0) : 0;
    totalCount.textContent = data.blockedCount || 0;
  });
}

chrome.storage.sync.get(["enabled", "mode"], (data) => {
  enabledToggle.checked = data.enabled !== false;
  modeSelect.value = data.mode || "blocklist";
});

refreshStats();

enabledToggle.addEventListener("change", () => {
  chrome.storage.sync.set({ enabled: enabledToggle.checked });
});

modeSelect.addEventListener("change", () => {
  chrome.storage.sync.set({ mode: modeSelect.value });
});

optionsBtn.addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

resetStatsBtn.addEventListener("click", () => {
  chrome.storage.local.set(
    { blockedCount: 0, blockedToday: 0, statsDate: new Date().toDateString() },
    refreshStats
  );
});
