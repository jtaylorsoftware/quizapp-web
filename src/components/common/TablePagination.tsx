import React from 'react'
import { Pagination } from 'react-bootstrap'

/** How many page buttons to show on each side of the current page. */
const SIBLING_COUNT = 1

type Props = {
  /** 1-based number of the current page. */
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  /** Accessible name for the navigation, such as 'Quiz pages'. */
  label: string
}

/**
 * Returns the page numbers to show, with `null` standing for a run of
 * skipped pages. Always includes the first and last pages and the pages
 * next to the current one.
 */
const pageRange = (page: number, pageCount: number): (number | null)[] => {
  const start = Math.max(2, page - SIBLING_COUNT)
  const end = Math.min(pageCount - 1, page + SIBLING_COUNT)
  const range: (number | null)[] = [1]
  if (start > 2) {
    range.push(null)
  }
  for (let i = start; i <= end; i++) {
    range.push(i)
  }
  if (end < pageCount - 1) {
    range.push(null)
  }
  if (pageCount > 1) {
    range.push(pageCount)
  }
  return range
}

/**
 * Controls for moving between the pages of a table. Previous and next stay in
 * place but are disabled when there is no page to move to, so the controls
 * don't shift while paging.
 */
const TablePagination = ({ page, pageCount, onPageChange, label }: Props) => {
  const hasPrev = page > 1
  const hasNext = page < pageCount
  return (
    <nav aria-label={label}>
      <Pagination className='mb-0 flex-wrap'>
        <Pagination.Prev
          disabled={!hasPrev}
          onClick={hasPrev ? () => onPageChange(page - 1) : undefined}
        />
        {pageRange(page, pageCount).map((item, index) =>
          item == null ? (
            <Pagination.Ellipsis key={`ellipsis-${index}`} disabled />
          ) : (
            <Pagination.Item
              key={item}
              active={item === page}
              activeLabel=''
              aria-current={item === page ? 'page' : undefined}
              onClick={() => onPageChange(item)}>
              {item}
            </Pagination.Item>
          )
        )}
        <Pagination.Next
          disabled={!hasNext}
          onClick={hasNext ? () => onPageChange(page + 1) : undefined}
        />
      </Pagination>
    </nav>
  )
}

export default TablePagination
