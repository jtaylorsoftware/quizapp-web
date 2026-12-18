import API from 'api'
import { ID, ResultListType, QuizListType, User } from 'api/models'
import { useCallback, useState } from 'react'
import { useMountedEffect } from 'hooks'
import { Failure, isSuccess } from 'api/api-result'
import { MAX_PAGE_LIMIT } from 'schemas/common'

type LoadingData<T> = {
  loading: boolean
  data?: T
  error?: Failure | null
}

type DashboardData = {
  quizzes: LoadingData<QuizListType<'listing'>>
  results: LoadingData<ResultListType<'listing'>>
  /** Removes a deleted quiz from the loaded list. */
  removeQuiz: (id: ID) => void
}

type DashboardLists = Omit<DashboardData, 'removeQuiz'>

/**
 * Loads the signed-in user's quizzes and results for the dashboard, once per user.
 */
export const useDashboard = (user: User | null | undefined): DashboardData => {
  const [data, setData] = useState<DashboardLists>({
    quizzes: {
      loading: true,
    },
    results: {
      loading: true,
    },
  })

  const userId = user?.id

  useMountedEffect(
    (status) => {
      API.User.getQuizzes('listing', 1, MAX_PAGE_LIMIT).then((result) => {
        if (status.mounted) {
          if (isSuccess(result)) {
            setData((prev) => {
              return {
                results: prev.results,
                quizzes: {
                  loading: false,
                  data: result.data.items,
                },
              }
            })
          } else {
            setData((prev) => {
              return {
                results: prev.results,
                quizzes: {
                  loading: false,
                  error: result,
                },
              }
            })
          }
        }
      })
    },
    [userId]
  )

  useMountedEffect(
    (status) => {
      API.User.getResults('listing', 1, MAX_PAGE_LIMIT).then((result) => {
        if (status.mounted) {
          if (isSuccess(result)) {
            setData((prev) => {
              return {
                quizzes: prev.quizzes,
                results: {
                  loading: false,
                  data: result.data.items,
                },
              }
            })
          } else {
            setData((prev) => {
              return {
                quizzes: prev.quizzes,
                results: {
                  loading: false,
                  error: result,
                },
              }
            })
          }
        }
      })
    },
    [userId]
  )

  const removeQuiz = useCallback((id: ID) => {
    setData((prev) => ({
      results: prev.results,
      quizzes: {
        ...prev.quizzes,
        data: prev.quizzes.data?.filter((quiz) => quiz.id !== id),
      },
    }))
  }, [])

  return { ...data, removeQuiz }
}
