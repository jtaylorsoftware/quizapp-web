import React from 'react'
import userEvent from '@testing-library/user-event'

import { render, screen, waitFor, within } from 'util/test-utils'
import clone from 'clone'

vi.mock('store/user/thunks')
import { deleteQuiz } from 'store/user/thunks'

import { QuizListing } from 'api/models'

import { quizzes } from 'mocks/state'
import QuizRow from './QuizRow'
import moment from 'moment'
import { calculateTimeDifference, createTimestamp } from 'util/date'

const makeQuiz = (overrides: Partial<QuizListing> = {}): QuizListing => ({
  ...clone(quizzes[0]),
  ...overrides,
})

const renderRow = (quiz: QuizListing, onDeleted?: (id: string) => void) =>
  render(
    <table>
      <tbody>
        <QuizRow quiz={quiz} onDeleted={onDeleted} />
      </tbody>
    </table>
  )

describe('QuizRow', () => {
  const deleteQuizMock = vi
    .mocked(deleteQuiz)
    .mockReturnValue(async (dispatch) => true)

  beforeEach(() => {
    deleteQuizMock.mockClear()
  })

  it('renders without crashing', () => {
    renderRow(makeQuiz())
  })

  it('renders the quiz title, question count and response count in cells', () => {
    const quiz = makeQuiz({ questionCount: 3, resultsCount: 5 })
    renderRow(quiz)
    expect(screen.getByRole('cell', { name: quiz.title })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '3' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '5' })).toBeInTheDocument()
  })

  it("renders a link to the quiz's answer form", () => {
    const quiz = makeQuiz()
    renderRow(quiz)
    expect(
      screen.getByRole('link', { name: `/quizzes/${quiz.id}/form` })
    ).toHaveAttribute('href', `/quizzes/${quiz.id}/form`)
  })

  it('renders the quiz created date timestamp', () => {
    renderRow(makeQuiz())
    expect(screen.getByRole('cell', { name: 'Today' })).toBeInTheDocument()
  })

  it('renders the timestamp correctly for old quizzes', () => {
    const quiz = makeQuiz({
      createdAt: moment().subtract(2, 'y').toISOString(),
    })
    renderRow(quiz)
    const timestamp = createTimestamp(
      calculateTimeDifference(moment(), moment(quiz.createdAt))
    )
    expect(screen.getByRole('cell', { name: timestamp })).toBeInTheDocument()
  })

  it('renders the expiration status for an expired quiz', () => {
    renderRow(makeQuiz({ expiration: moment().subtract(2, 'y').toISOString() }))
    expect(screen.getByRole('cell', { name: 'Expired' })).toBeInTheDocument()
  })

  it('renders the expiration status for an open quiz', () => {
    renderRow(makeQuiz({ expiration: moment().add(2, 'd').toISOString() }))
    expect(screen.getByRole('cell', { name: 'Open' })).toBeInTheDocument()
  })

  it('redirects to the quiz editor when the edit button is clicked', async () => {
    const quiz = makeQuiz()
    renderRow(quiz)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: 'Edit' }))

    expect(screen.getByTestId('router-location').textContent).toContain(
      `/quizzes/${quiz.id}/edit`
    )
  })

  it("redirects to the quiz's results list when the results button is clicked", async () => {
    const quiz = makeQuiz()
    renderRow(quiz)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: 'Results' }))

    expect(screen.getByTestId('router-location').textContent).toContain(
      `/quizzes/${quiz.id}/results`
    )
  })

  it('calls deleteQuiz when confirming modal delete button', async () => {
    renderRow(makeQuiz())
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    const { getByText } = within(screen.getByRole('dialog'))
    await user.click(getByText(/yes, delete/i))

    expect(deleteQuizMock).toHaveBeenCalled()
  })

  it('calls onDeleted with the quiz id after the quiz is deleted', async () => {
    const quiz = makeQuiz()
    const onDeleted = vi.fn()
    renderRow(quiz, onDeleted)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    const { getByText } = within(screen.getByRole('dialog'))
    await user.click(getByText(/yes, delete/i))

    await waitFor(() => expect(onDeleted).toHaveBeenCalledWith(quiz.id))
  })

  it('does not call onDeleted when deleting the quiz fails', async () => {
    deleteQuizMock.mockReturnValueOnce(async () => false)
    const onDeleted = vi.fn()
    renderRow(makeQuiz(), onDeleted)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    const { getByText } = within(screen.getByRole('dialog'))
    await user.click(getByText(/yes, delete/i))

    await waitFor(() => expect(deleteQuizMock).toHaveBeenCalled())
    expect(onDeleted).not.toHaveBeenCalled()
  })
})
