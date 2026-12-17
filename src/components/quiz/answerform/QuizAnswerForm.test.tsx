import React from 'react'
import userEvent from '@testing-library/user-event'

import { render, screen, waitFor } from 'util/test-utils'

import moment from 'moment'

vi.mock('hooks/useQuiz')
import { useQuiz } from 'hooks/useQuiz'

vi.mock('hooks/useResult')
import { useSingleResult } from 'hooks/useResult'

vi.mock('api')
import API from 'api'

import { user, quiz, result } from 'mocks/state'

import QuizAnswerForm from './QuizAnswerForm'
import { Failure, Success } from 'api/api-result'

describe('QuizAnswerForm', () => {
  const mockUseQuiz = vi.mocked(useQuiz)
  const mockUseSingleResult = vi.mocked(useSingleResult)
  const mockQuiz = quiz
  const mockResult = result
  const mockError404 = { status: 404, errors: [] }
  const mockError400 = { status: 400, errors: [] }
  const mockError403 = { status: 403, errors: [] }

  const initialLocation = '/quizzes/1234-5678'
  const renderForm = () => render(<QuizAnswerForm />, { user }, initialLocation)

  beforeEach(() => {
    mockUseQuiz.mockReset()
    mockUseSingleResult.mockReset()
  })

  it('renders without crashing', () => {
    mockUseQuiz.mockReturnValueOnce([mockQuiz, null, false])
    mockUseSingleResult.mockReturnValueOnce([null, null, false])
    renderForm()
  })

  it('renders a spinner if the quiz is loading', () => {
    mockUseQuiz.mockReturnValueOnce([null, null, true])
    mockUseSingleResult.mockReturnValueOnce([null, mockError404, false])
    renderForm()
    expect(screen.queryByRole('status')).not.toBeNull()
  })

  it('renders a spinner if the result is loading', () => {
    mockUseQuiz.mockReturnValueOnce([mockQuiz, null, false])
    mockUseSingleResult.mockReturnValueOnce([null, null, true])
    renderForm()
    expect(screen.queryByRole('status')).not.toBeNull()
  })

  it('displays the title and creator of the quiz', () => {
    mockUseQuiz.mockReturnValueOnce([mockQuiz, null, false])
    mockUseSingleResult.mockReturnValueOnce([null, null, false])
    renderForm()
    expect(screen.getByText(RegExp(`${mockQuiz.user}`))).not.toBeNull()
    expect(screen.queryByText(mockQuiz.title)).not.toBeNull()
  })

  it('renders QuizExpiredError if the API says the quiz expired on submit', async () => {
    mockUseQuiz.mockReturnValue([mockQuiz, null, false])
    mockUseSingleResult.mockReturnValue([null, null, false])
    vi.mocked(API.Results.uploadResponses).mockResolvedValueOnce(
      new Failure(410, [{ field: null, message: 'Quiz has expired' }])
    )
    renderForm()
    const user = userEvent.setup()

    await answerQuestion(user)
    await user.click(screen.getByText('Submit'))

    expect(await screen.findByText(/quiz has expired/i)).not.toBeNull()
  })

  it('renders QuizTakenError if the API says the user already responded on submit', async () => {
    mockUseQuiz.mockReturnValue([mockQuiz, null, false])
    mockUseSingleResult.mockReturnValue([null, null, false])
    vi.mocked(API.Results.uploadResponses).mockResolvedValueOnce(
      new Failure(409, [
        { field: null, message: 'You already responded to this quiz.' },
      ])
    )
    renderForm()
    const user = userEvent.setup()

    await answerQuestion(user)
    await user.click(screen.getByText('Submit'))

    expect(await screen.findByText(/already taken this quiz/i)).not.toBeNull()
  })

  it('stays on the form when the API rejects the answers', async () => {
    mockUseQuiz.mockReturnValue([mockQuiz, null, false])
    mockUseSingleResult.mockReturnValue([null, null, false])
    vi.mocked(API.Results.uploadResponses).mockResolvedValueOnce(
      new Failure(422, [
        {
          field: 'answers',
          message: 'Answers length must equal questions length. Expected 1.',
        },
      ])
    )
    renderForm()
    const user = userEvent.setup()

    await answerQuestion(user)
    await user.click(screen.getByText('Submit'))

    await waitFor(() => expect(API.Results.uploadResponses).toHaveBeenCalled())
    expect(screen.queryByTestId('quiz-answer-form')).not.toBeNull()
    expect(screen.getByTestId('router-location').textContent).not.toContain(
      '/dashboard'
    )
  })

  it('renders a generic error page for any error loading the quiz', () => {
    mockUseQuiz.mockReturnValueOnce([null, mockError404, false])
    mockUseSingleResult.mockReturnValueOnce([null, null, false])
    renderForm()
    expect(screen.getByText(/404/)).not.toBeNull()
  })

  it('renders a generic error page when the user may not view the quiz', () => {
    mockUseQuiz.mockReturnValueOnce([null, mockError403, false])
    mockUseSingleResult.mockReturnValueOnce([null, null, false])
    renderForm()
    expect(screen.getByText(/403/)).not.toBeNull()
  })

  it('renders QuizExpiredError if quiz is expired (but quiz has no error)', () => {
    const expiration = moment().subtract(1, 'd').toISOString()
    mockUseQuiz.mockReturnValueOnce([{ ...mockQuiz, expiration }, null, false])
    mockUseSingleResult.mockReturnValueOnce([null, null, false])
    renderForm()
    expect(screen.queryByText(/quiz has expired/i)).not.toBeNull()
  })

  it('renders QuizTakenError if user has taken quiz', () => {
    mockUseQuiz.mockReturnValueOnce([mockQuiz, null, false])
    mockUseSingleResult.mockReturnValueOnce([mockResult, null, false])
    renderForm()
    expect(screen.queryByText(/already taken this quiz/i)).not.toBeNull()
  })

  it('redirects to /dashboard if cancel is clicked', async () => {
    mockUseQuiz.mockReturnValue([mockQuiz, null, false])
    mockUseSingleResult.mockReturnValue([null, null, false])
    renderForm()
    const user = userEvent.setup()
    const cancelBtn = screen.getByText('Cancel')
    await user.click(cancelBtn)
    expect(screen.getByTestId('router-location').textContent).toContain(
      '/dashboard'
    )
  })

  it('submits the answers and redirects to /dashboard', async () => {
    mockUseQuiz.mockReturnValue([mockQuiz, null, false])
    mockUseSingleResult.mockReturnValue([null, null, false])
    renderForm()
    const user = userEvent.setup()
    const mockResultsPost = vi
      .mocked(API.Results.uploadResponses)
      .mockResolvedValue(new Success({ id: '12345' }, 204))

    await answerQuestion(user)
    await user.click(screen.getByText('Submit'))

    await waitFor(() => {
      expect(mockResultsPost.mock.calls[0][1]).toEqual([
        { type: 'MultipleChoice', choice: 0 },
      ])
      expect(screen.getByTestId('router-location').textContent).toContain(
        '/dashboard'
      )
    })
  })

  it('does not submit unanswered questions and highlights them', async () => {
    mockUseQuiz.mockReturnValue([mockQuiz, null, false])
    mockUseSingleResult.mockReturnValue([null, null, false])
    renderForm()
    const user = userEvent.setup()
    vi.mocked(API.Results.uploadResponses).mockClear()

    await user.click(screen.getByText('Submit'))

    expect(API.Results.uploadResponses).not.toHaveBeenCalled()
    expect(screen.queryByText(/please input or choose/i)).not.toBeNull()
  })

  it('renders the QuestionList', () => {
    mockUseQuiz.mockReturnValueOnce([mockQuiz, null, false])
    mockUseSingleResult.mockReturnValueOnce([null, null, false])
    renderForm()
    expect(screen.queryByTestId('questionlist')).not.toBeNull()
  })
})

/** Chooses the first answer of the mock quiz's multiple-choice question. */
const answerQuestion = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByLabelText(/^1\. /))
}
