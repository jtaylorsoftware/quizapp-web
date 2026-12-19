import React from 'react'
import { Stack } from 'react-bootstrap'
import { Link } from 'react-router-dom'

import { Page, QuizListing } from 'api/models'

import Spinner from 'components/common/Spinner'
import QuizRow from './QuizRow'
import PagedTable, { Column } from './PagedTable'

const COLUMNS: Column[] = [
  { name: 'Title' },
  { name: 'Questions' },
  { name: 'Responses' },
  { name: 'Created' },
  { name: 'Status' },
  { name: 'Link' },
  { name: 'Actions', visuallyHidden: true },
]

type Props = {
  loading: boolean
  /** The page of quizzes to show, once loaded. */
  page?: Page<QuizListing>
  /** Called with the 1-based number of the page to show next. */
  onPageChange: (page: number) => void
  /** Called with a quiz's id after it was deleted. */
  onQuizDeleted?: (id: string) => void
}

/**
 * Displays a page of the Quizzes created by the user as a table, with buttons
 * to edit each quiz or see its results, and controls to move between pages.
 */
const QuizTable = ({ loading, page, onPageChange, onQuizDeleted }: Props) => {
  return (
    <Stack gap={3}>
      <div className='d-flex flex-wrap align-items-center justify-content-between gap-2'>
        <h3 className='mb-0'>Quizzes You Created</h3>
        <Link to='/quizzes/create' className='btn btn-success btn-sm'>
          Create A Quiz
        </Link>
      </div>
      {loading && (page == null || page.items.length === 0) ? (
        <Spinner />
      ) : page == null ? null : page.total === 0 ? (
        <h6 className='mb-0'>You haven't made any quizzes!</h6>
      ) : (
        <PagedTable
          label='Quizzes'
          pagesLabel='Quiz pages'
          columns={COLUMNS}
          page={page}
          onPageChange={onPageChange}>
          {page.items.map((quiz) => (
            <QuizRow key={quiz.id} quiz={quiz} onDeleted={onQuizDeleted} />
          ))}
        </PagedTable>
      )}
    </Stack>
  )
}

export default QuizTable
