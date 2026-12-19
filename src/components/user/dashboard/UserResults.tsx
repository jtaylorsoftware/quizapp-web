import React from 'react'

import { usePageParam, useUserResults } from 'hooks'

import ListPage, { PAGE_SIZE } from './ListPage'
import ResultTable from './ResultTable'

/**
 * Page with a table of the user's quiz results, a page at a time. The page
 * shown is kept in the URL.
 */
const UserResults = () => {
  const [page, goToPage] = usePageParam()
  const { loading, data, error } = useUserResults(page, PAGE_SIZE)
  return (
    <ListPage
      data={data}
      error={error}
      page={page}
      onPageChange={goToPage}
      errorMessage="We couldn't load your quiz results right now.">
      <ResultTable loading={loading} page={data} onPageChange={goToPage} />
    </ListPage>
  )
}

export default UserResults
