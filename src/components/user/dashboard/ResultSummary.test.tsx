import React from 'react'

import { render, screen } from 'util/test-utils'
import clone from 'clone'

import { quizResults } from 'mocks/state'
import { Page, ResultListing } from 'api/models'

import ResultSummary from './ResultSummary'

type Props = React.ComponentProps<typeof ResultSummary>

const makeResult = (overrides: Partial<ResultListing> = {}): ResultListing => ({
  ...clone(quizResults[0]),
  ...overrides,
})

const makePage = (
  overrides: Partial<Page<ResultListing>> = {}
): Page<ResultListing> => ({
  items: [makeResult()],
  total: 8,
  page: 1,
  limit: 1,
  ...overrides,
})

const renderSummary = (overrides: Partial<Props> = {}) => {
  const props: Props = { loading: false, page: makePage(), ...overrides }
  render(<ResultSummary {...props} />)
  return props
}

describe('ResultSummary', () => {
  it('renders a spinner while the first load is in progress', () => {
    renderSummary({ loading: true, page: undefined })
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('says how many quizzes the user took', () => {
    renderSummary()
    expect(screen.getByText(/you've taken 8 quizzes/i)).toBeInTheDocument()
  })

  it('says "quiz" when the user took one', () => {
    renderSummary({ page: makePage({ total: 1 }) })
    expect(screen.getByText(/you've taken 1 quiz\b/i)).toBeInTheDocument()
  })

  it('shows the latest result with its quiz, owner and score', () => {
    renderSummary({
      page: makePage({
        items: [
          makeResult({
            quizTitle: 'Newest',
            ownerUsername: 'teacher-1',
            score: 0.755,
          }),
        ],
      }),
    })
    expect(screen.getByText('Newest')).toBeInTheDocument()
    expect(screen.getByText(/teacher-1/)).toBeInTheDocument()
    expect(screen.getByText(/75\.50%/)).toBeInTheDocument()
  })

  it('links to the latest result in full', () => {
    const { quiz, user } = quizResults[0]
    renderSummary()
    expect(screen.getByRole('link', { name: 'Details' })).toHaveAttribute(
      'href',
      `/quizzes/${quiz}/results/${user}`
    )
  })

  it('says the score is not available when it is unpublished', () => {
    renderSummary({
      page: makePage({ items: [makeResult({ score: undefined })] }),
    })
    expect(screen.getByText(/not available/i)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Details' })).toBeNull()
  })

  it('links to all of the results', () => {
    renderSummary()
    expect(
      screen.getByRole('link', { name: /see all results/i })
    ).toHaveAttribute('href', '/results')
  })

  it('says so when the user has taken no quizzes', () => {
    renderSummary({ page: makePage({ items: [], total: 0 }) })
    expect(
      screen.getByText(/you haven't taken any quizzes/i)
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /see all results/i })).toBeNull()
  })
})
