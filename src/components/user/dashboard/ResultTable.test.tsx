import React from 'react'
import userEvent from '@testing-library/user-event'

import { render, screen } from 'util/test-utils'
import clone from 'clone'

import { quizResults } from 'mocks/state'
import { Page, ResultListing } from 'api/models'

import ResultTable from './ResultTable'

type Props = React.ComponentProps<typeof ResultTable>

const makeResult = (overrides: Partial<ResultListing> = {}): ResultListing => ({
  ...clone(quizResults[0]),
  ...overrides,
})

const makePage = (
  overrides: Partial<Page<ResultListing>> = {}
): Page<ResultListing> => {
  const items = overrides.items ?? [makeResult()]
  return { items, total: items.length, page: 1, limit: 10, ...overrides }
}

const renderTable = (overrides: Partial<Props> = {}) => {
  const props: Props = {
    loading: false,
    page: makePage(),
    onPageChange: vi.fn(),
    ...overrides,
  }
  render(<ResultTable {...props} />)
  return props
}

describe('ResultTable', () => {
  it('renders without crashing', () => {
    renderTable()
  })

  it('renders a spinner if state is loading', () => {
    renderTable({ loading: true, page: undefined })
    expect(screen.queryByRole('status')).not.toBeNull()
  })

  it('renders a spinner while the next page loads over an empty page', () => {
    renderTable({
      loading: true,
      page: makePage({ items: [], page: 2, total: 10 }),
    })
    expect(screen.queryByRole('status')).not.toBeNull()
    expect(screen.queryByRole('table')).toBeNull()
  })

  it('keeps showing a page with results while the next page loads', () => {
    renderTable({ loading: true, page: makePage({ total: 25 }) })
    expect(screen.queryByRole('status')).toBeNull()
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('shows an empty page past the last one without a spinner once loaded', () => {
    renderTable({ page: makePage({ items: [], page: 2, total: 10 }) })
    expect(screen.queryByRole('status')).toBeNull()
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.queryByText(/you haven't taken any quizzes/i)).toBeNull()
  })

  it('should display a message if no results are made', () => {
    renderTable({ page: makePage({ items: [] }) })
    expect(screen.queryByText(/you haven't taken any quizzes/i)).not.toBeNull()
    expect(screen.queryByRole('table')).toBeNull()
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('renders a table row for each result on the page', () => {
    const items = [
      makeResult({ id: 'a', quizTitle: 'First quiz' }),
      makeResult({ id: 'b', quizTitle: 'Second quiz' }),
    ]
    renderTable({ page: makePage({ items }) })
    for (const name of ['Quiz', 'Created By', 'Score', 'Submitted']) {
      expect(screen.getByRole('columnheader', { name })).toBeInTheDocument()
    }
    expect(screen.getByRole('cell', { name: 'First quiz' })).toBeInTheDocument()
    expect(
      screen.getByRole('cell', { name: 'Second quiz' })
    ).toBeInTheDocument()
  })

  it('shows which results of the total are on the page', () => {
    const items = Array.from({ length: 5 }, (_, i) =>
      makeResult({ id: `result-${i}` })
    )
    renderTable({ page: makePage({ items, page: 3, limit: 10, total: 25 }) })
    expect(screen.getByText('Showing 21–25 of 25')).toBeInTheDocument()
  })

  it('pages through the results when there is more than one page', async () => {
    const { onPageChange } = renderTable({
      page: makePage({ page: 2, limit: 10, total: 25 }),
    })
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: /next/i }))
    expect(onPageChange).toHaveBeenCalledWith(3)
  })

  it('does not say there are no results when no page has loaded', () => {
    renderTable({ page: undefined })
    expect(screen.queryByText(/you haven't taken any quizzes/i)).toBeNull()
    expect(screen.queryByRole('table')).toBeNull()
  })
})
