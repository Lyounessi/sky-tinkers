# Sky Tinkers

M1 is a local, single-screen puzzle. Bolt walks automatically after launch. Place or remove the wooden bridge before pressing Run. Reset clears the crossing. Use touch, mouse, or Tab and Enter/Space.

## PowerShell from the repository root

Use Node.js 22.18 or newer. Installation requires network access. Gameplay uses local assets only.

```powershell
Set-Location .\web
npm.cmd install
npx.cmd playwright install chromium
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
npm.cmd run e2e
npm.cmd run dev
```

Open the local URL printed by Vite. Run with an empty gap and check that Bolt falls. Reset, place the bridge, and run again to reach the portal. Reset once more and check that the bridge is gone.
