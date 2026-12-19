import React from 'react'
import userEvent from '@testing-library/user-event'

import { render, screen, waitFor, within } from 'util/test-utils'

import clone from 'clone'

import * as state from 'mocks/state'

vi.mock('store/user/thunks')
import { deleteQuiz } from 'store/user/thunks'

vi.mock('store/alerts/thunks')
import { createAlert } from 'store/alerts/thunks'

vi.mock('hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('hooks')>()
  return { ...actual, useDashboard: vi.fn() }
})
import { useDashboard } from 'hooks'

import Dashboard from './Dashboard'
import { RootState } from 'store/store'
import { Page, QuizListing, ResultListing } from 'api/models'
import { Failure } from 'api/api-result'

type DashboardData = ReturnType<typeof useDashboard>

const makePage = <T,>(
  items: T[],
  overrides: Partial<Page<T>> = {}
): Page<T> => ({ items, total: items.length, page: 1, limit: 10, ...overrides })

const makeDashboardData = (
  overrides: Partial<DashboardData> = {}
): DashboardData => ({
  quizzes: {
    loading: false,
    data: makePage<QuizListing>(clone(state.quizzes)),
  },
  results: {
    loading: false,
    data: makePage<ResultListing>(clone(state.quizResults)),
  },
  removeQuiz: vi.fn(),
  ...overrides,
})

describe('Dashboard', () => {
  const useDashboardMock = vi.mocked(useDashboard)
  let mockState: Partial<RootState>

  beforeEach(() => {
    mockState = clone(state)
    mockState.auth!.isAuthenticated = true
    useDashboardMock.mockReset()
    vi.mocked(createAlert).mockReset()
    vi.mocked(createAlert).mockReturnValue(async () => {})
    useDashboardMock.mockReturnValue(makeDashboardData())
  })

  it('renders without crashing', () => {
    render(<Dashboard />, mockState)
  })

  it('renders a spinner if user is loading', () => {
    mockState.user!.loading = true
    render(<Dashboard />, mockState)
    expect(screen.queryByRole('status')).not.toBeNull()
  })

  it('does not render user info', () => {
    render(<Dashboard />, mockState)
    expect(screen.queryByText(/hello/i)).toBeNull()
    expect(screen.queryByText(/email:/i)).toBeNull()
    expect(screen.queryByText(/joined/i)).toBeNull()
  })

  it('renders the quiz table if the user is a teacher', () => {
    mockState.user!.user!.role = 'teacher'
    render(<Dashboard />, mockState)
    expect(screen.queryByText(/quizzes you created/i)).not.toBeNull()
    expect(
      screen.getByRole('cell', { name: state.quizzes[0].title })
    ).toBeInTheDocument()
  })

  it('does not render the quiz table if the user is a student', () => {
    mockState.user!.user!.role = 'student'
    render(<Dashboard />, mockState)
    expect(screen.queryByText(/quizzes you created/i)).toBeNull()
  })

  it('renders the result table if the user is a student', () => {
    mockState.user!.user!.role = 'student'
    render(<Dashboard />, mockState)
    expect(screen.queryByText(/your quiz results/i)).not.toBeNull()
    expect(
      screen.getByRole('cell', { name: state.quizResults[0].quizTitle })
    ).toBeInTheDocument()
  })

  it('does not render the result table if the user is a teacher', () => {
    mockState.user!.user!.role = 'teacher'
    render(<Dashboard />, mockState)
    expect(screen.queryByText(/your quiz results/i)).toBeNull()
  })

  it('loads the first page of 10 when the URL names no page', () => {
    render(<Dashboard />, mockState, '/dashboard')
    expect(useDashboardMock).toHaveBeenCalledWith(mockState.user!.user, 1, 10)
  })

  it('loads the page the URL names', () => {
    render(<Dashboard />, mockState, '/dashboard?page=2')
    expect(useDashboardMock).toHaveBeenCalledWith(mockState.user!.user, 2, 10)
  })

  it('loads the first page when the URL names an invalid page', () => {
    render(<Dashboard />, mockState, '/dashboard?page=abc')
    expect(useDashboardMock).toHaveBeenCalledWith(mockState.user!.user, 1, 10)
  })

  it('loads the first page when the URL names a page too large to send', () => {
    render(<Dashboard />, mockState, '/dashboard?page=1e21')
    expect(useDashboardMock).toHaveBeenCalledWith(mockState.user!.user, 1, 10)
  })

  it('puts the page chosen in the URL', async () => {
    mockState.user!.user!.role = 'student'
    useDashboardMock.mockReturnValue(
      makeDashboardData({
        results: {
          loading: false,
          data: makePage(clone(state.quizResults), { total: 25 }),
        },
      })
    )
    render(<Dashboard />, mockState, '/dashboard')
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: '3' }))

    expect(screen.getByTestId('router-location').textContent).toBe(
      '/dashboard?page=3'
    )
  })

  it('goes to the last page when the URL names a page past the end', async () => {
    mockState.user!.user!.role = 'teacher'
    useDashboardMock.mockReturnValue(
      makeDashboardData({
        quizzes: {
          loading: false,
          data: makePage<QuizListing>([], { page: 5, total: 25 }),
        },
      })
    )
    render(<Dashboard />, mockState, '/dashboard?page=5')

    await waitFor(() =>
      expect(screen.getByTestId('router-location').textContent).toBe(
        '/dashboard?page=3'
      )
    )
  })

  it('removes a quiz from the page after it is deleted', async () => {
    vi.mocked(deleteQuiz).mockReturnValue(async () => true)
    const data = makeDashboardData()
    useDashboardMock.mockReturnValue(data)
    mockState.user!.user!.role = 'teacher'
    render(<Dashboard />, mockState)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    const { getByText } = within(screen.getByRole('dialog'))
    await user.click(getByText(/yes, delete/i))

    await waitFor(() =>
      expect(data.removeQuiz).toHaveBeenCalledWith(state.quizzes[0].id)
    )
  })

  it('alerts once when a page fails to load, keeping the shown page', () => {
    mockState.user!.user!.role = 'teacher'
    const data = makeDashboardData()
    data.quizzes.error = new Failure(500, [])
    useDashboardMock.mockReturnValue(data)
    const { rerender } = render(<Dashboard />, mockState)
    rerender(<Dashboard />)

    expect(createAlert).toHaveBeenCalledTimes(1)
    expect(createAlert).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'danger' })
    )
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('does not alert when the page loads', () => {
    render(<Dashboard />, mockState)
    expect(createAlert).not.toHaveBeenCalled()
  })
})
