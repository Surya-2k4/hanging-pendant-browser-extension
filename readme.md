# Hanging Spring Pendant

A lightweight Chrome Extension (Manifest V3) that hangs an interactive charm on a metallic chain from the top center of your browser tabs. Touch it with your cursor to nudge it in any direction, or grab and pull it to watch it swing and rebound.

## Features

- **Realistic Hanging Pendant**: Renders a metallic top mount, layered gold-link chain (with natural slack curve when pushed upward), jump ring clasp, and drop shadow.
- **Directional Mouse-Touch Physics**: Sweeping or nudging your cursor across the charm or chain pushes it in the direction of mouse movement and imparts natural rotational torque.
- **Grab, Pull & Rebound**: Click and drag the charm sideways or downward (up to `65px` beyond its `105px` resting length) and release to watch it spring back and settle.
- **Isolated & CSP-Safe Rendering**: Uses a Shadow DOM (`#pendant-container`) with direct SVG styling so website CSS and `<base>` tags do not distort or hide the pendant, plus a data-URL fallback if strict CSP blocks `chrome-extension://` image URLs.
- **Idle CPU Savings**: Automatically pauses `requestAnimationFrame` when the pendant settles to rest, the tab is hidden, or the extension is toggled off.
- **Toolbar Toggle**: Click the extension action icon to show or hide the pendant across tabs (`OFF` badge displayed when hidden).

## Project Structure

```text
hanging-pendant-extension/
├── manifest.json   # Extension manifest (MV3), permissions, content script, and accessible charm resources
├── background.js   # Service worker for toolbar toggling, badge state, and injecting into open tabs
├── content.js      # Shadow DOM SVG setup, charm image loader, mouse-touch & drag physics loop
├── styles.css      # Fixed top-center container positioning and visibility state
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

## Tuning Physics & Size

You can adjust the feel and dimensions at the top of `content.js`:

- `REST_LENGTH` (`105`): Hanging chain length in pixels at rest.
- `CHARM_SIZE` (`56`): Width and height of the charm image in pixels.
- `MAX_STRETCH` (`65`): Maximum downward pull distance beyond `REST_LENGTH`.
- `GRAVITY` (`0.42`) & `CHAIN_STIFFNESS` (`0.22`): Gravity pull and spring snap-back strength.
- `AIR_DAMPING` (`0.976`): Controls how quickly swinging motion settles.

## Permissions

- `storage`: Saves whether the pendant is enabled (`pendantEnabled`) in `chrome.storage.local`.
- `scripting` & `host_permissions` (`<all_urls>`): Injects the pendant into already-open `http://` and `https://` tabs when the extension is installed, reloaded, or toggled on.
