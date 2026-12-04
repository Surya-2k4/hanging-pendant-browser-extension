# Hanging Spring Pendant

A lightweight Chrome Extension (Manifest V3) that hangs an interactive charm on an articulated metallic chain from the top-left corner of your browser tabs. Touch it with your cursor to nudge it in any direction, or grab and pull it down up to half the screen height and watch it swing and settle straight.

## Features

- **Top-Left Corner Placement**: Anchors cleanly near the top-left corner (`x = 115px`), comfortably inset from the edge so it never clips during swings.
- **Realistic Hanger & Articulated Chain**: Features a beveled brass mounting plate with rivets, tapered collar, swivel O-ring, individual interlocking oval chain links along a flexing curve, teardrop pinch bail, jump ring, and drop shadow.
- **Directional Mouse-Touch Physics**: Sweeping or nudging your cursor across the charm or chain pushes it in the direction of mouse movement and imparts natural rotational torque.
- **Half-Screen Pull & Upright Settle**: Grab and pull the pendant up to half of the viewport height (`window.innerHeight * 0.5`) and release to watch it rebound smoothly, swing naturally, and always settle upright in a straight vertical position.
- **Isolated & CSP-Safe Rendering**: Uses a Shadow DOM (`#pendant-container`) with direct SVG styling so website CSS and `<base>` tags do not distort or hide the pendant, plus a data-URL fallback if strict CSP blocks `chrome-extension://` image URLs.
- **Idle CPU Savings**: Automatically pauses `requestAnimationFrame` when settled straight at rest, when the tab is hidden, or when toggled off.
- **Toolbar Popup Toggle**: Click the extension icon to open an interactive toggle popup with live `ON`/`OFF` status, charm preview, and current-tab availability notice (`OFF` badge displayed on the toolbar icon when hidden).

## Project Structure

```text
hanging-pendant-extension/
├── manifest.json   # Extension manifest (MV3), icons, popup, permissions, and accessible charm resources
├── background.js   # Service worker for badge/title sync and injecting into open tabs
├── content.js      # Shadow DOM SVG setup, hanger & chain rendering, mouse-touch & drag physics loop
├── styles.css      # Fixed top-left container positioning and visibility state
├── popup.html      # Extension popup markup
├── popup.css       # Dark-gold popup styling and animated ON/OFF switch
├── popup.js        # Popup toggle logic, charm preview fallback, and tab status check
├── icons/          # Toolbar and extension page icons (16, 48, 128px)
├── charm.png       # Default transparent charm image
└── readme.md       # Project documentation
```

## Installation (Load Unpacked in Chrome)

1. Clone or download this repository.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select this project folder.
5. Open the extension's **Details** page and verify **Site access** is set to **On all sites**.

> **Note:** Chrome restricts all extensions from running on internal browser pages (`chrome://newtab`, `chrome://settings`, `chrome://extensions`) and the Chrome Web Store. On normal `http://` and `https://` tabs, the pendant anchors at `top: 0` of the page viewport (just below the browser toolbar).

## Customizing the Charm Image

Replace `charm.png` in the project root with your own image. Keep the filename as **`charm`** using one of the supported formats:

- `charm.png` (recommended, with transparent background)
- `charm.svg`
- `charm.webp`
- `charm.jpg`

> **Important:** `web_accessible_resources` in `manifest.json` only grants access to `charm.png`, `charm.svg`, `charm.webp`, and `charm.jpg`. Other filenames will not load. After replacing the image, click **Reload** on `chrome://extensions`.

## Tuning Physics & Position

You can adjust the placement, look, and feel at the top of `content.js`:

- `ANCHOR` (`{ x: 115, y: 12 }`): Top-left anchor offset from the left and top edges in pixels.
- `REST_LENGTH` (`105`): Resting chain length in pixels.
- `CHARM_SIZE` (`56`): Width and height of the charm image in pixels.
- `LINK_COUNT` (`24`): Number of interlocking oval chain links rendered along the chain.
- `getMaxChainLength()`: Extends maximum pull length up to half the viewport height (`window.innerHeight * 0.5`).
- `GRAVITY` (`0.42`) & `CHAIN_STIFFNESS` (`0.075`): Gravity pull and elastic spring return strength.
- `AIR_DAMPING` (`0.978`): Controls how quickly swinging motion settles.

## Permissions

- `storage`: Saves whether the pendant is enabled (`pendantEnabled`) in `chrome.storage.local`.
- `scripting` & `host_permissions` (`<all_urls>`): Injects the pendant into already-open `http://` and `https://` tabs when the extension is installed, reloaded, or toggled on.
