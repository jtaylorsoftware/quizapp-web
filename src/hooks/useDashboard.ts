import API from 'api'
import { Page, QuizListing, ResultListing, User } from 'api/models'
import { useCallback, useState } from 'react'
import { useMountedEffect } from 'hooks'
import { Failure, isSuccess } from 'api/api-result'

type LoadingData<T> = {
  loading: boolean
  data?: T
  error?: Failure | null
}

type DashboardData = {
  quizzes: LoadingData<Page<QuizListing>>
  results: LoadingData<Page<ResultListing>>
  /** Loads the current page again, such as after a quiz on it was deleted. */
  reload: () => void
}

type DashboardLists = Omit<DashboardData, 'reload'>

/**
 * Loads one page of the signed-in user's dashboard list: their quizzes for a
 * teacher or their results for a student. Loads again when the user or page
 * changes, or on `reload`.
 * @param page 1-based number of the page to load.
 * @param limit Most items on a page.
 */
export const useDashboard = (
  user: User | null | undefined,
  page: number,
  limit: number
): DashboardData => {
  const [data, setData] = useState<DashboardLists>({
    quizzes: { loading: true },
    results: { loading: true },
  })
  const [reloadCount, setReloadCount] = useState(0)

  const userId = user?.id
  const role = user?.role

  useMountedEffect(
    (status) => {
      if (role !== 'teacher') {
        return
      }
      // Keep the shown page until the next one arrives, so the table doesn't
      // flicker to a spinner on every page change.
      setData((prev) => ({
        ...prev,
        quizzes: { ...prev.quizzes, loading: true },
      }))
      API.User.getQuizzes('listing', page, limit).then((result) => {
        if (!status.mounted) {
          return
        }
        setData((prev) => ({
          ...prev,
          quizzes: isSuccess(result)
            ? { loading: false, data: result.data }
            : { loading: false, error: result },
        }))
      })
    },
    [userId, role, page, limit, reloadCount]
  )

  useMountedEffect(
    (status) => {
      if (role !== 'student') {
        return
      }
      setData((prev) => ({
        ...prev,
        results: { ...prev.results, loading: true },
      }))
      API.User.getResults('listing', page, limit).then((result) => {
        if (!status.mounted) {
          return
        }
        setData((prev) => ({
          ...prev,
          results: isSuccess(result)
            ? { loading: false, data: result.data }
            : { loading: false, error: result },
        }))
      })
    },
    [userId, role, page, limit, reloadCount]
  )

  const reload = useCallback(() => setReloadCount((count) => count + 1), [])

  return { ...data, reload }
}
