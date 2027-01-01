# Sky Tinkers | January 2027
A mobile physics puzzle. Invent a machine in words, watch it fail, refine it and get Bolt to the portal. Original artwork, floating grassy islands, brass machinery, expressive yellow robot and turquoise portal. Keep the playfield dominant.

## M1 | Jan 2 | Playable offline prototype
One gap, two islands. Tap to place or remove a wooden bridge before launch. Press Run to move Bolt forward under physics. Without the bridge he falls. With it he reaches the portal. Show clear outcomes and Reset. No network services. Test both outcomes, repeated resets and phone portrait input.

## M2 | Jan 3 | Go/no-go
Replace the bridge shortcut with a text invention field while retaining a fallback. POST /invent accepts a description and optional previous blueprint. Gemini Flash at runtime produces structured parts and joints. Start with boxes and wheels, then ropes, balloons and springs. Use powered axles for movement. Compute anchors, forces and mass in a deterministic compiler. Reject unknown types, nonfinite numbers, dangling references, excessive counts and oversized payloads. Clamp safe dimensions. Enforce build zone and level limits on both sides. Keep last valid design on failure. Label fallback designs clearly.
Test 20 live prompts manually with authorization. Log latency, validity, stability and intent match separately from puzzle success. Suggested gate is 16 stable, faithful builds and one complete live solution. Otherwise narrow the vocabulary to tested assemblies.

## M3 | Jan 4–5 | Refine and play
Support edits like “make the rear wheel larger” without losing other parts. Undo and retry. Five tested puzzles with varied budgets, terrain and permitted parts. Add sound toggle and mobile polish as time allows.

## M4 | Jan 6–7 | Workshop
Generate level JSON by conversation. Validate geometry, require creator completion, save and share by link. Guests can play. Use Firestore and Google sign-in when persistence is needed. Keep drafts separate from approved levels.

## M5 | Jan 8–10 | Release
Firebase Hosting and Cloud Run. Limit by user and IP, cap usage, moderate prompts and names, restrict origins and deny client writes to authoritative data. Test private browsing, real phones, API failure and slow connections. Jan 9 record demo, document new work and submit. Jan 10 buffer. User-supplied deadline Jan 10 11:59 PM PT / Jan 11 07:59 UTC. Verify official rules, eligibility, start window, registration, waiver, license, judging and submission requirements. Public GitHub and free public app. No dashboards, medical advice or Streamlit.

## Stretch backlog
PWA, ten seed levels, Proving Grounds, Sky Map with stars and New/Top, Sparks, feedback summaries, thumbnails and replays. Two independent approvals for demo, five later. Require verified completion to approve or an attempt and reason to reject. One vote per account per version, no self-voting. Server owns votes, status and balances. Reward testing once per eligible vote. Hints cost 1 or 3 Sparks. Test concurrent duplicate votes and overspending. Mobile E2E covers create, beat, approve, publish and play.
