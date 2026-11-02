# Zen Frame 🧘‍♂️ — YouTube for Studying Only

[![Live App](https://img.shields.io/badge/Live_App-zen--frame.netlify.app-d62a32?style=for-the-badge&logo=netlify)](https://zen-frame.netlify.app/)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-success?style=for-the-badge&logo=googlechrome)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![Privacy Friendly](https://img.shields.io/badge/Privacy-100%25_Local-blue?style=for-the-badge&logo=shield)](https://github.com/Rama-chandra55/Zen-frame)
[![Supported Browsers](https://img.shields.io/badge/Browsers-Chrome_%7C_Edge_%7C_Brave-informational?style=for-the-badge&logo=googlechrome)](https://github.com/Rama-chandra55/Zen-frame)

> **"Study. Not scroll."**  
> Zen Frame is a lightweight, privacy-focused browser extension and companion web portal designed to turn YouTube into a distraction-free learning sanctuary. It intelligently hides entertainment, clickbait, pranks, video songs, movies, and shorts while preserving academic lectures, tutorials, and educational content.

---

## 🌐 Live Web Portal

Explore the live project web application, test the interactive feed filter simulator, and follow the interactive installation guide:

🔗 **[https://zen-frame.netlify.app/](https://zen-frame.netlify.app/)**

---

## ⚡ Key Highlights & Features

- 🎯 **Intent-Aware Search Filtering**: If your search query lacks clear educational intent (e.g. searching for a movie title, celebrity, or music track), Zen Frame suppresses distracting results unless individual videos demonstrate clear educational signals or come from your whitelisted channels.
- 🛑 **Automatic Shorts Eradication**: YouTube Shorts are built for endless algorithmic doomscrolling. Zen Frame automatically removes all Shorts shelves, reels, and video containers.
- 🛡️ **Two Powerful Filtering Modes**:
  - **Blocklist Mode (Default)**: Hides videos matching known entertainment keywords (gaming, pranks, vlogs, trailers, songs, reactions) unless they also contain verified study keywords.
  - **Strict Mode (Deep Work)**: Maximum discipline. Only videos explicitly matching your study keyword dictionary will ever be displayed.
- 🔤 **Accurate Word-Boundary Matching**: Uses regular expressions with word boundary guards (`\bkeyword\b`) to prevent false positives (e.g., short keywords won't accidentally trigger inside unrelated words).
- 🧩 **Dynamic YouTube DOM Resiliency**:
  - Scans over **14+ YouTube container elements** (home feed grids, search results, watch-next sidebars, brand video shelves, movie cards).
  - Listens to `MutationObserver` events for infinite scrolling.
  - Falls back to `aria-label` and aggregate text to handle YouTube's A/B layout experiments even when visual text nodes haven't finished rendering.
  - Runs a 1.5-second periodic safety sweep for maximum coverage.
- 🔒 **100% Client-Side & Private**:
  - Zero external servers or tracking pixels.
  - No video data or browsing activity leaves your browser.
  - Preferences and custom lists sync across your browser profiles via `chrome.storage.sync`.
  - Blocked video metrics are tracked locally via `chrome.storage.local`.
- ⚙️ **Full Customization**:
  - Edit study and entertainment keyword lists directly from the settings page.
  - Add favorite educational creators to your **Channel Whitelist** (always shown).
  - Add stubborn distracting channels to your **Channel Blacklist** (always hidden).
- 📊 **Real-Time Productivity Metrics**:
  - Track how many videos were intercepted and hidden today and throughout your all-time usage right from the extension popup.

---

## 📁 Repository Structure

```text
Zen-frame/
├── index.html                     # Landing page website (interactive simulator, guides)
├── zen-frame-extension/           # Complete source code for Chromium extension
│   ├── manifest.json              # Manifest V3 configuration & permissions
│   ├── background.js              # Service worker & default keyword database seeding
│   ├── content.js                 # Core DOM scanning & real-time filtering engine
│   ├── popup.html                 # Quick toggle popup UI & live blocked counter
│   ├── popup.js                   # Popup interactions and metrics display
│   ├── options.html               # Settings dashboard for keyword/channel lists
│   ├── options.js                 # Settings synchronization logic
│   ├── icons/                     # Extension branding icons (16px, 48px, 128px)
│   └── README.md                  # Extension documentation and changelog
├── zen-frame-extension.zip        # Pre-packaged extension archive for direct download
├── site/                          # Web deployment files
│   ├── index.html
│   └── zen-frame-extension.zip
├── zen-frame-site.zip             # Packaged portal archive
└── README.md                      # Comprehensive project documentation
```

---

## 🔬 In-Depth Code & Architecture Review

### 1. The Core Filtering Engine (`content.js`)
The content script is injected into `*://*.youtube.com/*` and runs at `document_idle`.
- **Selector Engine**: Matches against containers including `ytd-rich-item-renderer`, `ytd-video-renderer`, `ytd-compact-video-renderer`, `ytd-movie-renderer`, `ytd-promoted-video-renderer`, etc.
- **Accessible-Label Fallback (`getAggregateText`)**: Reads `aria-label` attributes on thumbnail and title anchor tags. When YouTube dynamically experiments with HTML structures, the accessible label usually retains the full title, channel name, and duration before text nodes mount.
- **Search Intent Classifier (`classify` & `updateSearchContext`)**:
  When on `/results?search_query=...`, it parses query parameters. If a query is non-study, the whole page context enters restricted mode, suppressing coincidental "tutorials" or promotional videos unless they meet strict educational criteria.
- **Single-Page Application (SPA) Support**: Listens to YouTube's native `yt-navigate-finish` event to clear caches and trigger a full rescan whenever the user navigates between videos or searches without a browser reload.

### 2. The Service Worker & Storage (`background.js`)
- Runs as a Manifest V3 background service worker.
- On `chrome.runtime.onInstalled`:
  - Seeds default study keywords (calculus, linear algebra, Python, data structures, algorithms, UPSC, GATE, NEET, JEE, quantum computing, system design, etc.).
  - Seeds extensive entertainment keywords and media label channels (pranks, vlogs, gameplays, memes, movie trailers, Indian & international music labels like T-Series, Zee Music, Sony Music, Saregama, etc.).
  - Merges new defaults seamlessly without overwriting existing user-customized lists upon updates.

### 3. The UI Controls (`popup.html` & `options.html`)
- **Popup (`popup.html` / `popup.js`)**: Clean dark-mode UI displaying quick on/off toggle, current filter mode selector, and live counters for "videos hidden today" and "all-time".
- **Options Dashboard (`options.html` / `options.js`)**: Full-page configuration to customize comma-separated or newline-separated keyword dictionaries, channel overrides, and toggle YouTube Shorts suppression.

### 4. The Companion Web Portal (`index.html`)
- Built with vanilla HTML5, CSS3, and modern JavaScript.
- Custom aesthetic featuring ambient glow gradients, glassmorphism cards, and Google Fonts (`Bricolage Grotesque` and `IBM Plex Mono`).
- Features a live animated CSS feed simulation showing entertainment videos getting strikethrough-blocked in real time.
- Interactive step-by-step checklist with persistent state indicators for users installing unpacked extensions.

---

## 🚀 Installation Guide (Chrome / Edge / Brave)

You do not need an app store account to install Zen Frame; it runs instantly via Chromium's unpacked extension developer loader:

1. **Download the Extension**:
   - Download [`zen-frame-extension.zip`](zen-frame-extension.zip) from this repository or from the [live site](https://zen-frame.netlify.app/).
   - Unzip the archive into a permanent folder on your computer.
2. **Open Extensions Manager**:
   - **Google Chrome**: Navigate to `chrome://extensions`
   - **Microsoft Edge**: Navigate to `edge://extensions`
   - **Brave Browser**: Navigate to `brave://extensions`
3. **Enable Developer Mode**:
   - Toggle the **Developer mode** switch (usually located in the top-right corner).
4. **Load the Extension**:
   - Click the **Load unpacked** button in the top-left toolbar.
   - Select the unzipped `zen-frame-extension` folder (the directory containing `manifest.json`).
5. **Pin & Focus**:
   - Click the extensions puzzle icon in your browser toolbar and pin **Zen Frame**.
   - Open [YouTube](https://www.youtube.com) and start studying without algorithmic distractions!

---

## 🎯 How to Use & Fine-Tune

| Scenario | Recommendation |
| :--- | :--- |
| **Too much entertainment slipping through** | Switch mode to **Strict** via the extension popup, or add specific keywords/channels to your Blacklist. |
| **Favorite educational creator is hidden** | Add the channel name to the **Channel Whitelist** in Settings. Whitelist rules always override keyword filters. |
| **Studying a niche framework or topic** | Add the topic keyword to your **Study Keywords** list in Settings (e.g. `astro`, `polars`, `solidity`). |
| **Incognito Mode Browsing** | Go to your browser's extension details page and enable **"Allow in Incognito"**. |

---

## 🛠️ Tech Stack

- **Extension Core**: JavaScript (ES6+), Chrome Extensions API (Manifest V3), HTML5, CSS3
- **Storage**: `chrome.storage.sync` & `chrome.storage.local`
- **Web App**: Vanilla HTML5, Vanilla CSS3, Modern ES6 JavaScript
- **Hosting**: Netlify

---

## 📄 License & Disclaimer

- Zen Frame is an independent open-source productivity project created to promote mindful and focused studying.
- **Disclaimer**: Zen Frame is not affiliated with, endorsed by, or sponsored by YouTube, Google LLC, or Alphabet Inc.
