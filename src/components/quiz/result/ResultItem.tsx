import React from 'react'
import { Button, Col, Row } from 'react-bootstrap'

import { useNavigate } from 'react-router-dom'
import { ResultListing } from 'api/models'

type Props = {
  result: ResultListing
}

/**
 * Displays the brief info for a user's quiz result, within the quiz owner's
 * list of results for the quiz.
 */
const ResultItem = ({
  result: { quiz: quizId, user: userId, username, score },
}: Props) => {
  const navigate = useNavigate()
  const goToResult = () => {
    navigate(`/results?quiz=${quizId}&user=${userId}`)
  }

  return (
    <>
      <Row className='mb-1 align-items-center'>
        <Col
          xs={12}
          sm
          className='d-flex align-items-center justify-content-start'>
          <h5 className='mb-0'>Results for {username}:</h5>
        </Col>
        <Col
          xs={12}
          sm='auto'
          className='d-flex align-items-center justify-content-start justify-content-sm-end'>
          <Button
            variant='primary'
            size='sm'
            className='ms-1-sm'
            onClick={() => goToResult()}>
            Details
          </Button>
        </Col>
      </Row>
      <p className='mb-1'>Score: {(score! * 100.0).toFixed(2)}%</p>
    </>
  )
}

export default ResultItem
