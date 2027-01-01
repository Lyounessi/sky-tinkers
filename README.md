# Sky Tinkers

M1 is a local, single-screen puzzle. Bolt walks automatically after launch. Place or remove the wooden bridge before pressing Run. Reset clears the crossing. Use touch, mouse, or Tab and Enter/Space.

## PowerShell from the repository root

Use Node.js 22.18 or newer. Installation requires network access. Gameplay uses local assets only.

```powershell
Set-Location .\web
npm.cmd ci
npx.cmd playwright install chromium webkit
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
npm.cmd run e2e
npm.cmd run dev
```

Open the local URL printed by Vite. Run with an empty gap and check that Bolt falls. Reset, place the bridge, and run again to reach the portal. Reset once more and check that the bridge is gone.

## Device checks

Playwright runs Chromium and WebKit at 360×800, 390×844, 768×1024, 1366×768 and 1920×1080, then swaps each size. It checks touch, mouse or keyboard input, both outcomes, reset, target size and rotation while building and running.

For a device check, open the game in Android Chrome and iOS Safari. Rotate with a bridge placed and again while Bolt moves. Check the notch and home indicator clear the controls, dragging does not scroll the page, and Reset works after either outcome. Browser emulation cannot measure physical device performance.
