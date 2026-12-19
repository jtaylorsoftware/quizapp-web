import React from 'react'
import { Stack } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import moment from 'moment'

import { QuizListing } from 'api/models'
import {
  calculateTimeDifference,
  createTimestamp,
  isDateInPast,
} from 'util/date'
import { countOf } from 'util/text'

type Props = {
  quiz: QuizListing
}

/**
 * Displays the user's latest quiz on the QuizSummary, with its counts and
 * status and links to edit it or see its results.
 */
const LatestQuiz = ({
  quiz: { id, title, questionCount, resultsCount, createdAt, expiration },
}: Props) => {
  const timestamp = createTimestamp(
    calculateTimeDifference(moment(), moment(createdAt))
  )
  const isExpired = isDateInPast(expiration)
  return (
    <Stack gap={1} className='border rounded p-3'>
      <small className='text-muted'>Latest quiz</small>
      <div className='fw-semibold text-truncate' title={title}>
        {title}
      </div>
      <div className='text-muted'>
        {countOf(questionCount, 'question', 'questions')} ·{' '}
        {countOf(resultsCount, 'response', 'responses')} · Created{' '}
        {timestamp.toLowerCase()}
      </div>
      <div className={isExpired ? 'text-danger' : 'text-success'}>
        {isExpired ? 'Expired' : 'Open'}
      </div>
      <Stack direction='horizontal' gap={1} className='mt-1'>
        <Link to={`/quizzes/${id}/edit`} className='btn btn-info btn-sm'>
          Edit
        </Link>
        <Link to={`/quizzes/${id}/results`} className='btn btn-primary btn-sm'>
          Results
        </Link>
      </Stack>
    </Stack>
  )
}

export default LatestQuiz
