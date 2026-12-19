import { renderHook, waitFor } from '@testing-library/react'
import clone from 'clone'

vi.mock('api')
import API from 'api'

import { Success } from 'api/api-result'
import { quizResults, quizzes } from 'mocks/state'
import { useUserQuizzes, useUserResults } from './useUserLists'

const pageOf = <T>(items: T[]) => ({
  items,
  total: items.length,
  page: 1,
  limit: 10,
})

describe('useUserQuizzes', () => {
  beforeEach(() => {
    vi.mocked(API.User.getQuizzes).mockReset()
    vi.mocked(API.User.getQuizzes).mockResolvedValue(
      new Success(pageOf(clone(quizzes)), 200)
    )
  })

  it("loads the requested page of the user's quizzes", async () => {
    const { result } = renderHook(() => useUserQuizzes(2, 10))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(API.User.getQuizzes).toHaveBeenCalledWith('listing', 2, 10)
    expect(result.current.data).toEqual(pageOf(quizzes))
  })
})

describe('useUserResults', () => {
  beforeEach(() => {
    vi.mocked(API.User.getResults).mockReset()
    vi.mocked(API.User.getResults).mockResolvedValue(
      new Success(pageOf(clone(quizResults)), 200)
    )
  })

  it("loads the requested page of the user's results", async () => {
    const { result } = renderHook(() => useUserResults(3, 10))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(API.User.getResults).toHaveBeenCalledWith('listing', 3, 10)
    expect(result.current.data).toEqual(pageOf(quizResults))
  })
})
