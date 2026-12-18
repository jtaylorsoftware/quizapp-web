import React from 'react'
import { Stack, Table } from 'react-bootstrap'

import { Page, ResultListing } from 'api/models'

import Spinner from 'components/common/Spinner'
import ResultRow from './ResultRow'
import TableFooter from './TableFooter'

type Props = {
  loading: boolean
  /** The page of results to show, once loaded. */
  page?: Page<ResultListing>
  /** Called with the 1-based number of the page to show next. */
  onPageChange: (page: number) => void
}

/**
 * Displays a page of the user's quiz results as a table, with buttons to see
 * each full result, and controls to move between pages.
 */
const ResultTable = ({ loading, page, onPageChange }: Props) => {
  return (
    <Stack gap={3}>
      <h3 className='mb-0'>Your Quiz Results</h3>
      {loading && page == null ? (
        <Spinner />
      ) : page == null || page.total === 0 ? (
        <h6 className='mb-0'>You haven't taken any quizzes!</h6>
      ) : (
        <>
          <Table hover responsive className='dashboard__table mb-0'>
            <thead>
              <tr>
                <th>Quiz</th>
                <th>Created By</th>
                <th>Score</th>
                <th>Submitted</th>
                <th>
                  <span className='visually-hidden'>Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {page.items.map((result) => (
                <ResultRow key={result.id} result={result} />
              ))}
            </tbody>
          </Table>
          <TableFooter
            page={page}
            onPageChange={onPageChange}
            label='Result pages'
          />
        </>
      )}
    </Stack>
  )
}

export default ResultTable
