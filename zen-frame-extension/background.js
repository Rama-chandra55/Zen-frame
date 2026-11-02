const DEFAULT_SETTINGS = {
  enabled: true,
  mode: "blocklist",
  blockShorts: true,
  studyKeywords: [
    "tutorial", "lecture", "lesson", "course", "learn", "learning",
    "education", "educational", "study", "studying", "exam", "exams",
    "university", "college", "academy", "khan academy", "crash course",
    "mit ocw", "professor", "physics", "chemistry", "biology",
    "mathematics", "math", "algebra", "calculus", "geometry",
    "programming", "coding", "developer", "python", "javascript",
    "java", "c++", "data structure", "algorithm", "machine learning",
    "artificial intelligence", "engineering", "science", "research",
    "thesis", "gate exam", "upsc", "neet", "jee", "ielts", "toefl",
    "gre", "gmat", "certification", "bootcamp", "documentary",
    "how to", "explained", "concept", "notes", "revision", "syllabus",
    "textbook", "interview preparation", "dsa", "leetcode",
    "system design", "quantum computing", "deep learning", "data science"
  ],
  entertainmentKeywords: [
    "prank", "pranks", "funny", "comedy", "meme", "memes", "reaction",
    "reacting", "gameplay", "gaming", "let's play", "vlog", "vlogging",
    "challenge", "movie trailer", "trailer", "teaser", "official video",
    "music video", "song", "songs", "lyrics", "lyrical", "lyric video",
    "dance", "tiktok", "shorts compilation", "celebrity", "gossip",
    "drama", "roast", "highlights", "football match", "cricket highlights",
    "wwe", "romance", "love story", "horror movie", "comedy sketch",
    "standup comedy", "troll", "funniest", "satisfying", "asmr",
    "unboxing haul", "fashion haul", "web series", "episode",
    "season finale", "celebrity interview",
    "movie", "full movie", "full video song", "video song",
    "audio jukebox", "jukebox", "official audio", "official trailer",
    "single track", "movie scene", "pre release event", "audio launch",
    "kollywood", "tollywood", "bollywood", "cinema", "ott release",
    "whatsapp status", "status video", "trending song", "viral video",
    "instagram reel", "reels", "item song", "mass bgm", "climax scene",
    "t-series", "sony music", "think music", "zee music company",
    "aditya music", "saregama", "lahari music", "goldmines", "shemaroo",
    "sun tv", "star vijay", "zee tamil", "colors tv"
  ],
  whitelistChannels: [],
  blacklistChannels: []
};

function mergeUniqueKeywords(existing, defaults) {
  const list = Array.isArray(existing) ? existing.slice() : [];
  const lowerSet = new Set(list.map((s) => s.toLowerCase()));
  for (const k of defaults) {
    if (!lowerSet.has(k.toLowerCase())) {
      list.push(k);
      lowerSet.add(k.toLowerCase());
    }
  }
  return list;
}

chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === "install") {
    await chrome.storage.sync.set(DEFAULT_SETTINGS);
    await chrome.storage.local.set({ blockedCount: 0, blockedToday: 0, statsDate: new Date().toDateString() });
    return;
  }

  if (details.reason === "update") {
    // Merge newly-added default keywords into existing settings without
    // touching anything the user has customized (added, edited, or removed).
    const data = await chrome.storage.sync.get(null);
    const updated = {
      ...DEFAULT_SETTINGS,
      ...data,
      studyKeywords: mergeUniqueKeywords(data.studyKeywords, DEFAULT_SETTINGS.studyKeywords),
      entertainmentKeywords: mergeUniqueKeywords(data.entertainmentKeywords, DEFAULT_SETTINGS.entertainmentKeywords)
    };
    await chrome.storage.sync.set(updated);
  }
});
