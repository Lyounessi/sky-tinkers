# Sky Tinkers project status

January 1, 2027 | M3.V | codex/m3-v-cinematic-renderer

## Echoes of Aether - M3.V visual review

The Awakening is an opt-in offline experiment. Archie carries the memories of an engineer. AURA helps him reach a ruined observatory. The 3D renderer consumes puzzle geometry and runtime physics separately. The default renderer remains available until independent approval.

Expedition introduces the fiction. Workshop, The Lab, Proving Grounds, Unknown Skies and Challenge a Friend are future destinations. No publishing, accounts or social services were added. Live generation remains suspended.

The Chromium captures in docs/review show a procedural interpretation. Remaining art needs include a weathered modular workshop and observatory kit with 1K color, normal and roughness maps, a 512px masked foliage atlas, and hand-painted 512px balloon and robot surface details. Preserve current collider and joint origins.

### PR 4 revision

- The Cloud ferry now uses three upper-deck attachment points at -64, 0 and 64. The rider stays centered between the outer balloons. Each 120-unit rope pulls only when taut. Both renderers draw the moving anchors. The default crossing reached the portal on tick 271 with peak tilt 11.67 degrees. The deck remains free to rotate. A zero-lift control cannot win.
- AURA labels local samples in the input and preview. Gemini remains disabled. Canvas remains the default and the fallback when WebGL 2 is unavailable.
- Portrait framing brings the ledges closer and scales Archie's silhouette about his feet. Screenshots 08 and 09 show the same run before and after rotation from 360 x 800 to 800 x 360. These are Chromium viewport checks. Physical devices remain untested.
- Low quality uses simpler lighting, fewer geometry segments, fewer cloud sprites and vegetation details, more batching and no multisample antialiasing. At 1100 x 620 CSS pixels with a 698 x 393 buffer, Chromium SwiftShader went from 188 to 126 draw calls, 141,288 to 54,004 triangles and 4.33 to 10.88 FPS. Each sample used 24 idle frame intervals after 65 warmup intervals. Hardware targets remain unverified.

### M3.V verification

- 20 Vitest and 24 mocked API tests passed. TypeScript and the production build passed. Starlette emitted one existing deprecation warning.
- The Chromium suite exercises the original Canvas flow, Sky Steps, WebGL, offline AURA, touch targets, rotation, repeated retry resource counts and Canvas fallback.

## Next milestone - M3.H - Player onboarding and Home Universe

Planned only. Introduce account creation and display names, guest access, player profiles and an interactive home universe. The planned destinations are Expedition, The Lab, Proving Grounds and Open World. M3.H has not started.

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
