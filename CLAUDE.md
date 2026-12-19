# CLAUDE.md

QuizNow web client: React 19 SPA + TypeScript, built with Vite, state in Redux Toolkit, styled with React-Bootstrap and Sass. The backend is quizapp-api (a separate repo).

## Structure

| Path                | Contents                                                    |
| ------------------- | ----------------------------------------------------------- |
| `src/components/`   | React components, one folder per feature area               |
| `src/api/`          | Requests to the backend and the response and request types  |
| `src/schemas/`      | zod schemas copied from quizapp-api, and validation helpers |
| `src/store/`        | Redux store and slices for global state                     |
| `src/hooks/`        | Shared hooks, including per-screen data loading             |
| `src/util/`         | Generic helpers and the test render helper                  |
| `src/mocks/`        | Fixtures for tests                                          |
| `src/styles/`       | Sass theme and component styles                             |
| `.github/workflows` | CI                                                          |

## Commands

- `npm start` runs the Vite dev server.
- `npm test` runs Vitest in **watch mode**. For a single run, as CI does: `npm test -- --run`. One file: `npm test -- --run <path>` (add `-t '<name>'` to filter by test name).
- `npm run build` builds into `build/`; `npm run serve` previews it.
- Type check: `npx tsc` (`noEmit` is set in `tsconfig.json`; Vite doesn't type check). Format: `npm run format`.

Env var: `VITE_API_HOST`, the API's host only (e.g. `http://localhost:8080`). `api/config.ts` appends the API path.

## Module resolution

Imports are bare paths rooted at `src` (`import API from 'api'`, `import { useAppSelector } from 'hooks'`), via `"paths"` in `tsconfig.json`. Relative imports are used only within a feature folder.

## Conventions

### The API

- The client targets one API version. The version appears only in the URL path in `api/config.ts`: never in folder, file or identifier names, or comments. Commit messages may mention it.
- `src/schemas/` holds zod schemas copied from quizapp-api (each file's header names the source files and commit). When the API changes, re-copy them rather than hand-editing, and update the header. Response schemas come from quizapp-api's `src/api/openapi/`, request schemas from `src/api/middleware/validation/`. When copying: drop the `.openapi()` calls and the `V2` variants, keep only the request schemas the current API uses, and use `new TextEncoder().encode(v).length` in place of `Buffer.byteLength`.
- Response types are inferred from those schemas in `api/models.ts`. Responses are not parsed at runtime.
- Components and thunks call the backend only through `API` (`api/index.ts`). Each API function makes one request and returns `ApiResult<T>` (`Success<T>` or `Failure` with status and errors). API functions report only what the server returned; they never fake a server response.

### Validation

- Client-side validation uses the copied request schemas and runs in the UI flow: a form checks its input on submit and shows errors through its own error display, without calling the API. Server errors are still handled after the request.
- Validation helpers that wrap the schemas live in `src/schemas/` too, not in components or `util/`.

### Components and state

- Function components and hooks only. Each component is the default export of a file named after it.
- Routes and their guards are declared only in `components/app/App.tsx`. Guards wrap the page element: `RequireAuth` outermost, then `RequireRole`.
- Only auth, the signed-in user's profile and alerts are global (Redux). Quizzes and results are loaded per screen through hooks or `API` calls and kept in component state.
- Side effects go in thunks, not slices. Thunks for form submissions return `Promise<Failure | null>` so the form can show the errors.
- Use `useAppDispatch` and `useAppSelector` from `hooks`, not the untyped react-redux hooks.
- Async work that sets state after an `await` runs in `useMountedEffect` and checks `status.mounted` before setting state.

## Tests

- Vitest with globals, jsdom and jest-dom matchers. Tests sit next to their code as `*.test.ts(x)`.
- Render with `render` from `util/test-utils`, not `@testing-library/react` directly: it wraps the UI in a fresh store and a `MemoryRouter`, and adds a `data-testid='router-location'` element for asserting navigation.
- Mock network calls at the module level (`vi.mock('api')`, `vi.mock('store/user/thunks')`, ...) and build fixtures from `mocks/state.ts`.
- Query by role, label or text (`getByRole`, `getByText`, ...), not by markup structure such as class names or `closest('.row')`. Layout changes shouldn't break tests whose requirements didn't change.
- `vite.config.ts` passes `--no-experimental-webstorage` to test workers so Node's own `localStorage` doesn't shadow jsdom's.

### Test-driven changes

Work test first, in a loop, until the feature is complete. For a refactor that doesn't change behavior, don't change tests: they must pass before and after.

1. **Run the tests before starting** to record which already fail. Those failures are not part of the feature: leave them alone and report them.
2. **Write or change the tests first** to state the new requirements:
   - A requirement changes what an existing test checks: update that test to verify the new requirement. If the new requirement completely supersedes it, replace the test.
   - A behavior change falls within the scope of an existing test: add the verification to that test.
   - Otherwise, including new behavior: add a new test.
   - Touch only tests in scope for the feature.
3. **Run the tests and check they fail or pass as expected.** The new and updated tests should fail for the reason the code doesn't do it yet; everything else should still pass. Failing because something the test imports doesn't exist yet counts as expected. A test that passes too early, or fails for a different reason, means the test is wrong: fix it before writing code.
4. **Implement the code change and run the tests again.** For each test that still fails or newly breaks, find the cause:
   - A test you didn't change in step 2 broke because of the changed requirement: go back to step 2 for that test.
   - The code has a bug: fix the code.
   - The test has a bug (a test you just wrote or changed can be wrong too): fix the test.

   Never change a test just to make it pass. Every test change must be justified by a requirement: name the requirement the test verifies and show how the test was wrong about it.

5. **Repeat** steps 2–4 until the feature is complete, all tests pass (apart from the failures recorded in step 1), `npx tsc` is clean and `npx prettier --check .` passes.

## Commits

These apply to source code changes. Changes to CLAUDE.md and other docs don't follow them unless asked.

- One feature per commit, each passing tests, type check and format check.
- Write commit messages a person can take in at a glance: a short subject line and, if needed, a few plain sentences on what changed and why.
- Don't list the changes, especially when the list just repeats which files changed. No markers like "(new)", and no "Tests:" sections.
