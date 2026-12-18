import React from 'react'
import { Button, Stack } from 'react-bootstrap'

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
 * Displays a Quiz as a row of the QuizTable, with buttons to edit it, see its
 * results or delete it.
 */
const QuizRow = ({
  quiz: { id, title, expiration, createdAt, questionCount, resultsCount },
  onDeleted,
}: Props) => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const timestamp = createTimestamp(
    calculateTimeDifference(moment(), moment(createdAt))
  )
  const isExpired = isDateInPast(expiration)
  const linkToQuiz = `/quizzes/${id}/form`

  return (
    <tr>
      <td className='fw-semibold'>
        <div className='dashboard__truncated text-truncate' title={title}>
          {title}
        </div>
      </td>
      <td>{questionCount}</td>
      <td>{resultsCount}</td>
      <td className='text-muted'>{timestamp}</td>
      <td className={isExpired ? 'text-danger' : 'text-success'}>
        {isExpired ? 'Expired' : 'Open'}
      </td>
      <td>
        <div className='dashboard__truncated text-truncate'>
          <Link target='_blank' to={linkToQuiz}>
            {linkToQuiz}
          </Link>
        </div>
      </td>
      <td>
        <Stack direction='horizontal' gap={1} className='justify-content-end'>
          <Button
            variant='info'
            size='sm'
            onClick={() => navigate(`/quizzes/${id}/edit`)}>
            Edit
          </Button>
          <Button
            variant='primary'
            size='sm'
            onClick={() => navigate(`/quizzes/${id}/results`)}>
            Results
          </Button>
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
        </Stack>
      </td>
    </tr>
  )
}

export default QuizRow
