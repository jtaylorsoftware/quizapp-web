import React from 'react'

import { Page } from 'api/models'
import TablePagination from 'components/common/TablePagination'

type Props = {
  page: Page<unknown>
  onPageChange: (page: number) => void
  /** Accessible name for the page navigation, such as 'Quiz pages'. */
  label: string
}

/**
 * Returns how many pages a list of `total` items takes, at least 1.
 */
export const countPages = ({ total, limit }: Page<unknown>): number =>
  Math.max(1, Math.ceil(total / limit))

/**
 * Shows which items of the total a dashboard table holds, and the controls to
 * move to its other pages.
 */
const TableFooter = ({ page, onPageChange, label }: Props) => {
  const first = (page.page - 1) * page.limit + 1
  const last = first + page.items.length - 1
  // A page past the last one has no items until the dashboard moves back to
  // the last page, and a range like 11–10 would make no sense. The element
  // stays so the page controls keep their place.
  const range =
    page.items.length > 0 ? `Showing ${first}–${last} of ${page.total}` : null
  return (
    <div className='d-flex flex-wrap align-items-center justify-content-between gap-2'>
      <small className='text-muted'>{range}</small>
      <TablePagination
        page={page.page}
        pageCount={countPages(page)}
        onPageChange={onPageChange}
        label={label}
      />
    </div>
  )
}

export default TableFooter
