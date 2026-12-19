import React from 'react'

import { usePageParam, useUserQuizzes } from 'hooks'

import ListPage, { PAGE_SIZE } from './ListPage'
import QuizTable from './QuizTable'

/**
 * Page with a table of the quizzes the user created, a page at a time. The
 * page shown is kept in the URL.
 */
const UserQuizzes = () => {
  const [page, goToPage] = usePageParam()
  const { loading, data, error, removeItem } = useUserQuizzes(page, PAGE_SIZE)
  return (
    <ListPage
      data={data}
      error={error}
      page={page}
      onPageChange={goToPage}
      errorMessage="We couldn't load your quizzes right now.">
      <QuizTable
        loading={loading}
        page={data}
        onPageChange={goToPage}
        onQuizDeleted={removeItem}
      />
    </ListPage>
  )
}

export default UserQuizzes
