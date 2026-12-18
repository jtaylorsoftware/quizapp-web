import React from 'react'
import { Button } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import moment from 'moment'

import { ResultListing } from 'api/models'
import { calculateTimeDifference, createTimestamp } from 'util/date'

type Props = {
  result: ResultListing
}

/**
 * Displays a ResultListing as a row of the ResultTable, with a button to
 * navigate to the full Result.
 */
const ResultRow = ({
  result: {
    quiz: quizId,
    user: userId,
    quizTitle: title,
    score,
    ownerUsername: createdBy,
    createdAt,
  },
}: Props) => {
  const navigate = useNavigate()
  const timestamp = createTimestamp(
    calculateTimeDifference(moment(), moment(createdAt))
  )
  return (
    <tr>
      <td className='fw-semibold'>
        <div className='dashboard__truncated text-truncate' title={title}>
          {title}
        </div>
      </td>
      <td>
        <div className='dashboard__truncated text-truncate' title={createdBy}>
          {createdBy}
        </div>
      </td>
      {score !== undefined ? (
        <td>{(score * 100.0).toFixed(2)}%</td>
      ) : (
        <td className='text-muted'>Not available</td>
      )}
      <td className='text-muted'>{timestamp}</td>
      <td className='text-end'>
        <Button
          variant='primary'
          size='sm'
          disabled={score === undefined}
          onClick={() => navigate(`/quizzes/${quizId}/results/${userId}`)}>
          Details
        </Button>
      </td>
    </tr>
  )
}

export default ResultRow
