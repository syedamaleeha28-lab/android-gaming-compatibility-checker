# Android Gaming Compatibility Checker

A lightweight Chrome extension that helps you estimate whether an Android device is suitable for mobile gaming. Enter your device's RAM, Android version, and available storage to receive an instant compatibility score, performance rating, gaming tier, graphics recommendation, and personalized optimization tips.

**Works fully offline.** No accounts, no tracking, no data collection.

---

## Features

- **Device Compatibility Calculator** — Score your device from 0–100 based on RAM, Android version, and storage
- **Performance Rating** — Poor, Basic, Good, or Excellent summary
- **Gaming Tier Badge** — Bronze, Silver, Gold, or Elite Gamer designation
- **Graphics Recommendation** — Suggests Low, Medium, High, or Ultra graphics settings
- **Optimization Tips** — Context-aware tips tailored to your device specs
- **Animated Progress Bar** — Visual score indicator with smooth animations
- **Reset Button** — Clear all inputs and results instantly
- **Gaming Guides** — Optional link to external gaming guides (extension works without it)

---

## Installation (Developer Mode)

1. Download or clone this folder to your computer.
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** (toggle in the top-right corner).
4. Click **Load unpacked**.
5. Select the `android gaming compatibility checker` folder.
6. Click the extension icon in the Chrome toolbar to open the popup.

---

## How Scoring Works

| Component | Scoring |
|-----------|---------|
| **RAM** | 2 GB → 20, 3 GB → 35, 4 GB → 50, 6 GB → 70, 8 GB → 85, 12 GB → 95, 16 GB → 100 |
| **Android** | 8 → 20, 9 → 35, 10 → 50, 11 → 65, 12 → 80, 13 → 90, 14+ → 100 |
| **Storage** | <5 GB → 10, 5–10 GB → 30, 10–20 GB → 60, 20–50 GB → 85, 50+ GB → 100 |

**Final score** = average of all three component scores (rounded).

| Score Range | Performance | Gaming Tier | Graphics |
|-------------|-------------|-------------|----------|
| 0–39 | Poor | Bronze Gamer | Low Graphics |
| 40–59 | Basic | Silver Gamer | Medium Graphics |
| 60–79 | Good | Gold Gamer | High Graphics |
| 80–100 | Excellent | Elite Gamer | Ultra Graphics |

---

## Permissions

This extension requests **zero Chrome permissions**.

- All calculations run locally inside the popup
- No background scripts or service workers
- No access to browsing history, tabs, cookies, or personal data
- The optional "Gaming Guides" button opens an external website only when clicked, using the browser's standard `window.open` API (no special permissions required)

---

## Privacy

**This extension does not collect, store, transmit, or share any personal information. All calculations are performed locally within the browser.**

- No analytics or tracking scripts
- No cookies or local storage usage
- No user accounts or login system
- No remote code execution
- No network requests during compatibility checks
- Fully functional offline

---

## Chrome Web Store Submission

Before publishing:

1. Ensure `icons/icon16.png`, `icons/icon48.png`, and `icons/icon128.png` are present.
2. Prepare store listing screenshots of the popup (form + results states).
3. Copy the Privacy section above into your Chrome Web Store privacy field.
4. Zip the project folder (exclude `generate-icons.ps1` and `README.md` if desired).

---

## File Structure

```
├── manifest.json      # Extension manifest (Manifest V3)
├── popup.html         # Popup markup
├── popup.css          # Styles
├── popup.js           # Scoring logic and UI (runs locally)
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

---

## Version

**2.0.0** — Production-ready release with gaming tiers, graphics recommendations, and optimization tips.
