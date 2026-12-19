import React from 'react'
import { Stack } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import moment from 'moment'

import { ResultListing } from 'api/models'
import { calculateTimeDifference, createTimestamp } from 'util/date'

type Props = {
  result: ResultListing
}

/**
 * Displays the user's latest result on the ResultSummary, with its score and a
 * link to the full result once the score is published.
 */
const LatestResult = ({
  result: { quiz, user, quizTitle, ownerUsername, score, createdAt },
}: Props) => {
  const timestamp = createTimestamp(
    calculateTimeDifference(moment(), moment(createdAt))
  )
  return (
    <Stack gap={1} className='border rounded p-3'>
      <small className='text-muted'>Latest result</small>
      <div className='fw-semibold text-truncate' title={quizTitle}>
        {quizTitle}
      </div>
      <div className='text-muted'>
        By {ownerUsername} · Submitted {timestamp.toLowerCase()}
      </div>
      {score !== undefined ? (
        <div>Score: {(score * 100.0).toFixed(2)}%</div>
      ) : (
        <div className='text-muted'>Score: Not available</div>
      )}
      {score !== undefined && (
        <Link
          to={`/quizzes/${quiz}/results/${user}`}
          className='btn btn-primary btn-sm align-self-start mt-1'>
          Details
        </Link>
      )}
    </Stack>
  )
}

export default LatestResult
