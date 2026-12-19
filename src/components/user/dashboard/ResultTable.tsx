import React from 'react'
import { Stack } from 'react-bootstrap'

import { Page, ResultListing } from 'api/models'

import Spinner from 'components/common/Spinner'
import ResultRow from './ResultRow'
import PagedTable, { Column } from './PagedTable'

const COLUMNS: Column[] = [
  { name: 'Quiz' },
  { name: 'Created By' },
  { name: 'Score' },
  { name: 'Submitted' },
  { name: 'Actions', visuallyHidden: true },
]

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
      {loading && (page == null || page.items.length === 0) ? (
        <Spinner />
      ) : page == null ? null : page.total === 0 ? (
        <h6 className='mb-0'>You haven't taken any quizzes!</h6>
      ) : (
        <PagedTable
          label='Quiz results'
          pagesLabel='Result pages'
          columns={COLUMNS}
          page={page}
          onPageChange={onPageChange}>
          {page.items.map((result) => (
            <ResultRow key={result.id} result={result} />
          ))}
        </PagedTable>
      )}
    </Stack>
  )
}

export default ResultTable
