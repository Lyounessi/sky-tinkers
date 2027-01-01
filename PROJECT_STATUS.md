# Sky Tinkers project status

January 1, 2027 | M3.V | codex/m3-v-cinematic-renderer

## Echoes of Aether - M3.V visual review

The Awakening is an opt-in offline experiment. Archie carries the memories of an engineer. AURA helps him reach a ruined observatory. The 3D renderer consumes puzzle geometry and runtime physics separately. The default renderer remains available until independent approval.

Expedition introduces the fiction. Workshop, The Lab, Proving Grounds, Unknown Skies and Challenge a Friend are future destinations. No publishing, accounts or social services were added. Live generation remains suspended.

The seven Chromium captures in docs/review show a procedural interpretation. Remaining art needs include a weathered modular workshop and observatory kit with 1K color, normal and roughness maps, a 512px masked foliage atlas, and hand-painted 512px balloon and robot surface details. Preserve current collider and joint origins. The actual ferry pitches strongly because of its central tether. Keep its physics intact for review.

### M3.V verification

- 18 Vitest tests and 24 mocked API tests passed. TypeScript and the production build passed. The optional cinema chunk is 128.8 kB gzipped.
- 10 Chromium scene and fallback checks passed. Rotation preserved the selected ferry. Geometry and texture counts remained stable across three retries at 360 x 800. This is a smoke check, not a complete GPU memory profile.
- Low quality, Chromium SwiftShader software rasterization, 12 animation callbacks per idle sample. The adaptive drawing buffer may shrink during a sample.

| CSS viewport | Final buffer | FPS |
| --- | --- | --- |
| 360 x 800 | 306 x 680 | 5.96 |
| 390 x 844 | 332 x 717 | 5.92 |
| 768 x 1024 | 593 x 791 | 3.76 |
| 1366 x 768 | 914 x 514 | 3.09 |
| 1920 x 1080 | 914 x 514 | 3.03 |

Both performance targets remain unverified on hardware. Profile on a physical Android phone, iPhone and GPU-equipped desktop before enabling by default. Portrait keeps the full crossing visible at the cost of a small Archie.

## Current progress

- M1 physics prototype and M2 invention engine are merged. The offline game supports machine previews, fixed-step simulation, retry, and fallback designs.
- Local M2 checks passed for 7 web tests and 24 API tests with mocked generation. The API suite emitted one Starlette test client deprecation warning. Offline bridge and balloon reached the portal.
- M2.1 live Gemini validation is paused indefinitely until explicit reauthorization. The live evaluation gate remains open. No additional Gemini calls, paid services, or billing activation are authorized.
- Windows PowerShell resolved the Gemini hostname. The restricted Codex shell failed DNS resolution for Gemini, Google, and GitHub. GitHub connector reads worked. The earlier timeout alone cannot establish a model or schema problem.

## Brass buggy verification

The original car spawns correctly. Blueprint x coordinates are relative to the start at -260. Before tick 1 the island spans x = -410 to -100 at y = 0. Wheel centers are (-300, -20) and (-220, -20) with nominal radius 20. Archie sits at (-260, -82). He reaches x = -148 at tick 60 and falls at tick 130 after driving off the edge. This is a puzzle failure. Keep the sample unchanged.

## M3.1A - Dynamic World Engine and Camera Foundations

Gates A and B merged in PR #3, including seated portal validation. No new dependencies or API changes.

- Puzzle JSON v1 carries stable terrain IDs, bounds, environment, spawn, portal and invention restrictions. The loader rejects unknown fields, including embedded solution data. Keep creator and player blueprints separate from puzzle definitions.
- Draft validation permits missing objectives (null) and empty terrain. Playable validation requires supported spawn, separate portal and nonoverlapping geometry. M4 will own publishable validation and creator verification.
- The default adapter reads M2 settings. Each retry builds fresh Matter.js bodies and constraints at 60 Hz. Illustrated terrain and camera transforms use shared world coordinates.
- Sky Steps is an offline fixture with three islands, two platforms, an obstacle, a raised spawn and a lower portal. Open /?world=sky-steps and press Run, then Reset and Run again. Use / for the original puzzle.

### Checks

- 18 web tests and 24 mocked API tests passed. Type checking and production build passed. One Starlette deprecation warning remains.
- Chromium covers the original invention flow and Sky Steps across five viewport sizes. Real-device checks remain pending.

## Later Lab work (not authorized yet)

- Route edits through validated commands for adding, moving, resizing and deleting objects, placing Archie and the portal, and changing environment or rules. Atomic batches support future Gemini proposals subject to validation and player approval.
- Share camera transforms between drawing and hit testing. Convert pointer positions to world coordinates using viewport center, pan and effective zoom. Support mouse wheel zoom, touch pinch, panning and keyboard controls. Preserve focus on rotation.
- Select the topmost object. Preview drags and handle-based resizing for islands, platforms and obstacles. Commit once on release or cancel without changes. Use desktop properties and a mobile bottom sheet with 44 px touch targets.
- Keep up to 50 undo snapshots. Clear redo after a new edit. Debounce localStorage saves for the world, invention and camera. Validate on load, recover from backup and warn if storage fails.
