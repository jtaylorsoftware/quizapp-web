import React from 'react'
import userEvent from '@testing-library/user-event'

import { render, screen } from 'util/test-utils'

import { Page } from 'api/models'

import PagedTable from './PagedTable'

type Props = React.ComponentProps<typeof PagedTable>

const makeItems = (count: number) =>
  Array.from({ length: count }, (_, i) => `Item ${i + 1}`)

const makePage = (overrides: Partial<Page<string>> = {}): Page<string> => {
  const items = overrides.items ?? makeItems(3)
  return { items, total: items.length, page: 1, limit: 10, ...overrides }
}

const renderTable = (overrides: Partial<Props> = {}) => {
  const page = overrides.page ?? makePage()
  const props: Props = {
    label: 'Things',
    pagesLabel: 'Thing pages',
    columns: [{ name: 'Name' }, { name: 'Actions', visuallyHidden: true }],
    page,
    onPageChange: vi.fn(),
    children: (page.items as string[]).map((item) => (
      <tr key={item}>
        <td>{item}</td>
        <td />
      </tr>
    )),
    ...overrides,
  }
  render(<PagedTable {...props} />)
  return props
}

describe('PagedTable', () => {
  it('renders the column headers and a row for each item', () => {
    renderTable()
    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeVisible()
    expect(
      screen.getByRole('columnheader', { name: 'Actions' })
    ).toBeInTheDocument()
    for (const item of makeItems(3)) {
      expect(screen.getByRole('cell', { name: item })).toBeInTheDocument()
    }
  })

  it('puts the table in a labelled region that can be scrolled with the keyboard', () => {
    renderTable()
    expect(screen.getByRole('region', { name: 'Things' })).toHaveAttribute(
      'tabindex',
      '0'
    )
  })

  it('keeps room for a full page by padding a short page with hidden rows', () => {
    renderTable({ page: makePage({ items: makeItems(3), limit: 10 }) })
    // The header row and the 3 items; the padding is hidden.
    expect(screen.getAllByRole('row')).toHaveLength(1 + 3)
    expect(screen.getAllByRole('row', { hidden: true })).toHaveLength(1 + 10)
  })

  it('keeps room for a full page of any size', () => {
    renderTable({ page: makePage({ items: makeItems(3), limit: 25 }) })
    expect(screen.getAllByRole('row', { hidden: true })).toHaveLength(1 + 25)
  })

  it('adds no padding to a full page', () => {
    renderTable({ page: makePage({ items: makeItems(10), limit: 10 }) })
    expect(screen.getAllByRole('row', { hidden: true })).toHaveLength(1 + 10)
  })

  it('shows the footer with the page controls', async () => {
    const { onPageChange } = renderTable({
      page: makePage({ items: makeItems(10), limit: 10, total: 25 }),
    })
    expect(screen.getByText('Showing 1–10 of 25')).toBeInTheDocument()
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: '2' }))
    expect(onPageChange).toHaveBeenCalledWith(2)
  })

  it('shows no range for a page past the last one', () => {
    renderTable({ page: makePage({ items: [], page: 2, total: 10 }) })
    expect(screen.queryByText(/showing/i)).toBeNull()
    expect(screen.getByRole('navigation')).toBeInTheDocument()
  })
})
