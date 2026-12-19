import React, { useCallback, useEffect } from 'react'
import { Col, Container, Row } from 'react-bootstrap'
import { useSearchParams } from 'react-router-dom'

import { useAppDispatch, useAppSelector, useDashboard } from 'hooks'
import { createAlert } from 'store/alerts/thunks'
import { Page } from 'api/models'

import Spinner from 'components/common/Spinner'
import QuizTable from './QuizTable'
import ResultTable from './ResultTable'
import { countPages } from './TableFooter'

/** Most quizzes or results shown on one page of the dashboard table. */
const PAGE_SIZE = 10

const colSize = {
  xs: 12,
  xl: 11,
  xxl: 10,
}

/**
 * Reads the 1-based page number from the `page` search parameter, falling back
 * to the first page when it is missing or not a positive safe integer.
 */
const parsePage = (value: string | null): number => {
  const page = Number(value)
  // Past the safe range the number no longer prints as digits (1e21), which
  // the API rejects.
  return Number.isSafeInteger(page) && page >= 1 ? page : 1
}

/**
 * Dashboard for a user: a table of the quizzes they created if they are a
 * teacher, or of their quiz results if they are a student. The page shown is
 * kept in the URL so it survives reloads and back navigation.
 */
const Dashboard = () => {
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.user)
  const [searchParams, setSearchParams] = useSearchParams()
  const page = parsePage(searchParams.get('page'))
  const { quizzes, results, removeQuiz } = useDashboard(
    user.user,
    page,
    PAGE_SIZE
  )

  const isTeacher = user.user?.role === 'teacher'
  const loaded: Page<unknown> | undefined = isTeacher
    ? quizzes.data
    : results.data
  const error = isTeacher ? quizzes.error : results.error

  const goToPage = useCallback(
    (next: number, replace = false) => {
      setSearchParams({ page: String(next) }, { replace })
    },
    [setSearchParams]
  )

  // Each failed load gives a new error, so this alerts once per failure rather
  // than on every render. The table keeps showing the last page that loaded.
  useEffect(() => {
    if (error == null) {
      return
    }
    dispatch(
      createAlert({
        msg: isTeacher
          ? "We couldn't load your quizzes right now."
          : "We couldn't load your quiz results right now.",
        type: 'danger',
      })
    )
  }, [error, isTeacher, dispatch])

  // A page can end up past the last one, such as after deleting the only quiz
  // on it, so move back to the last page that has items.
  useEffect(() => {
    if (loaded != null && loaded.total > 0 && page > countPages(loaded)) {
      goToPage(countPages(loaded), true)
    }
  }, [loaded, page, goToPage])

  if (user.loading) {
    return <Spinner />
  }

  return (
    <div className='content'>
      <Container fluid className='dashboard'>
        <Row className='pt-1 mt-1'>
          <Col {...colSize} className='dashboard__block mx-auto'>
            {isTeacher ? (
              <QuizTable
                loading={quizzes.loading}
                page={quizzes.data}
                onPageChange={goToPage}
                onQuizDeleted={removeQuiz}
              />
            ) : (
              <ResultTable
                loading={results.loading}
                page={results.data}
                onPageChange={goToPage}
              />
            )}
          </Col>
        </Row>
      </Container>
    </div>
  )
}

export default Dashboard
