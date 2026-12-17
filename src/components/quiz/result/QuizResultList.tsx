import React from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button, Col, Container, ListGroup, Row, Stack } from 'react-bootstrap'

import Footer from 'components/quiz/common/Footer'
import Spinner from 'components/common/Spinner'
import ErrorPage from 'components/errors/ErrorPage'
import ResultItem from './ResultItem'

import { createAlert } from 'store/alerts/thunks'
import { useQuiz, useResultList } from 'hooks'
import { useAppDispatch } from 'hooks'

const colSize = {
  sm: 10,
  md: 8,
  lg: 7,
  xl: 6,
}

/**
 * Displays a list of results belonging to a quiz. This would only be accessed by the owner of the quiz.
 */
const QuizResultList = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()

  const [quiz, quizError, quizLoading] = useQuiz(id ?? '', 'form')
  const [results, resultError, resultLoading] = useResultList(
    id ?? '',
    'listing'
  )

  const goToDashboard = () => {
    navigate('/dashboard')
  }

  if (quizLoading || resultLoading) {
    return <Spinner />
  } else if (quizError) {
    dispatch(
      createAlert({
        msg: "We couldn't load your quiz right now.",
        type: 'danger',
      })
    )
    return <ErrorPage status={quizError.status} />
  } else if (resultError) {
    dispatch(
      createAlert({
        msg: "We couldn't load your quiz results right now.",
        type: 'danger',
      })
    )
    return <ErrorPage status={resultError.status} />
  }

  return (
    <>
      <div className='content'>
        <Container fluid className='quiz-results'>
          <Row>
            <Col {...colSize} className='quiz-results__block mx-auto'>
              <h3 className='mb-2'>Results for quiz "{quiz!.title}":</h3>
              <div className='mb-2'>
                {results!.length === 0 ? (
                  <h6 className='mb-1'>Nobody has responded to this quiz!</h6>
                ) : (
                  <ListGroup className='w-100'>
                    {results!.map((result, index) => {
                      return (
                        <ListGroup.Item key={index}>
                          <ResultItem result={result} />
                        </ListGroup.Item>
                      )
                    })}
                  </ListGroup>
                )}
              </div>
            </Col>
          </Row>
        </Container>
      </div>

      <Footer>
        <Button variant='success' className='ms-1' onClick={goToDashboard}>
          Back to dashboard
        </Button>
      </Footer>
    </>
  )
}

export default QuizResultList
