import React from 'react'
import clone from 'clone'

import { render, screen } from 'util/test-utils'
vi.mock('util/jwt')
import { tokenIsExpired } from 'util/jwt'
vi.mock('hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('hooks')>()
  const { scoredQuiz } = await import('mocks/state')
  return {
    ...actual,
    useQuiz: vi.fn(() => [clone(scoredQuiz), null, false]),
    useResultList: vi.fn(() => [[], null, false]),
    useSingleResult: vi.fn(() => [null, null, false]),
    useDashboard: vi.fn(() => ({
      quizzes: { loading: false },
      results: { loading: false },
    })),
    useUserQuizzes: vi.fn(() => ({ loading: false, removeItem: vi.fn() })),
    useUserResults: vi.fn(() => ({ loading: false, removeItem: vi.fn() })),
  }
})
import * as state from 'mocks/state'
import { RootState } from 'store/store'

import App from './App'

describe('App', () => {
  const tokenIsExpiredMock = vi.mocked(tokenIsExpired)

  let mockState: Partial<RootState>

  beforeEach(() => {
    tokenIsExpiredMock.mockClear()
    tokenIsExpiredMock.mockReturnValue(false)
    mockState = clone(state)
  })

  const mockStore = {
    alerts: [],
    auth: { token: '', isAuthenticated: false },
  }

  it('renders without crashing', () => {
    render(<App />, mockStore)
  })

  it('starts up at landing page', () => {
    render(<App />, mockStore)
    expect(screen.getByText(/Assessing others/)).toBeInTheDocument()
  })

  it('renders the dashboard with user info on /dashboard', () => {
    mockState.auth!.token = 'token'
    mockState.auth!.isAuthenticated = true
    mockState.user!.user!.role = 'teacher'

    render(<App />, mockState, '/dashboard')

    expect(screen.queryByText(/hello/i)).not.toBeNull()
    expect(
      screen.queryByRole('link', { name: /create a quiz/i })
    ).not.toBeNull()
    expect(screen.queryByText(/quizzes you created/i)).toBeNull()
  })

  it('renders the account settings without user info on /profile', () => {
    mockState.auth!.token = 'token'
    mockState.auth!.isAuthenticated = true

    render(<App />, mockState, '/profile')

    expect(screen.queryByText(/account settings/i)).not.toBeNull()
    expect(screen.queryByText(/hello/i)).toBeNull()
  })

  it('renders the quiz table for teacher on /quizzes', () => {
    mockState.auth!.token = 'token'
    mockState.auth!.isAuthenticated = true
    mockState.user!.user!.role = 'teacher'

    render(<App />, mockState, '/quizzes')

    expect(screen.queryByText(/quizzes you created/i)).not.toBeNull()
  })

  it('renders a 403 page for student on /quizzes', () => {
    mockState.auth!.token = 'token'
    mockState.auth!.isAuthenticated = true
    mockState.user!.user!.role = 'student'

    render(<App />, mockState, '/quizzes')

    expect(
      screen.queryByText(/You are not authorized to view this resource./i)
    ).not.toBeNull()
  })

  it('renders the result table for student on /results', () => {
    mockState.auth!.token = 'token'
    mockState.auth!.isAuthenticated = true
    mockState.user!.user!.role = 'student'

    render(<App />, mockState, '/results')

    expect(screen.queryByText(/your quiz results/i)).not.toBeNull()
  })

  it('renders a 403 page for teacher on /results', () => {
    mockState.auth!.token = 'token'
    mockState.auth!.isAuthenticated = true
    mockState.user!.user!.role = 'teacher'

    render(<App />, mockState, '/results')

    expect(
      screen.queryByText(/You are not authorized to view this resource./i)
    ).not.toBeNull()
  })

  it('redirects to login from /profile when not signed in', () => {
    render(<App />, mockStore, '/profile')

    expect(screen.getByTestId('router-location').textContent).toBe('/login')
  })

  it('renders a 403 page for student on /quizzes/create while keeping route path', () => {
    mockState.auth!.token = 'token'
    mockState.auth!.isAuthenticated = true
    mockState.user!.user!.role = 'student'

    render(<App />, mockState, '/quizzes/create')

    expect(
      screen.queryByText(/You are not authorized to view this resource./i)
    ).not.toBeNull()
    expect(screen.getByTestId('router-location').textContent).toContain(
      '/quizzes/create'
    )
  })

  it('renders creator page for teacher on /quizzes/create', () => {
    mockState.auth!.token = 'token'
    mockState.auth!.isAuthenticated = true
    mockState.user!.user!.role = 'teacher'

    render(<App />, mockState, '/quizzes/create')

    expect(screen.queryByRole('button', { name: 'Submit' })).not.toBeNull()
    expect(
      screen.queryByText(/You are not authorized to view this resource./i)
    ).toBeNull()
  })

  it('renders a 403 page for student on /quizzes/:id/edit while keeping route path', () => {
    mockState.auth!.token = 'token'
    mockState.auth!.isAuthenticated = true
    mockState.user!.user!.role = 'student'

    render(<App />, mockState, '/quizzes/quiz-id-0/edit')

    expect(
      screen.queryByText(/You are not authorized to view this resource./i)
    ).not.toBeNull()
    expect(screen.getByTestId('router-location').textContent).toContain(
      '/quizzes/quiz-id-0/edit'
    )
  })

  it('renders quiz editor page for teacher on /quizzes/:id/edit', () => {
    mockState.auth!.token = 'token'
    mockState.auth!.isAuthenticated = true
    mockState.user!.user!.role = 'teacher'

    render(<App />, mockState, '/quizzes/quiz-id-0/edit')

    expect(
      screen.queryByRole('button', { name: 'Confirm Edits' })
    ).not.toBeNull()
    expect(
      screen.queryByText(/You are not authorized to view this resource./i)
    ).toBeNull()
  })

  it('renders the quiz answer form on /quizzes/:id/form', () => {
    mockState.auth!.token = 'token'
    mockState.auth!.isAuthenticated = true
    mockState.user!.user!.role = 'student'

    render(<App />, mockState, '/quizzes/quiz-id-0/form')

    expect(screen.queryByTestId('quiz-answer-form')).not.toBeNull()
  })

  it('renders the quiz results list for teacher on /quizzes/:id/results', () => {
    mockState.auth!.token = 'token'
    mockState.auth!.isAuthenticated = true
    mockState.user!.user!.role = 'teacher'

    render(<App />, mockState, '/quizzes/quiz-id-0/results')

    expect(screen.queryByText(/Results for quiz/i)).not.toBeNull()
  })

  it('renders a 403 page for student on /quizzes/:id/results while keeping route path', () => {
    mockState.auth!.token = 'token'
    mockState.auth!.isAuthenticated = true
    mockState.user!.user!.role = 'student'

    render(<App />, mockState, '/quizzes/quiz-id-0/results')

    expect(
      screen.queryByText(/You are not authorized to view this resource./i)
    ).not.toBeNull()
    expect(screen.getByTestId('router-location').textContent).toContain(
      '/quizzes/quiz-id-0/results'
    )
  })

  it("renders a user's result for a quiz on /quizzes/:id/results/:userId", async () => {
    const { useSingleResult } = await import('hooks')
    vi.mocked(useSingleResult).mockReturnValueOnce([
      clone(state.result),
      null,
      false,
    ])
    mockState.auth!.token = 'token'
    mockState.auth!.isAuthenticated = true

    render(<App />, mockState, '/quizzes/quiz-id-0/results/user-id-1')

    expect(screen.queryByText(/results for:/i)).not.toBeNull()
  })

  it('renders a 404 page on an unknown route while keeping route path', () => {
    render(<App />, mockStore, '/no-such-page')

    expect(screen.getByText(/wasn't found/i)).toBeInTheDocument()
    expect(screen.getByTestId('router-location').textContent).toContain(
      '/no-such-page'
    )
  })
})
