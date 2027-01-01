# Sky Tinkers project status

January 1, 2027 | M3.1A | codex/m3-1a-world-engine

## Current progress

- M1 physics prototype and M2 invention engine are merged. The offline game supports machine previews, fixed-step simulation, retry, and fallback designs.
- Local M2 checks passed for 7 web tests and 24 API tests with mocked generation. The API suite emitted one Starlette test client deprecation warning. Offline bridge and balloon reached the portal.
- M2.1 live Gemini validation is paused indefinitely until explicit reauthorization. The live evaluation gate remains open. No additional Gemini calls, paid services, or billing activation are authorized.
- Windows PowerShell resolved the Gemini hostname. The restricted Codex shell failed DNS resolution for Gemini, Google, and GitHub. GitHub connector reads worked. The earlier timeout alone cannot establish a model or schema problem.

## Brass buggy verification

The original car spawns correctly. Blueprint x coordinates are relative to the start at -260. Before tick 1 the island spans x = -410 to -100 at y = 0. Wheel centers are (-300, -20) and (-220, -20) with nominal radius 20. Archie sits at (-260, -82). He reaches x = -148 at tick 60 and falls at tick 130 after driving off the edge. This is a puzzle failure. Keep the sample unchanged.

## M3.1A - Dynamic World Engine and Camera Foundations

Gates A and B are implemented for review. Stop here pending approval. No new dependencies or API changes.

- Puzzle JSON v1 carries stable terrain IDs, bounds, environment, spawn, portal and invention restrictions. The loader rejects unknown fields, including embedded solution data. Keep creator and player blueprints separate from puzzle definitions.
- Draft validation permits missing objectives (null) and empty terrain. Playable validation requires supported spawn, separate portal and nonoverlapping geometry. M4 will own publishable validation and creator verification.
- The default adapter reads M2 settings. Each retry builds fresh Matter.js bodies and constraints at 60 Hz. Illustrated terrain and camera transforms use shared world coordinates.
- Sky Steps is an offline fixture with three islands, two platforms, an obstacle, a raised spawn and a lower portal. Open /?world=sky-steps and press Run, then Reset and Run again. Use / for the original puzzle.

### Checks

- 15 web tests and 24 mocked API tests passed. Type checking and production build passed. One Starlette deprecation warning remains.
- Chromium covers the original invention flow and Sky Steps across five viewport sizes. Real-device checks remain pending.

## Later Lab work (not authorized yet)

- Route edits through validated commands for adding, moving, resizing and deleting objects, placing Archie and the portal, and changing environment or rules. Atomic batches support future Gemini proposals subject to validation and player approval.
- Share camera transforms between drawing and hit testing. Convert pointer positions to world coordinates using viewport center, pan and effective zoom. Support mouse wheel zoom, touch pinch, panning and keyboard controls. Preserve focus on rotation.
- Select the topmost object. Preview drags and handle-based resizing for islands, platforms and obstacles. Commit once on release or cancel without changes. Use desktop properties and a mobile bottom sheet with 44 px touch targets.
- Keep up to 50 undo snapshots. Clear redo after a new edit. Debounce localStorage saves for the world, invention and camera. Validate on load, recover from backup and warn if storage fails.
