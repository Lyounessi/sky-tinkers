# Sky Tinkers • M2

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
