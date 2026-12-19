import { renderHook, waitFor } from '@testing-library/react'
import clone from 'clone'

vi.mock('api')
import API from 'api'

import { Success } from 'api/api-result'
import { User } from 'api/models'
import { quizResults, quizzes, user } from 'mocks/state'
import { useDashboard } from './useDashboard'

const pageOf = <T>(items: T[]) => ({
  items,
  total: 12,
  page: 1,
  limit: 1,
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

  it("loads only a teacher's latest quiz, and not results", async () => {
    const teacher = makeUser({ role: 'teacher' })
    const { result } = renderHook(() => useDashboard(teacher))

    await waitFor(() => expect(result.current.quizzes.loading).toBe(false))
    expect(API.User.getQuizzes).toHaveBeenCalledWith('listing', 1, 1)
    expect(result.current.quizzes.data).toEqual(pageOf(quizzes))
    expect(API.User.getResults).not.toHaveBeenCalled()
  })

  it("loads only a student's latest result, and not quizzes", async () => {
    const student = makeUser({ role: 'student' })
    const { result } = renderHook(() => useDashboard(student))

    await waitFor(() => expect(result.current.results.loading).toBe(false))
    expect(API.User.getResults).toHaveBeenCalledWith('listing', 1, 1)
    expect(result.current.results.data).toEqual(pageOf(quizResults))
    expect(API.User.getQuizzes).not.toHaveBeenCalled()
  })
})
