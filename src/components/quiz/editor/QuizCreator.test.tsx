import React from 'react'
import userEvent, { type UserEvent } from '@testing-library/user-event'

import { render, screen, waitFor } from 'util/test-utils'

import moment from 'moment'
import clone from 'clone'

import { createAlert } from 'store/alerts/thunks'

import { loadUser } from 'store/user/thunks'

import { Quiz } from 'api/models'

import QuizCreator from './QuizCreator'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)
vi.mock('store/alerts/thunks')
vi.mock('store/user/thunks')

const quiz: Quiz = {
  id: 'quizid',
  user: 'userid0',
  title: '',
  createdAt: moment().toISOString(),
  isPublic: true,
  allowedUsers: [],
  expiration: moment().add(1, 'd').toISOString(),
  publishResults: true,
  showCorrectAnswers: true,
  allowMultipleResponses: false,
  resultsCount: 0,
  questionCount: 0,
  questions: [],
}

describe('QuizCreator', () => {
  let mockQuiz: Quiz
  const mockCreateAlert = vi.mocked(createAlert).mockReturnValue(async () => {})
  const mockLoadUser = vi
    .mocked(loadUser)
    .mockReturnValue(async (dispatch) => {})

  beforeEach(() => {
    mockCreateAlert.mockClear()
    mockQuiz = clone(quiz)
    mockFetch.mockClear()
  })

  it('renders without crashing', () => {
    render(<QuizCreator />)
  })

  it('redirects to /dashboard and creates an alert after successful submit', async () => {
    render(<QuizCreator />, { alerts: [] })
    const user = userEvent.setup()
    await fillValidQuiz(user)
    mockFetch.mockResolvedValueOnce(
      new Response(JSON.stringify({ id: 'abcdef' }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      })
    )

    const submitBtn = screen.getByText('Submit')
    await user.click(submitBtn)

    await waitFor(() => {
      expect(screen.getByTestId('router-location').textContent).toContain(
        '/dashboard'
      )
      expect(mockCreateAlert).toHaveBeenCalled()
    })
  })

  it('shows validation errors without sending an invalid quiz', async () => {
    render(<QuizCreator />)
    const user = userEvent.setup()

    await user.click(screen.getByText('Submit'))

    expect(
      screen.queryByText(/please enter at least one character/i)
    ).not.toBeNull()
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('alerts the user and stays on the creator if the API rejects the quiz', async () => {
    render(<QuizCreator />)
    const user = userEvent.setup()
    await fillValidQuiz(user)
    mockFetch.mockResolvedValueOnce(
      new Response(JSON.stringify({ errors: [] }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    )

    await user.click(screen.getByText('Submit'))

    await waitFor(() =>
      expect(mockCreateAlert).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'danger' })
      )
    )
    expect(screen.getByTestId('router-location').textContent).not.toContain(
      '/dashboard'
    )
  })
})

/** Fills in a quiz the API accepts: a title and one fill-in question. */
const fillValidQuiz = async (user: UserEvent) => {
  await user.type(screen.getByPlaceholderText(/quiz title/i), 'My Quiz')
  await user.click(await screen.findByRole('button', { expanded: false }))
  await user.click(await screen.findByTestId('dropdown-FillIn'))
  await user.click(screen.getByText('Add Question'))
  await user.type(
    await screen.findByPlaceholderText(/question prompt/i),
    'Question?'
  )
  await user.type(screen.getByPlaceholderText(/answer text/i), 'Answer')
}
