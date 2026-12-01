# Project workflow

Follow [`ROADMAP.md`](ROADMAP.md) and work on one implementation phase at a time.

For each phase:

1. Define the task scope and acceptance criteria.
2. Implement only that scoped change.
3. Write and run tests for the behavior. If tests fail, fix the cause and rerun them until they pass.
4. Prepare an implementation report with the outcome, changed files, test commands and results, decisions, and known risks.
5. Hand the report to a documentation subagent. Ask it to update `ROADMAP.md`, the functional specification, and affected ADRs. Review the documentation changes with the code.
6. Commit the phase on its branch, push it to GitHub, and open a PR to `main`.
7. After the PR is merged and the documentation is current, report the completed phase and wait for the user's explicit order before starting another phase.

Do not mark a phase complete while its tests fail, its documentation handoff is unfinished, or its GitHub PR is not merged. Do not continue automatically into the next phase.
