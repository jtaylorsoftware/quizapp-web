import React from 'react'
import userEvent from '@testing-library/user-event'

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
  date: moment().toISOString(),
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

  it('shows validation errors if the submission failed', async () => {
    render(<QuizCreator />)
    const user = userEvent.setup()
    mockFetch.mockResolvedValueOnce(
      new Response(JSON.stringify({ errors: [] }), {
        status: 400,
      })
    )

    const submitBtn = screen.getByText('Submit')
    await user.click(submitBtn)

    await waitFor(() => {
      expect(
        screen.queryByText(/please enter at least one character/i)
      ).not.toBeNull()
    })
  })
})
