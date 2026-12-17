import { act, renderHook, waitFor } from '@testing-library/react'
import clone from 'clone'

vi.mock('api')
import API from 'api'

import { Success } from 'api/api-result'
import { quizResults, quizzes, user } from 'mocks/state'
import { useDashboard } from './useDashboard'

const pageOf = <T>(items: T[]) => ({
  items,
  total: items.length,
  page: 1,
  limit: 100,
})

describe('useDashboard', () => {
  beforeEach(() => {
    vi.mocked(API.User.getQuizzes).mockResolvedValue(
      new Success(pageOf(clone(quizzes)), 200)
    )
    vi.mocked(API.User.getResults).mockResolvedValue(
      new Success(pageOf(clone(quizResults)), 200)
    )
  })

  it("loads the items of the user's quiz and result pages", async () => {
    const { result } = renderHook(() => useDashboard(user.user))

    await waitFor(() => {
      expect(result.current.quizzes.loading).toBe(false)
      expect(result.current.results.loading).toBe(false)
    })
    expect(result.current.quizzes.data).toEqual(quizzes)
    expect(result.current.results.data).toEqual(quizResults)
  })

  it('removes a deleted quiz from the loaded quizzes', async () => {
    const { result } = renderHook(() => useDashboard(user.user))
    await waitFor(() => expect(result.current.quizzes.loading).toBe(false))

    act(() => result.current.removeQuiz(quizzes[0].id))

    expect(result.current.quizzes.data).toEqual([])
  })
})
