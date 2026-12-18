import React from 'react'
import { Stack, Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'

import { Page, QuizListing } from 'api/models'

import Spinner from 'components/common/Spinner'
import QuizRow from './QuizRow'
import TableFooter from './TableFooter'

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
      {loading && page == null ? (
        <Spinner />
      ) : page == null || page.total === 0 ? (
        <h6 className='mb-0'>You haven't made any quizzes!</h6>
      ) : (
        <>
          <Table hover responsive className='dashboard__table mb-0'>
            <thead>
              <tr>
                <th>Title</th>
                <th>Questions</th>
                <th>Responses</th>
                <th>Created</th>
                <th>Status</th>
                <th>Link</th>
                <th>
                  <span className='visually-hidden'>Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {page.items.map((quiz) => (
                <QuizRow key={quiz.id} quiz={quiz} onDeleted={onQuizDeleted} />
              ))}
            </tbody>
          </Table>
          <TableFooter
            page={page}
            onPageChange={onPageChange}
            label='Quiz pages'
          />
        </>
      )}
    </Stack>
  )
}

export default QuizTable
