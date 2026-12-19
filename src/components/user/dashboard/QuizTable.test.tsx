import React from 'react'
import userEvent from '@testing-library/user-event'

import { render, screen } from 'util/test-utils'
import clone from 'clone'

import { quizzes } from 'mocks/state'

import QuizTable from './QuizTable'
import { Page, QuizListing } from 'api/models'

type Props = React.ComponentProps<typeof QuizTable>

const makeQuiz = (overrides: Partial<QuizListing> = {}): QuizListing => ({
  ...clone(quizzes[0]),
  ...overrides,
})

const makePage = (
  overrides: Partial<Page<QuizListing>> = {}
): Page<QuizListing> => {
  const items = overrides.items ?? [makeQuiz()]
  return { items, total: items.length, page: 1, limit: 10, ...overrides }
}

const renderTable = (overrides: Partial<Props> = {}) => {
  const props: Props = {
    loading: false,
    page: makePage(),
    onPageChange: vi.fn(),
    ...overrides,
  }
  render(<QuizTable {...props} />)
  return props
}

describe('QuizTable', () => {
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

  it('keeps showing a page with quizzes while the next page loads', () => {
    renderTable({ loading: true, page: makePage({ total: 25 }) })
    expect(screen.queryByRole('status')).toBeNull()
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('shows an empty page past the last one without a spinner once loaded', () => {
    renderTable({ page: makePage({ items: [], page: 2, total: 10 }) })
    expect(screen.queryByRole('status')).toBeNull()
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.queryByText(/you haven't made any quizzes/i)).toBeNull()
  })

  it('redirects when clicking the create quiz button', async () => {
    renderTable()
    const user = userEvent.setup()
    await user.click(screen.getByText(/create a quiz/i))
    expect(screen.getByTestId('router-location').textContent).toContain(
      '/quizzes/create'
    )
  })

  it('should display a message if no quizzes are made', () => {
    renderTable({ page: makePage({ items: [] }) })
    expect(screen.queryByText(/you haven't made any quizzes/i)).not.toBeNull()
    expect(screen.queryByRole('table')).toBeNull()
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('renders a table row for each quiz on the page', () => {
    const items = [
      makeQuiz({ id: 'a', title: 'First quiz' }),
      makeQuiz({ id: 'b', title: 'Second quiz' }),
    ]
    renderTable({ page: makePage({ items }) })
    for (const name of [
      'Title',
      'Questions',
      'Responses',
      'Created',
      'Status',
      'Link',
    ]) {
      expect(screen.getByRole('columnheader', { name })).toBeInTheDocument()
    }
    expect(screen.getByRole('cell', { name: 'First quiz' })).toBeInTheDocument()
    expect(
      screen.getByRole('cell', { name: 'Second quiz' })
    ).toBeInTheDocument()
  })

  it('shows which quizzes of the total are on the page', () => {
    const items = Array.from({ length: 10 }, (_, i) =>
      makeQuiz({ id: `quiz-${i}` })
    )
    renderTable({ page: makePage({ items, page: 2, limit: 10, total: 25 }) })
    expect(screen.getByText('Showing 11–20 of 25')).toBeInTheDocument()
  })

  it('pages through the quizzes when there is more than one page', async () => {
    const { onPageChange } = renderTable({
      page: makePage({ page: 1, limit: 10, total: 25 }),
    })
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: '3' }))
    expect(onPageChange).toHaveBeenCalledWith(3)
  })

  it('does not say there are no quizzes when no page has loaded', () => {
    renderTable({ page: undefined })
    expect(screen.queryByText(/you haven't made any quizzes/i)).toBeNull()
    expect(screen.queryByRole('table')).toBeNull()
  })
})
