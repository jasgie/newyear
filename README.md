# 🎉 New Year Countdown Player (TV Edition)

A fullscreen, TV-optimized New Year's Eve countdown web application designed to run in a browser and display on a TV via HDMI.

![Countdown Preview](https://img.shields.io/badge/Status-Ready%20for%20New%20Year's%20Eve-brightgreen)

## ✨ Features

- **Large, Bold Countdown Timer** - Readable from across the room on any TV
- **Admin Panel** - Easy configuration without editing code
- **Video Playback** - Optional MP4 video that plays before midnight
- **TV Optimized** - High contrast, responsive for 1080p and 4K displays
- **Wake Lock** - Prevents screen sleep during the countdown
- **Settings Persistence** - Configuration saved to localStorage
- **Offline Ready** - Works without internet once loaded
- **No Dependencies** - Pure HTML, CSS, and JavaScript

## 🚀 Quick Start

### Option 1: Double-click to Open
1. Navigate to the project folder
2. Double-click `index.html` to open in your default browser

### Option 2: Local Server (Recommended)
```bash
# Using Python 3
python -m http.server 8000

# Using Node.js
npx serve .

# Using PHP
php -S localhost:8000
```
Then open `http://localhost:8000` in your browser.

## ⚙️ Admin Panel

Click the **⚙️ gear icon** in the top-right corner (or press **S**) to open the Admin Panel.

### Available Settings

| Setting | Description |
|---------|-------------|
| **Target Date** | The date for the countdown (e.g., January 1, 2026) |
| **Target Time** | The time for the countdown (default: 00:00 / midnight) |
| **Enable Video** | Toggle video playback on/off |
| **Video Trigger** | Seconds before midnight to start video (default: 30) |
| **Select Video** | Choose an MP4 file from your computer |
| **Celebration Message** | Custom message shown at T-0 (default: "HAPPY NEW YEAR!") |
| **Cursor Timeout** | Seconds before cursor auto-hides (default: 3) |

### Using the Admin Panel

1. Click ⚙️ or press **S** to open settings
2. Adjust your desired settings
3. Click **💾 Save & Apply** to save changes
4. Settings are automatically saved to your browser's localStorage
5. Press **Escape** or click outside to close without saving

### Reset to Defaults

Click **🔄 Reset to Defaults** to restore all settings to their original values.

## 🎬 Adding a Video

### Via Admin Panel (Recommended)
1. Open the Admin Panel (⚙️ or press **S**)
2. In the **Video Settings** section, click **Choose File**
3. Select an MP4 video from your computer
4. Click **💾 Save & Apply**

### Video Tips
- **Format:** MP4 with H.264 codec works best
- **Resolution:** Match your TV (1080p or 4K)
- **Duration:** Ideally 30-60 seconds for the final countdown
- **Audio:** Ensure the video has audio for the celebration

### Popular Countdown Videos
Search YouTube for "New Year countdown" and download using a converter, or create your own!

## 📺 TV Presentation Checklist

Before your New Year's Eve party, go through this checklist:

### Setup (Do This Earlier in the Day)
- [ ] Connect your laptop/PC to the TV via HDMI
- [ ] Set TV as extended or mirrored display
- [ ] Open `index.html` in Chrome or Firefox
- [ ] Open Admin Panel (⚙️) and set your target date/time
- [ ] Select your countdown video (if using)
- [ ] Click **💾 Save & Apply**

### Right Before Midnight
- [ ] Press **F11** or **F** key for fullscreen mode
- [ ] **Click anywhere** to enable sound (required by browsers)
- [ ] Verify "🔒 Screen wake lock active" appears (bottom right)
- [ ] Set TV volume to desired level
- [ ] Hide the mouse cursor (it auto-hides after 3 seconds)

### Troubleshooting
| Issue | Solution |
|-------|----------|
| No sound from video | Click anywhere on screen to enable sound |
| Screen goes to sleep | Wake Lock may not be supported - disable power saving |
| Countdown time wrong | Open Admin Panel and verify date/time settings |
| Video doesn't play | Ensure MP4 file is valid and video is enabled |
| Settings not saving | Check browser localStorage is enabled |
| Text too small | Press F11 for fullscreen, check TV resolution settings |

## 🖥️ Browser Compatibility

| Browser | Status | Notes |
|---------|--------|-------|
| Chrome | ✅ Full Support | Recommended |
| Firefox | ✅ Full Support | Recommended |
| Edge | ✅ Full Support | Good |
| Safari | ⚠️ Partial | Wake Lock not supported |

## 📁 Project Structure

```
newyear/
├── index.html    # Main HTML structure
├── style.css     # TV-optimized styles
├── script.js     # Application logic & configuration
└── README.md     # This file
```

## 🎨 Customization

### Colors
Edit CSS custom properties in `style.css`:

```css
:root {
    --bg-color: #000000;           /* Background */
    --text-primary: #ffffff;        /* Main text */
    --text-secondary: #ffd700;      /* Gold accents */
    --text-muted: #888888;          /* Subtle text */
}
```

### Celebration Message
Edit the celebration section in `index.html`:

```html
<h1>HAPPY NEW YEAR!</h1>
<p id="new-year-text" class="new-year-year">2026</p>
```

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `S` | Open/close Admin Panel (Settings) |
| `F` | Toggle fullscreen |
| `R` | Exit celebration screen (return to countdown) |
| `Space` | Enable sound |
| `Escape` | Close Admin Panel / Exit celebration / Enable sound |

## 🔒 Privacy & Security

- **100% Offline** - No data is sent anywhere
- **Local Storage Only** - Settings saved in browser localStorage
- **No Cookies** - No tracking
- **No Dependencies** - No external libraries or CDNs
- **Local Files Only** - Videos are loaded from your device

## 📄 License

MIT License - Feel free to use, modify, and share!

---

**🎆 Have a fantastic New Year's Eve! 🎆**
