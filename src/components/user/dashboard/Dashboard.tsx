import React, { useEffect } from 'react'
import { Col, Container, Row } from 'react-bootstrap'

import { useAppDispatch, useAppSelector, useDashboard } from 'hooks'
import { createAlert } from 'store/alerts/thunks'

import Spinner from 'components/common/Spinner'
import UserInfo from './UserInfo'
import QuizSummary from './QuizSummary'
import ResultSummary from './ResultSummary'

const colSize = {
  sm: 10,
  md: 8,
  lg: 7,
  xl: 6,
}

/**
 * Dashboard for a user: their account info, and a summary of the quizzes they
 * created if they are a teacher, or of their quiz results if they are a
 * student.
 */
const Dashboard = () => {
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.user)
  const { quizzes, results } = useDashboard(user.user)

  const isTeacher = user.user?.role === 'teacher'
  const error = isTeacher ? quizzes.error : results.error

  // Each failed load gives a new error, so this alerts once per failure rather
  // than on every render.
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

  if (user.loading) {
    return <Spinner />
  }

  return (
    <div className='content'>
      <Container fluid className='dashboard'>
        <Row className='pt-1 mt-1'>
          <Col {...colSize} className='dashboard__block mx-auto'>
            <UserInfo />
          </Col>
        </Row>
        <Row className='pt-1 mt-3'>
          <Col {...colSize} className='dashboard__block mx-auto'>
            {isTeacher ? (
              <QuizSummary loading={quizzes.loading} page={quizzes.data} />
            ) : (
              <ResultSummary loading={results.loading} page={results.data} />
            )}
          </Col>
        </Row>
      </Container>
    </div>
  )
}

export default Dashboard
