# Repository Guidelines

## Project Structure & Module Organization
- `src/`: Application code. Current implementation is centered on Sanity integration in `src/sanity/` (client + schemas).
- `src/content/`: Runtime JSON content artifacts used as local fallback content (e.g., destination dossiers).
- `public/`: Static assets (SVGs and other public files).
- `docs/`: Product and architecture documentation (`docs/architecture.md`, `docs/product_envision.md`).
- `contexts/`: Working notes for development, research, and review contexts.
- `.agents/`: Team workflow rules, reusable skills, and agent playbooks that define expected engineering standards.

## Build, Test, and Development Commands
- `npm run dev`: Start local Next.js dev server with Turbopack.
- `npm run build`: Create production build with Turbopack.
- `npm run start`: Run the production server from the latest build.
- `npm run lint`: Run ESLint (`next/core-web-vitals` + TypeScript rules).

Run from repository root:
```bash
npm run dev
npm run lint
```

## Coding Style & Naming Conventions
- Language: TypeScript (`strict: true` in `tsconfig.json`).
- Indentation: 2 spaces; keep formatting consistent with existing files.
- Use immutable patterns (do not mutate objects/arrays in place).
- Keep files focused and reasonably small; split large modules by feature/domain.
- Naming:
  - Files: kebab-case for config/docs, descriptive names for feature modules.
  - Types/interfaces/components: `PascalCase`.
  - Variables/functions: `camelCase`.

## Testing Guidelines
- Project standard is TDD (RED → GREEN → REFACTOR).
- Coverage target: **80%+** overall.
- Required test layers: unit, integration, and E2E.
- E2E standard: Playwright for critical user flows.
- Add tests alongside new features; prefer `*.test.ts` / `*.test.tsx` naming.

## Commit & Pull Request Guidelines
- Use Conventional Commits: `<type>: <description>`.
- Allowed types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`, `ci`.
- Example from history: `chore: initial commit of Curated Coordinates`.
- PRs should include:
  - Clear scope and rationale
  - Linked issue(s) when applicable
  - Test plan and results
  - UI screenshots for visual changes

## Security & Configuration Tips
- Store secrets in `.env.local`; never hardcode credentials.
- Validate all external/user input at boundaries.
- Review `git diff` before pushing to catch accidental secret or config exposure.
