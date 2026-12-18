import { act, renderHook, waitFor } from '@testing-library/react'
import clone from 'clone'

vi.mock('api')
import API from 'api'

import { Success } from 'api/api-result'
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

  it('loads the current page again on reload', async () => {
    const teacher = makeUser({ role: 'teacher' })
    const { result } = renderHook(() => useDashboard(teacher, 1, 10))
    await waitFor(() => expect(result.current.quizzes.loading).toBe(false))

    vi.mocked(API.User.getQuizzes).mockResolvedValueOnce(
      new Success(pageOf([]), 200)
    )
    act(() => result.current.reload())

    expect(API.User.getQuizzes).toHaveBeenCalledTimes(2)
    await waitFor(() => expect(result.current.quizzes.data).toEqual(pageOf([])))
  })
})
