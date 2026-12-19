import React from 'react'

import { render, screen } from 'util/test-utils'
import clone from 'clone'
import moment from 'moment'

import { quizzes } from 'mocks/state'
import { Page, QuizListing } from 'api/models'

import QuizSummary from './QuizSummary'

type Props = React.ComponentProps<typeof QuizSummary>

const makeQuiz = (overrides: Partial<QuizListing> = {}): QuizListing => ({
  ...clone(quizzes[0]),
  ...overrides,
})

const makePage = (
  overrides: Partial<Page<QuizListing>> = {}
): Page<QuizListing> => ({
  items: [makeQuiz()],
  total: 12,
  page: 1,
  limit: 1,
  ...overrides,
})

const renderSummary = (overrides: Partial<Props> = {}) => {
  const props: Props = { loading: false, page: makePage(), ...overrides }
  render(<QuizSummary {...props} />)
  return props
}

describe('QuizSummary', () => {
  it('renders a spinner while the first load is in progress', () => {
    renderSummary({ loading: true, page: undefined })
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('says how many quizzes the user created', () => {
    renderSummary()
    expect(screen.getByText(/you've created 12 quizzes/i)).toBeInTheDocument()
  })

  it('says "quiz" when the user created one', () => {
    renderSummary({ page: makePage({ total: 1 }) })
    expect(screen.getByText(/you've created 1 quiz\b/i)).toBeInTheDocument()
  })

  it('shows the latest quiz with its counts and status', () => {
    renderSummary({
      page: makePage({
        items: [makeQuiz({ title: 'Newest', questionCount: 3 })],
      }),
    })
    expect(screen.getByText('Newest')).toBeInTheDocument()
    expect(screen.getByText(/3 questions/i)).toBeInTheDocument()
    expect(screen.getByText(/1 response\b/i)).toBeInTheDocument()
    expect(screen.getByText('Open')).toBeInTheDocument()
  })

  it('marks the latest quiz expired once its expiration passes', () => {
    const expiration = moment().subtract(1, 'd').toISOString()
    renderSummary({ page: makePage({ items: [makeQuiz({ expiration })] }) })
    expect(screen.getByText('Expired')).toBeInTheDocument()
  })

  it("links to the latest quiz's editor and results", () => {
    const { id } = quizzes[0]
    renderSummary()
    expect(screen.getByRole('link', { name: 'Edit' })).toHaveAttribute(
      'href',
      `/quizzes/${id}/edit`
    )
    expect(screen.getByRole('link', { name: 'Results' })).toHaveAttribute(
      'href',
      `/quizzes/${id}/results`
    )
  })

  it('links to all of the quizzes and to creating one', () => {
    renderSummary()
    expect(
      screen.getByRole('link', { name: /see all quizzes/i })
    ).toHaveAttribute('href', '/quizzes')
    expect(
      screen.getByRole('link', { name: /create a quiz/i })
    ).toHaveAttribute('href', '/quizzes/create')
  })

  it('says so when the user has made no quizzes', () => {
    renderSummary({ page: makePage({ items: [], total: 0 }) })
    expect(
      screen.getByText(/you haven't made any quizzes/i)
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /see all quizzes/i })).toBeNull()
    expect(
      screen.getByRole('link', { name: /create a quiz/i })
    ).toBeInTheDocument()
  })
})
