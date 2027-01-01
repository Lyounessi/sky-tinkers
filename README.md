# Sky Tinkers • M2

## Echoes of Aether | M3.V preview

Start from the repository root in Windows PowerShell. Use the locked dependencies. Skip installation when they are already installed.

```powershell
Set-Location web
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1
```

Use the origin printed by Vite (normally http://127.0.0.1:5173).

- /?renderer=3d opens The Awakening. Tap AURA to select a sample or enter bridge, car or balloon and press Enter. Launch, Retry and Remove control the preview. This input only selects offline designs. No API server is needed.
- /?renderer=3d&world=sky-steps opens the custom world.
- Append &quality=low to simplify lighting and geometry, disable shadows and multisampling, and reduce the pixel budget. Without WebGL 2, the original Canvas view loads. The default / keeps M2 behavior. Leave the API stopped for offline use.
- Run npm.cmd run e2e -- --project="chromium-*" with WebGL enabled. Tests use browser rendering, mocked APIs and canvas resource counters. The scene tests sample 12 animation frames and check touch sizes and rotation.

The renderer uses the unmodified MIT-licensed [Three.js r160 ES module](https://github.com/mrdoob/three.js/blob/r160/build/three.module.min.js) under web/vendor with its license. Git blob 9807b610d02fd0a1833fa7ceae44239652c78f3c. No runtime CDN, concept backgrounds or downloaded art. The procedural sky, materials and assemblies are created locally. See [visual captures](docs/review/).


Archie takes his name from Archimedes and his curiosity about how machines work. The First Crossing is the sample level. Choose Ideas or type an invention, press Build, inspect the preview and press Run. Reset restores the same invention. Remove clears it. Use touch, mouse or Tab and Enter.

## Windows PowerShell

Open both terminals at the repository root. Use Python 3.13 and Node 22.18 or newer. Installation requires internet access. Vite alone can run the offline samples.

### Terminal 1 • API

```powershell
Set-Location .\api
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest -q
$env:GEMINI_MODEL = ""
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Check http://127.0.0.1:8000/health. An empty model disables live generation. No dotenv loader is used. See api/.env.example for configuration names. The backend alone reads GEMINI_API_KEY. Never put it in web or source control.

### Terminal 2 • Game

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

Open http://localhost:5173 or the URL printed by Vite. For a phone on trusted Wi-Fi use `npm.cmd run dev -- --host` and the printed network URL with live generation disabled. Use a bridge to win, then Reset and Remove to test a fall. Try the car and balloon, rotate during play and retry. Check the keyboard, safe areas and frame pacing on real devices.

## Architecture and limits

Vite proxies POST /invent to localhost:8000. FastAPI accepts a description up to 400 characters and an optional validated previous blueprint. The server limits requests to 16 KiB, allows 10 generations per client IP (INVENT_PER_MINUTE) and 60 total per process (INVENT_GLOBAL_PER_MINUTE) in a rolling minute and retries one transient failure. Keep the API private. Vite overwrites the forwarded IP. Only trust the local proxy in Uvicorn. Tests mock the provider.

The API and browser share web/level.json and web/samples.json. Keep these files alongside the API. Coordinates use the starting surface as origin with positive y down. Boxes, wheels and balloons become bodies. Motors and passive axles connect wheels to boxes. Level wind pushes the balloons and the ropes tow the Cloud ferry. Ropes pull only under tension and springs use a rest length. A seat physically attaches Archie to a moving box. A null seat allows walking and contact launches. Success requires portal collision. Designs can fail the puzzle even if safe. Fallback selection maps wheel and lift descriptions to samples and defaults to the bridge.

## Authorized live validation only

After explicit approval, restart PowerShell following any setx changes. In terminal 1 stop the offline API, set `$env:GEMINI_MODEL = Read-Host "Enter an available Gemini Flash model ID"` and restart the same uvicorn command. The backend needs the existing Windows GEMINI_API_KEY. Follow VALIDATION.md. Only previews labeled Gemini count. Stop the server after testing.

## Offline world checks (M3.1A)

With Vite running, open the printed URL with `/?world=sky-steps` appended to the origin. This fixture hides the invention form and runs without the API. Press Run and watch Archie cross three islands at different heights. Reset and repeat. Use the root URL for the original puzzle.

From PowerShell in `web`, run `npm.cmd test`, `npm.cmd run typecheck`, `npm.cmd run build` and `npm.cmd run e2e -- --project="chromium-*"`. The browser tests intercept invention requests.

The v1 puzzle format is defined and validated in `web/world.ts`. See `web/sky-steps.json` for a complete document. Coordinates are centers in world units, positive Y down. World bounds are absolute. Blueprint coordinates and construction limits are relative to the ground at Archie's spawn. Gravity drives Matter.js and wind drives balloon drift. Drafts can have null spawn and portal or empty terrain. Play requires supported spawn, valid geometry and a separate portal. Solvability verification belongs to M4. Store private solutions separately.
