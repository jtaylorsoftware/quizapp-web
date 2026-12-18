import React from 'react'
import userEvent from '@testing-library/user-event'

import { render, screen } from 'util/test-utils'
import clone from 'clone'

import { ResultListing } from 'api/models'
import { quizResults } from 'mocks/state'

import ResultRow from './ResultRow'

const makeResult = (overrides: Partial<ResultListing> = {}): ResultListing => ({
  ...clone(quizResults[0]),
  ...overrides,
})

const renderRow = (result: ResultListing) =>
  render(
    <table>
      <tbody>
        <ResultRow result={result} />
      </tbody>
    </table>
  )

describe('ResultRow', () => {
  it('renders without crashing', () => {
    renderRow(makeResult())
  })

  it('renders the quiz title and creator in cells', () => {
    const result = makeResult()
    renderRow(result)
    expect(
      screen.getByRole('cell', { name: result.quizTitle })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('cell', { name: result.ownerUsername })
    ).toBeInTheDocument()
  })

  it('renders the quiz score as a percentage', () => {
    renderRow(makeResult({ score: 0.5 }))
    expect(screen.getByRole('cell', { name: '50.00%' })).toBeInTheDocument()
  })

  it('renders that results are not available when score is undefined', () => {
    renderRow(makeResult({ score: undefined }))
    expect(
      screen.getByRole('cell', { name: 'Not available' })
    ).toBeInTheDocument()
  })

  it('renders when the result was submitted', () => {
    renderRow(makeResult())
    expect(screen.getByRole('cell', { name: 'Today' })).toBeInTheDocument()
  })

  it('redirects to the results page when clicking details button', async () => {
    const result = makeResult()
    renderRow(result)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: /details/i }))
    expect(screen.getByTestId('router-location').textContent).toContain(
      `/quizzes/${result.quiz}/results/${result.user}`
    )
  })

  it('renders the details button as disabled when score is undefined', () => {
    renderRow(makeResult({ score: undefined }))
    expect(screen.getByRole('button', { name: /details/i })).toBeDisabled()
  })
})
