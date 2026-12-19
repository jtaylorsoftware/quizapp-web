import { QuizListing, ResultListing, User } from 'api/models'
import { LoadingPage, usePagedList } from './usePagedList'
import { loadUserQuizzes, loadUserResults } from './useUserLists'

type DashboardData = {
  quizzes: LoadingPage<QuizListing>
  results: LoadingPage<ResultListing>
}

/**
 * Loads what the dashboard summarizes: the latest quiz a teacher created, or
 * the latest result of a student. Each comes on a page of one, whose total is
 * how many the user has.
 */
export const useDashboard = (user: User | null | undefined): DashboardData => {
  const role = user?.role
  const quizzes = usePagedList(
    role === 'teacher' ? loadUserQuizzes : null,
    1,
    1
  )
  const results = usePagedList(
    role === 'student' ? loadUserResults : null,
    1,
    1
  )
  return { quizzes, results }
}
