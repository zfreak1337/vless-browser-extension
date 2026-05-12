# VLESS Browser Extension (Hybrid Architecture)

A browser extension that allows you to route **only browser traffic** through a VLESS server. This solution works independently of your system-wide VPN, allowing for a "tunnel-in-tunnel" setup without network conflicts.

## Features
- **Browser-only Proxy:** Uses `chrome.proxy` API to isolate traffic.
- **VLESS Support:** Supports modern VLESS configurations, including **Reality** and **XTLS Vision (Flow)**.
- **Hybrid Design:** Combines a React-based UI with a local Node.js bridge for high-performance Xray-core execution.

## Project Structure
- `/extension`: React + TypeScript browser extension.
- `/bridge`: Node.js backend to manage Xray-core processes.

## Prerequisites
- [Node.js](https://nodejs.org/) (v16 or newer)
- [Xray-core](https://github.com/XTLS/Xray-core/releases) binaries (for Windows)

## Installation & Setup

### 1. Setup the Bridge
1. Download `Xray-windows-64.zip` from [Xray-core releases](https://github.com/XTLS/Xray-core/releases).
2. Extract and copy `xray.exe`, `geoip.dat`, and `geosite.dat` into the `/bridge` folder.
3. Open a terminal in the `/bridge` directory:
   ```bash
   npm install
   node index.js
   ```
   The bridge will start listening on `http://localhost:3000`.

### 2. Install the Extension
1. Go to `chrome://extensions/` in your browser.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the `extension/dist` folder in this project.
   *(Note: If the `dist` folder is missing, run `npm install && npm run build` inside the `/extension` folder)*.

## How to Use
1. Click the extension icon in your browser toolbar.
2. Paste your `vless://` link into the text area.
3. Click **Connect**.
4. Your browser traffic is now secured! To stop, click **Disconnect**.

## Technical Details
- **Proxy Port:** The bridge opens a SOCKS5 proxy on `127.0.0.1:10808`.
- **Isolation:** The extension uses a PAC-like configuration to ensure only browser requests are routed to the local proxy.

## Security Warning
**DO NOT** commit your `bridge/config.json` file to any public repository. It contains your server IP and private UUID. This project includes a `.gitignore` to prevent accidental leaks.

## License
MIT
