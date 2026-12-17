# CLAUDE.md

QuizNow web client: React 19 SPA + TypeScript, built with Vite, state in Redux Toolkit, styled with React-Bootstrap and Sass.

## Structure

`src/` is split by role; `components/` has one folder per feature (`app/`, `quiz/`, `user/`, ...):

| Path                              | Contents                                                                                                                                                                                                                             |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `index.html`                      | Vite entry page; loads `src/index.tsx`                                                                                                                                                                                               |
| `src/index.tsx`                   | Entry point: Redux `Provider`, redux-persist `PersistGate`, `BrowserRouter`, global CSS (Bootstrap, flatpickr, `styles/theme.scss`)                                                                                                  |
| `src/components/app/`             | `App.tsx` (the route table), `Navbar`, `AlertBar`, `Landing`                                                                                                                                                                         |
| `src/components/routing/`         | Route guards: `RequireAuth` (token present and unexpired), `RequireRole` (`teacher`/`student`), `QuizRoute` (owner sees results, others the form)                                                                                    |
| `src/components/quiz/answerform/` | Taking a quiz: `QuizAnswerForm`, question inputs per type (`Fillin/`, `MultipleChoice/`), error screens                                                                                                                              |
| `src/components/quiz/editor/`     | Creating and editing quizzes: `QuizCreator` and `QuizEditor` load/submit, `QuizEditorForm` is the shared form; per-type editors in `Fillin/`, `MultipleChoice/`                                                                      |
| `src/components/quiz/result/`     | Viewing results: `QuizResult` (one result), `QuizResultList` (owner's view of all results), scored questions per type                                                                                                                |
| `src/components/quiz/common/`     | Pieces shared by the quiz screens                                                                                                                                                                                                    |
| `src/components/user/`            | `Login`, `Register`, and `dashboard/` (profile, email/password forms, quiz and result lists, account deletion)                                                                                                                       |
| `src/components/common/`          | Generic widgets: `ConfirmModal`, `DateTimePicker` (flatpickr), `Spinner`                                                                                                                                                             |
| `src/components/errors/`          | `ErrorPage` for a status code                                                                                                                                                                                                        |
| `src/api/`                        | `fetch` wrappers per resource (`quiz.ts`, `results.ts`, `user.ts`), exported together as `API` from `api/index.ts`; response models (`models.ts`), `ApiResult` (`result.ts`), `ValidationError` (`error.ts`), base URL (`config.ts`) |
| `src/store/`                      | Redux store (`store.ts`), root reducer (`reducer.ts`), and one folder per slice (`alerts/`, `auth/`, `user/`) with `slice.ts`, `thunks.ts`, `types.ts`                                                                               |
| `src/hooks/`                      | Data-loading hooks (`useQuiz`, `useResultList`/`useSingleResult`, `useDashboard`), `useConfirmModal`, `useBeforeUnload`, `useMountedEffect`, `useQuery`, and the typed `useAppDispatch`/`useAppSelector`; import them from `hooks`   |
| `src/util/`                       | Date formatting, JWT expiry check, and the test render helper (`test-utils.tsx`)                                                                                                                                                     |
| `src/mocks/state.ts`              | Fixture objects for tests (user, quizzes, results, auth state)                                                                                                                                                                       |
| `src/styles/`                     | Sass partials, one per component area, all pulled in by `theme.scss`; `_bootstrap-theme.scss` overrides Bootstrap                                                                                                                    |
| `.github/workflows/ci.yaml`       | Test, build, and (on version tags) upload `build/` to S3                                                                                                                                                                             |

## Commands

- `npm start` runs the Vite dev server.
- `npm test` runs Vitest in **watch mode**. For a single run, as CI does: `npm test -- --run`. One file: `npm test -- --run src/components/user/Login.test.tsx` (add `-t '<name>'` to filter by test name).
- `npm run build` builds into `build/`; `npm run serve` previews it.
- Type check: `npx tsc` (`noEmit` is set in `tsconfig.json`; Vite doesn't type check). Format: `npm run format`.

Env var: `VITE_API_HOST`, the API's base URL (read in `api/config.ts`).

## Module resolution

Imports are bare paths rooted at `src`, e.g. `import API from 'api'` or `import { useAppSelector } from 'hooks'`, via `"paths": { "*": ["./src/*"] }` in `tsconfig.json` and `resolve.tsconfigPaths` in `vite.config.ts`. Relative imports are used only within a feature folder (`./QuizEditorForm`).

## Conventions

### Components

- Function components and hooks only, no classes. Each component is the default export of a file named after it.
- Question-type-specific components live in `Fillin/` and `MultipleChoice/` subfolders, one set per screen (answer form, editor, result).
- Routes and their guards are declared only in `components/app/App.tsx`. Guards wrap the page element: `RequireAuth` outermost, then `RequireRole`.

### API layer

- Components and thunks call the backend only through `API` (`api/index.ts`), never `fetch` directly. Each function in `src/api/` makes one request and returns `Promise<ApiResult<T>>`, a `Success<T>` or a `Failure` (status plus `ValidationError[]`). Use `parseResponse` when the body is needed and `checkResponse` when it isn't; both turn exceptions into `Failure(500, [])`. Narrow with `isSuccess`.
- Types for request and response bodies live in `models.ts`; components use these directly rather than defining their own. Formats are chosen with a generic parameter (`QuizFormat` `'full' | 'form'`, `ResultFormat` `'full' | 'listing'`) and the return type follows it (`QuizType<T>`, `SingleResultType<T>`, ...).

### State

- The store has three slices: `auth` (token, `isAuthenticated`), `user` (the signed-in user's profile, including their quiz and result ids) and `alerts` (toasts shown by `AlertBar`). Only these are global; quizzes and results are loaded per screen through hooks or `API` calls and kept in component state.
- `store.ts` exports two builders: the default export wraps the reducer in redux-persist (persists everything but `alerts` to `localStorage`) for the app, and `createAppStore(preloadedState)` builds a plain store for tests.
- Side effects go in thunks (`store/*/thunks.ts`, typed `Thunk<R>`), not slices. Thunks for form submissions return `Promise<Failure | null>` so the form can show the errors; others dispatch an error action.
- Login and register store the token in `localStorage` as well as `auth`, then dispatch `loadUser()`. `clearAuth()` removes both. Show user-facing messages with `createAlert({ msg, type })`, which clears itself after 3 seconds.
- Use `useAppDispatch` and `useAppSelector` from `hooks`, not the untyped react-redux hooks.

### Hooks

- Loading hooks return a tuple `[data, error, loading]` (`error` is a `Failure`).
- Async work that sets state after an `await` runs in `useMountedEffect`, and checks `status.mounted` before setting state.

## Tests

- Vitest with `globals: true` (`describe`, `it`, `vi` need no import), jsdom, and jest-dom matchers (`src/setup-tests.ts`). Tests sit next to their component as `*.test.tsx`.
- Render with `render` from `util/test-utils`, not `@testing-library/react` directly: `render(ui, preloadedState, initialLocation)` wraps the UI in a fresh store and a `MemoryRouter`, and adds a `data-testid='router-location'` element whose text is the current path and query, for asserting navigation.
- Network calls are mocked at the module level with `vi.mock('api')`, `vi.mock('hooks/useQuiz')`, `vi.mock('store/user/thunks')` and so on, then `vi.mocked(...)`. Build fixtures from `mocks/state.ts`.
- `vite.config.ts` passes `--no-experimental-webstorage` to test workers so Node's own `localStorage` doesn't shadow jsdom's.
