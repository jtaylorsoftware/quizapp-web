import React from 'react'
import { ListGroup } from 'react-bootstrap'

import ResultItem from './ResultItem'
import Spinner from 'components/common/Spinner'
import { ResultListing } from 'api/models'

type Props = {
  loading: boolean
  results: ResultListing[]
}

/**
 *
 * @param {object} props Component props
 * @param {[object]} props.results list of results to show
 * @param {boolean} props.loading true if results is still loading
 */
const ResultList = ({ loading, results }: Props) => {
  return (
    <>
      <h3 className='mb-2'>Your Quiz Results:</h3>
      {loading ? (
        <Spinner />
      ) : (
        <>
          {results.length === 0 ? (
            <h6 className='mb-1'>You haven't taken any quizzes!</h6>
          ) : (
            <ListGroup>
              {results.map((result, index) => {
                return (
                  <ListGroup.Item key={index}>
                    <ResultItem result={result} />
                  </ListGroup.Item>
                )
              })}
            </ListGroup>
          )}
        </>
      )}
    </>
  )
}

export default ResultList
