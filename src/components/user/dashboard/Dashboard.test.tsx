import React from 'react'

import { render, screen } from 'util/test-utils'

import clone from 'clone'

import * as state from 'mocks/state'

vi.mock('store/alerts/thunks')
import { createAlert } from 'store/alerts/thunks'

vi.mock('hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('hooks')>()
  return { ...actual, useDashboard: vi.fn() }
})
import { useDashboard } from 'hooks'

import Dashboard from './Dashboard'
import { RootState } from 'store/store'
import { Page } from 'api/models'
import { Failure } from 'api/api-result'

type DashboardData = ReturnType<typeof useDashboard>

const makePage = <T,>(items: T[]): Page<T> => ({
  items,
  total: 5,
  page: 1,
  limit: 1,
})

const makeDashboardData = (
  overrides: Partial<DashboardData> = {}
): DashboardData => ({
  quizzes: { loading: false, data: makePage(clone(state.quizzes)) },
  results: { loading: false, data: makePage(clone(state.quizResults)) },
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

  it('renders user info', () => {
    render(<Dashboard />, mockState)
    expect(screen.queryByText(/hello/i)).not.toBeNull()
    expect(screen.queryByText(/email:/i)).not.toBeNull()
    expect(screen.queryByText(/joined/i)).not.toBeNull()
  })

  it('does not render the account settings', () => {
    render(<Dashboard />, mockState)
    expect(screen.queryByRole('button', { name: /change email/i })).toBeNull()
    expect(
      screen.queryByRole('button', { name: /change password/i })
    ).toBeNull()
  })

  it("summarizes a teacher's quizzes and not results", () => {
    mockState.user!.user!.role = 'teacher'
    render(<Dashboard />, mockState)
    expect(screen.getByText(/you've created 5 quizzes/i)).toBeInTheDocument()
    expect(screen.queryByText(/you've taken/i)).toBeNull()
  })

  it("summarizes a student's results and not quizzes", () => {
    mockState.user!.user!.role = 'student'
    render(<Dashboard />, mockState)
    expect(screen.getByText(/you've taken 5 quizzes/i)).toBeInTheDocument()
    expect(screen.queryByText(/you've created/i)).toBeNull()
  })

  it('does not render the full quiz or result table', () => {
    mockState.user!.user!.role = 'teacher'
    render(<Dashboard />, mockState)
    expect(screen.queryByRole('table')).toBeNull()
  })

  it('alerts once when the summary fails to load', () => {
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
  })

  it('does not alert when the summary loads', () => {
    render(<Dashboard />, mockState)
    expect(createAlert).not.toHaveBeenCalled()
  })
})
