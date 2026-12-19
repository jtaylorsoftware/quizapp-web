import React from 'react'
import { Stack } from 'react-bootstrap'
import { Link } from 'react-router-dom'

import { Page, QuizListing } from 'api/models'
import { countOf } from 'util/text'

import Spinner from 'components/common/Spinner'
import LatestQuiz from './LatestQuiz'

type Props = {
  loading: boolean
  /** A page holding the user's latest quiz, whose total is how many they made. */
  page?: Page<QuizListing>
}

/**
 * Summarizes the quizzes the user created for the Dashboard: how many there
 * are and the latest one, with links to it and to the full list.
 */
const QuizSummary = ({ loading, page }: Props) => {
  const latest = page?.items[0]
  return (
    <Stack gap={3}>
      <div className='d-flex flex-wrap align-items-center justify-content-between gap-2'>
        <h3 className='mb-0'>Your Quizzes</h3>
        <Link to='/quizzes/create' className='btn btn-success btn-sm'>
          Create A Quiz
        </Link>
      </div>
      {page == null ? (
        loading && <Spinner />
      ) : latest == null ? (
        <h6 className='mb-0'>You haven't made any quizzes!</h6>
      ) : (
        <>
          <p className='mb-0'>
            You've created {countOf(page.total, 'quiz', 'quizzes')}.
          </p>
          <LatestQuiz quiz={latest} />
          <Link to='/quizzes' className='align-self-start'>
            See all quizzes
          </Link>
        </>
      )}
    </Stack>
  )
}

export default QuizSummary
