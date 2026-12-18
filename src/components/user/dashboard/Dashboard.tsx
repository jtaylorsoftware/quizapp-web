import React, { useCallback, useEffect } from 'react'
import { Col, Container, Row } from 'react-bootstrap'
import { useSearchParams } from 'react-router-dom'

import { useAppSelector, useDashboard } from 'hooks'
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
 * to the first page when it is missing or not a positive integer.
 */
const parsePage = (value: string | null): number => {
  const page = Number(value)
  return Number.isInteger(page) && page >= 1 ? page : 1
}

/**
 * Dashboard for a user: a table of the quizzes they created if they are a
 * teacher, or of their quiz results if they are a student. The page shown is
 * kept in the URL so it survives reloads and back navigation.
 */
const Dashboard = () => {
  const user = useAppSelector((state) => state.user)
  const [searchParams, setSearchParams] = useSearchParams()
  const page = parsePage(searchParams.get('page'))
  const { quizzes, results, reload } = useDashboard(user.user, page, PAGE_SIZE)

  const isTeacher = user.user?.role === 'teacher'
  const loaded: Page<unknown> | undefined = isTeacher
    ? quizzes.data
    : results.data

  const goToPage = useCallback(
    (next: number, replace = false) => {
      setSearchParams({ page: String(next) }, { replace })
    },
    [setSearchParams]
  )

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
                onQuizDeleted={reload}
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
