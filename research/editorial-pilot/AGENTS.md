# Editorial pilot agent instructions

Apply the repository-root AGENTS.md as well. Read [HANDOFF.md](./HANDOFF.md) before any work here; it contains scope, decision history, references, current candidate, QA matrix and deployment limits.

- Work in the existing editorial branch/PR, verify the head and keep changes small. Preserve the single Code Review interaction, approved editorial hero and original Stepper fixture.
- No mandatory progress UI, no extra exterior container, no new dependency for decoration. Preserve behavior and accessibility.
- Routine scoped refinements, validation and documentation may proceed autonomously. No main merge, package release, production deployment, or unrequested product redesign.
- Build and test the exact candidate before publishing a preview. Check Vercel status, stop temporary sandbox sessions, and disclose unverified tests or blockers.
- Update HANDOFF.md with evidence and status after material changes.
