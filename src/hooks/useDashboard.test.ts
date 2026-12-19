import { act, renderHook, waitFor } from '@testing-library/react'
import clone from 'clone'

vi.mock('api')
import API from 'api'

import { Failure, Success } from 'api/api-result'
import { User } from 'api/models'
import { quizResults, quizzes, user } from 'mocks/state'
import { useDashboard } from './useDashboard'

const pageOf = <T>(items: T[], overrides: { page?: number } = {}) => ({
  items,
  total: items.length,
  page: 1,
  limit: 10,
  ...overrides,
})

const makeUser = (overrides: Partial<User> = {}): User => ({
  ...clone(user.user!),
  ...overrides,
})

describe('useDashboard', () => {
  beforeEach(() => {
    vi.mocked(API.User.getQuizzes).mockReset()
    vi.mocked(API.User.getResults).mockReset()
    vi.mocked(API.User.getQuizzes).mockResolvedValue(
      new Success(pageOf(clone(quizzes)), 200)
    )
    vi.mocked(API.User.getResults).mockResolvedValue(
      new Success(pageOf(clone(quizResults)), 200)
    )
  })

  it("loads the requested page of a teacher's quizzes and not results", async () => {
    const teacher = makeUser({ role: 'teacher' })
    const { result } = renderHook(() => useDashboard(teacher, 2, 10))

    await waitFor(() => expect(result.current.quizzes.loading).toBe(false))
    expect(API.User.getQuizzes).toHaveBeenCalledWith('listing', 2, 10)
    expect(result.current.quizzes.data).toEqual(pageOf(quizzes))
    expect(API.User.getResults).not.toHaveBeenCalled()
  })

  it("loads the requested page of a student's results and not quizzes", async () => {
    const student = makeUser({ role: 'student' })
    const { result } = renderHook(() => useDashboard(student, 3, 10))

    await waitFor(() => expect(result.current.results.loading).toBe(false))
    expect(API.User.getResults).toHaveBeenCalledWith('listing', 3, 10)
    expect(result.current.results.data).toEqual(pageOf(quizResults))
    expect(API.User.getQuizzes).not.toHaveBeenCalled()
  })

  it('loads the new page when the page changes', async () => {
    const teacher = makeUser({ role: 'teacher' })
    const { result, rerender } = renderHook(
      ({ page }) => useDashboard(teacher, page, 10),
      { initialProps: { page: 1 } }
    )
    await waitFor(() => expect(result.current.quizzes.loading).toBe(false))

    const secondPage = pageOf([], { page: 2 })
    vi.mocked(API.User.getQuizzes).mockResolvedValueOnce(
      new Success(secondPage, 200)
    )
    rerender({ page: 2 })

    expect(API.User.getQuizzes).toHaveBeenLastCalledWith('listing', 2, 10)
    await waitFor(() => expect(result.current.quizzes.data).toEqual(secondPage))
  })

  it('keeps the shown page when loading another page fails', async () => {
    const teacher = makeUser({ role: 'teacher' })
    const { result, rerender } = renderHook(
      ({ page }) => useDashboard(teacher, page, 10),
      { initialProps: { page: 1 } }
    )
    await waitFor(() => expect(result.current.quizzes.loading).toBe(false))

    const failure = new Failure(500, [])
    vi.mocked(API.User.getQuizzes).mockResolvedValueOnce(failure)
    rerender({ page: 2 })

    await waitFor(() => expect(result.current.quizzes.error).toBe(failure))
    expect(result.current.quizzes.loading).toBe(false)
    expect(result.current.quizzes.data).toEqual(pageOf(quizzes))
  })

  it('clears the error once a page loads', async () => {
    const teacher = makeUser({ role: 'teacher' })
    vi.mocked(API.User.getQuizzes).mockResolvedValueOnce(new Failure(500, []))
    const { result, rerender } = renderHook(
      ({ page }) => useDashboard(teacher, page, 10),
      { initialProps: { page: 1 } }
    )
    await waitFor(() => expect(result.current.quizzes.error).not.toBeNull())

    rerender({ page: 2 })

    await waitFor(() => expect(result.current.quizzes.error).toBeNull())
    expect(result.current.quizzes.data).toEqual(pageOf(quizzes))
  })

  it('takes a removed quiz off the page at once and loads the page again', async () => {
    const teacher = makeUser({ role: 'teacher' })
    const { result } = renderHook(() => useDashboard(teacher, 1, 10))
    await waitFor(() => expect(result.current.quizzes.loading).toBe(false))
    const [removed, ...rest] = quizzes

    vi.mocked(API.User.getQuizzes).mockReturnValueOnce(new Promise(() => {}))
    act(() => result.current.removeQuiz(removed.id))

    expect(result.current.quizzes.data?.items).toEqual(rest)
    expect(result.current.quizzes.data?.total).toBe(quizzes.length - 1)
    expect(API.User.getQuizzes).toHaveBeenCalledTimes(2)
  })

  it('leaves the page alone when removing a quiz not on it', async () => {
    const teacher = makeUser({ role: 'teacher' })
    const { result } = renderHook(() => useDashboard(teacher, 1, 10))
    await waitFor(() => expect(result.current.quizzes.loading).toBe(false))

    vi.mocked(API.User.getQuizzes).mockReturnValueOnce(new Promise(() => {}))
    act(() => result.current.removeQuiz('not-on-page'))

    expect(result.current.quizzes.data).toEqual(pageOf(quizzes))
  })
})
