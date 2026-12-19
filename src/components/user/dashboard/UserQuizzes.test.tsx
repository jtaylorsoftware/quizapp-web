import React from 'react'
import userEvent from '@testing-library/user-event'
import { useNavigate } from 'react-router-dom'

import { render, screen, waitFor, within } from 'util/test-utils'

import clone from 'clone'

import * as state from 'mocks/state'

vi.mock('store/user/thunks')
import { deleteQuiz } from 'store/user/thunks'

vi.mock('store/alerts/thunks')
import { createAlert } from 'store/alerts/thunks'

vi.mock('hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('hooks')>()
  return { ...actual, useUserQuizzes: vi.fn() }
})
import { useUserQuizzes } from 'hooks'

import UserQuizzes from './UserQuizzes'
import { RootState } from 'store/store'
import { Page, QuizListing } from 'api/models'
import { Failure } from 'api/api-result'

type QuizList = ReturnType<typeof useUserQuizzes>

const makePage = (
  overrides: Partial<Page<QuizListing>> = {}
): Page<QuizListing> => {
  const items = overrides.items ?? clone(state.quizzes)
  return { items, total: items.length, page: 1, limit: 10, ...overrides }
}

const makeQuizList = (overrides: Partial<QuizList> = {}): QuizList => ({
  loading: false,
  data: makePage(),
  removeItem: vi.fn(),
  ...overrides,
})

/** Goes back one history entry, as the browser's back button does. */
const BackButton = () => {
  const navigate = useNavigate()
  return <button onClick={() => navigate(-1)}>Back</button>
}

describe('UserQuizzes', () => {
  const useUserQuizzesMock = vi.mocked(useUserQuizzes)
  let mockState: Partial<RootState>

  beforeEach(() => {
    mockState = clone(state)
    mockState.auth!.isAuthenticated = true
    mockState.user!.user!.role = 'teacher'
    useUserQuizzesMock.mockReset()
    useUserQuizzesMock.mockReturnValue(makeQuizList())
    vi.mocked(createAlert).mockReset()
    vi.mocked(createAlert).mockReturnValue(async () => {})
  })

  it('renders the quiz table', () => {
    render(<UserQuizzes />, mockState)
    expect(screen.queryByText(/quizzes you created/i)).not.toBeNull()
    expect(
      screen.getByRole('cell', { name: state.quizzes[0].title })
    ).toBeInTheDocument()
  })

  it('loads the first page of 10 when the URL names no page', () => {
    render(<UserQuizzes />, mockState, '/quizzes')
    expect(useUserQuizzesMock).toHaveBeenCalledWith(1, 10)
  })

  it('loads the page the URL names', () => {
    render(<UserQuizzes />, mockState, '/quizzes?page=2')
    expect(useUserQuizzesMock).toHaveBeenCalledWith(2, 10)
  })

  it('loads the first page when the URL names an invalid page', () => {
    render(<UserQuizzes />, mockState, '/quizzes?page=abc')
    expect(useUserQuizzesMock).toHaveBeenCalledWith(1, 10)
  })

  it('loads the first page when the URL names a page too large to send', () => {
    render(<UserQuizzes />, mockState, '/quizzes?page=1e21')
    expect(useUserQuizzesMock).toHaveBeenCalledWith(1, 10)
  })

  it('puts the page chosen in the URL', async () => {
    useUserQuizzesMock.mockReturnValue(
      makeQuizList({ data: makePage({ total: 25 }) })
    )
    render(<UserQuizzes />, mockState, '/quizzes')
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: '3' }))

    expect(screen.getByTestId('router-location').textContent).toBe(
      '/quizzes?page=3'
    )
  })

  it('replaces the history entry when changing page', async () => {
    useUserQuizzesMock.mockReturnValue(
      makeQuizList({ data: makePage({ total: 25 }) })
    )
    render(
      <>
        <UserQuizzes />
        <BackButton />
      </>,
      mockState,
      '/quizzes'
    )
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: '3' }))
    await user.click(screen.getByRole('button', { name: 'Back' }))

    expect(screen.getByTestId('router-location').textContent).toBe(
      '/quizzes?page=3'
    )
  })

  it('goes to the last page when the URL names a page past the end', async () => {
    useUserQuizzesMock.mockReturnValue(
      makeQuizList({ data: makePage({ items: [], page: 5, total: 25 }) })
    )
    render(<UserQuizzes />, mockState, '/quizzes?page=5')

    await waitFor(() =>
      expect(screen.getByTestId('router-location').textContent).toBe(
        '/quizzes?page=3'
      )
    )
  })

  it('removes a quiz from the page after it is deleted', async () => {
    vi.mocked(deleteQuiz).mockReturnValue(async () => true)
    const list = makeQuizList()
    useUserQuizzesMock.mockReturnValue(list)
    render(<UserQuizzes />, mockState)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    const { getByText } = within(screen.getByRole('dialog'))
    await user.click(getByText(/yes, delete/i))

    await waitFor(() =>
      expect(list.removeItem).toHaveBeenCalledWith(state.quizzes[0].id)
    )
  })

  it('alerts once when a page fails to load, keeping the shown page', () => {
    useUserQuizzesMock.mockReturnValue(
      makeQuizList({ error: new Failure(500, []) })
    )
    const { rerender } = render(<UserQuizzes />, mockState)
    rerender(<UserQuizzes />)

    expect(createAlert).toHaveBeenCalledTimes(1)
    expect(createAlert).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'danger' })
    )
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('does not alert when the page loads', () => {
    render(<UserQuizzes />, mockState)
    expect(createAlert).not.toHaveBeenCalled()
  })
})
