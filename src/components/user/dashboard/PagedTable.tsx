import React from 'react'
import { Table } from 'react-bootstrap'

import { Page } from 'api/models'

import TableFooter from './TableFooter'

/** A column header of a PagedTable. */
export type Column = {
  name: string
  /** Hides the header from view while keeping it for screen readers. */
  visuallyHidden?: boolean
}

type Props = {
  /** Accessible name for the scrollable table region, such as 'Quizzes'. */
  label: string
  /** Accessible name for the page navigation, such as 'Quiz pages'. */
  pagesLabel: string
  columns: Column[]
  page: Page<unknown>
  onPageChange: (page: number) => void
  /** One `<tr>` per item on the page. */
  children: React.ReactNode
}

/**
 * Displays one page of a list as a table, followed by the footer with the page
 * controls. The table always takes the height of a full page of `page.limit`
 * rows, so the controls stay in place when moving to a shorter page.
 */
const PagedTable = ({
  label,
  pagesLabel,
  columns,
  page,
  onPageChange,
  children,
}: Props) => {
  // Rows have a fixed height, so empty rows up to the page size give every
  // page the same height whatever the page size is.
  const paddingCount = Math.max(0, page.limit - page.items.length)
  return (
    <>
      <div
        className='table-responsive'
        role='region'
        aria-label={label}
        tabIndex={0}>
        <Table hover className='dashboard__table mb-0'>
          <thead>
            <tr>
              {columns.map(({ name, visuallyHidden }) => (
                <th key={name}>
                  {visuallyHidden ? (
                    <span className='visually-hidden'>{name}</span>
                  ) : (
                    name
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {children}
            {Array.from({ length: paddingCount }, (_, i) => (
              <tr
                key={`padding-${i}`}
                className='dashboard__padding-row'
                aria-hidden='true'>
                <td colSpan={columns.length} />
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
      <TableFooter page={page} onPageChange={onPageChange} label={pagesLabel} />
    </>
  )
}

export default PagedTable
