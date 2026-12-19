import React from 'react'
import { Stack } from 'react-bootstrap'
import { Link } from 'react-router-dom'

import { Page, ResultListing } from 'api/models'
import { countOf } from 'util/text'

import Spinner from 'components/common/Spinner'
import LatestResult from './LatestResult'

type Props = {
  loading: boolean
  /** A page holding the user's latest result, whose total is how many they have. */
  page?: Page<ResultListing>
}

/**
 * Summarizes the user's quiz results for the Dashboard: how many quizzes they
 * took and their latest result, with links to it and to the full list.
 */
const ResultSummary = ({ loading, page }: Props) => {
  const latest = page?.items[0]
  return (
    <Stack gap={3}>
      <h3 className='mb-0'>Your Quiz Results</h3>
      {page == null ? (
        loading && <Spinner />
      ) : latest == null ? (
        <h6 className='mb-0'>You haven't taken any quizzes!</h6>
      ) : (
        <>
          <p className='mb-0'>
            You've taken {countOf(page.total, 'quiz', 'quizzes')}.
          </p>
          <LatestResult result={latest} />
          <Link to='/results' className='align-self-start'>
            See all results
          </Link>
        </>
      )}
    </Stack>
  )
}

export default ResultSummary
