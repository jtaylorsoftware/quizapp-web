import React, { useEffect, useState } from 'react'
import { Button, Col, Row } from 'react-bootstrap'

import { Link, useNavigate } from 'react-router-dom'
import moment from 'moment'

import { deleteQuiz } from 'store/user/thunks'
import { useAppDispatch } from 'hooks'
import {
  calculateTimeDifference,
  createTimestamp,
  isDateInPast,
} from 'util/date'
import { QuizListing } from 'api/models'

import DeleteButton from 'components/common/DeleteButton'

type Props = {
  quiz: QuizListing
  /** Called with the quiz's id after it was deleted. */
  onDeleted?: (id: string) => void
}

/**
 * Displays the short info listing for a Quiz
 */
const QuizItem = ({
  quiz: { id, title, expiration, createdAt, questionCount, resultsCount },
  onDeleted,
}: Props) => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const goToQuizEditor = () => {
    navigate(`/quizzes/${id}/edit`)
  }

  const goToResults = () => {
    navigate(`/quizzes/${id}/results`)
  }

  const [isExpired, setIsExpired] = useState(false)
  const [timestamp, setTimestamp] = useState('')

  // calculate if expired
  useEffect(() => {
    const now = moment()
    setTimestamp(
      createTimestamp(calculateTimeDifference(now, moment(createdAt)))
    )
    setIsExpired(isDateInPast(expiration))
  }, [expiration, createdAt])

  const linkToQuiz = `/quizzes/${id}/form`
  return (
    <>
      <Row className='mb-1 align-items-center'>
        <Col
          xs={12}
          sm
          className='d-flex align-items-center justify-content-start'>
          <h4 className='mb-0'>{title}</h4>
        </Col>
        <Col
          xs={12}
          sm='auto'
          className='d-flex flex-wrap align-items-center justify-content-start justify-content-sm-end mt-2 mt-sm-0'>
          <DeleteButton
            text='Delete'
            onClick={() =>
              dispatch(deleteQuiz(id)).then((deleted) => {
                if (deleted) {
                  onDeleted?.(id)
                }
              })
            }
            confirm={true}
            modalConfig={{
              header: 'Confirm Quiz Deletion',
              body: 'Are you sure you want to delete this quiz? This action is irreversible!',
              confirmText: 'Yes, delete this quiz.',
            }}
          />
          <Button
            variant='info'
            size='sm'
            className='ms-1-sm'
            onClick={() => goToQuizEditor()}>
            Edit
          </Button>
          <Button
            variant='primary'
            size='sm'
            className='ms-1-sm'
            onClick={() => goToResults()}>
            Results
          </Button>
        </Col>
      </Row>
      <p className='mb-1'>
        {questionCount} {questionCount === 1 ? 'Question' : 'Questions'}
      </p>
      <p className='mb-1'>
        {resultsCount} {resultsCount === 1 ? 'Response' : 'Responses'}
      </p>
      <p className='mb-1 text-truncate'>
        Link:{' '}
        <Link target='_blank' to={linkToQuiz}>
          {linkToQuiz}
        </Link>
      </p>
      <Row>
        <Col xs={12} sm className='d-flex'>
          <small
            data-testid={'created-timestamp'}
            className='text-muted text-start'>
            Created {timestamp}
          </small>
        </Col>
        {isExpired ? (
          <Col
            xs={12}
            sm
            className='d-flex flex-wrap align-items-center justify-content-start justify-content-sm-end'>
            <small className='text-danger text-end'>Expired</small>
          </Col>
        ) : null}
      </Row>
    </>
  )
}

export default QuizItem
