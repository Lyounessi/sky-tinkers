# Sky Tinkers
Read PLAN.md and the requested milestone only. Work in small, testable increments. Keep responses short. Preserve existing changes. Use US English throughout.
- web/ TypeScript, Vite, Matter.js, Vitest. Use fixed physics ticks, world coordinates independent of viewport, and separate rendering from simulation. Clean up listeners and constraints on reset. Support touch and keyboard.
- api/ Python, FastAPI, Pydantic, Google Gen AI SDK, pytest. Model from GEMINI_MODEL. Keep secrets server-side. Never log keys or execute model output. Treat blueprints as untrusted data.
- e2e/ Playwright. Prefer real input and visible outcomes. Mock Gemini in CI. Never claim a test passed without running it.
- Add dependencies only as needed. Commit lockfiles. Keep README commands current for Windows PowerShell. Never publish, deploy, spend API credits or enable billing without explicit authorization.
- Finish with changed files, checks run, failures, and a short manual test. Stop at the requested milestone.

## Milestone delivery
- Create a dedicated branch from latest main for each milestone. Implement and test only the requested scope, then commit and push the feature branch.
- Always use the GitHub connector to open a PR against main or update the existing PR for this branch. Never use computer control or browser automation to create PRs.
- Include implementation summary, test results, limitations and manual checks. Return the verified PR URL. Report connector permission issues.
- Never merge without explicit user authorization. Stop after the requested milestone.
