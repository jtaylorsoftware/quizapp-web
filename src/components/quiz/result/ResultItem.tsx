import React from 'react'
import { Button, Stack } from 'react-bootstrap'

import { useNavigate } from 'react-router-dom'
import { ResultListing } from 'api/models'

type Props = {
  result: ResultListing
}

/**
 * Displays a list of results for a quiz. This assumes the user is the quiz owner.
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
      <Stack direction='horizontal' className='mb-1'>
        <h5 className='mb-1 align-self-start'>Results for {username}:</h5>
        <Button
          variant='primary'
          size='sm'
          className='ms-auto'
          onClick={() => goToResult()}>
          Details
        </Button>
      </Stack>
      <p className='mb-1'>Score: {(score! * 100.0).toFixed(2)}%</p>
    </>
  )
}

export default ResultItem
