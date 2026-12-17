import React from 'react'
import { Route, Routes } from 'react-router-dom'

import { render, screen } from 'util/test-utils'

import { quiz, result } from 'mocks/state'
import { useQuiz } from 'hooks/useQuiz'
import { useSingleResult } from 'hooks/useResult'

import QuizResult from './QuizResult'
import { RootState } from 'store/store'

import clone from 'clone'

import * as state from 'mocks/state'

vi.mock('hooks/useQuiz')
vi.mock('hooks/useResult')

describe('QuizResult', () => {
  let mockState: Partial<RootState>
  const mockUseQuiz = vi.mocked(useQuiz)
  const mockUseSingleResult = vi.mocked(useSingleResult)
  const mockQuiz = quiz
  const mockResult = result
  const mockError404 = { status: 404, errors: [] }
  const mockError400 = { status: 400, errors: [] }

  beforeEach(() => {
    mockUseQuiz.mockReset()
    mockUseSingleResult.mockReset()
    mockState = clone(state)
  })

  it('renders without crashing', () => {
    mockUseQuiz.mockReturnValueOnce([mockQuiz, null, false])
    mockUseSingleResult.mockReturnValueOnce([mockResult, null, false])
    render(<QuizResult />, mockState)
  })

  it('loads the quiz and the result named in the path', () => {
    mockUseQuiz.mockReturnValueOnce([mockQuiz, null, false])
    mockUseSingleResult.mockReturnValueOnce([mockResult, null, false])
    render(
      <Routes>
        <Route path='/quizzes/:id/results/:userId' element={<QuizResult />} />
      </Routes>,
      mockState,
      '/quizzes/quizid/results/userid'
    )
    expect(mockUseQuiz).toHaveBeenCalledWith('quizid', 'form')
    expect(mockUseSingleResult).toHaveBeenCalledWith('quizid', 'userid', 'full')
  })

  it('renders a spinner if quiz is loading', () => {
    mockUseQuiz.mockReturnValueOnce([null, null, true])
    mockUseSingleResult.mockReturnValueOnce([mockResult, null, false])
    render(<QuizResult />, mockState)
    expect(screen.queryByRole('status')).not.toBeNull()
  })

  it('renders a spinner if result is loading', () => {
    mockUseQuiz.mockReturnValueOnce([mockQuiz, null, false])
    mockUseSingleResult.mockReturnValueOnce([null, null, true])
    render(<QuizResult />, mockState)
    expect(screen.queryByRole('status')).not.toBeNull()
  })

  it('displays an error page if quiz has an error', () => {
    mockUseQuiz.mockReturnValue([null, mockError404, false])
    mockUseSingleResult.mockReturnValue([mockResult, null, false])
    render(<QuizResult />, mockState)
    expect(screen.queryByText(/404/)).not.toBeNull()
  })

  it('displays an error page if result has an error', () => {
    mockUseQuiz.mockReturnValue([mockQuiz, null, false])
    mockUseSingleResult.mockReturnValue([null, mockError400, false])
    render(<QuizResult />, mockState)
    expect(screen.queryByText(/400/)).not.toBeNull()
  })

  it('renders the headline text describing the results', () => {
    mockUseQuiz.mockReturnValueOnce([mockQuiz, null, false])
    mockUseSingleResult.mockReturnValueOnce([mockResult, null, false])
    render(<QuizResult />, mockState)
    expect(
      screen.queryByText(
        `${mockResult.username}'s results for: "${mockQuiz.title}"`
      )
    ).not.toBeNull()
  })

  it("renders the quiz creator's username", () => {
    mockUseQuiz.mockReturnValueOnce([mockQuiz, null, false])
    mockUseSingleResult.mockReturnValueOnce([mockResult, null, false])
    render(<QuizResult />, mockState)
    expect(screen.queryByText(`By ${mockQuiz.user}`)).not.toBeNull()
  })

  it('renders the overall score as a percentage', () => {
    mockUseQuiz.mockReturnValueOnce([mockQuiz, null, false])
    mockUseSingleResult.mockReturnValueOnce([mockResult, null, false])
    render(<QuizResult />, mockState)
    expect(
      screen.queryByText(
        `Overall score: ${(mockResult.score! * 100.0).toFixed(2)}%`
      )
    ).not.toBeNull()
  })

  it('does not render the score or graded questions when quiz results are not published and the user is not the quiz creator', () => {
    mockUseQuiz.mockReturnValueOnce([
      { ...mockQuiz, publishResults: false },
      null,
      false,
    ])
    mockUseSingleResult.mockReturnValueOnce([mockResult, null, false])
    mockState.user!.user!.username = 'some other user'
    render(<QuizResult />, mockState)
    expect(
      screen.queryByText(
        `Overall score: ${(mockResult.score! * 100.0).toFixed(2)}%`
      )
    ).toBeNull()
    expect(screen.queryByText(/Graded questions/)).toBeNull()
  })

  it('says results are not published when the API leaves out the score', () => {
    mockUseQuiz.mockReturnValueOnce([mockQuiz, null, false])
    const { score, answers, ...unpublished } = mockResult
    mockUseSingleResult.mockReturnValueOnce([unpublished, null, false])
    render(<QuizResult />, mockState)
    expect(
      screen.queryByText(/Results for this quiz are not published/)
    ).not.toBeNull()
    expect(screen.queryByText(/Overall score/)).toBeNull()
  })

  it('renders the ScoredQuestionList and its ScoredQuestions', () => {
    mockUseQuiz.mockReturnValueOnce([mockQuiz, null, false])
    mockUseSingleResult.mockReturnValueOnce([mockResult, null, false])
    render(<QuizResult />, mockState)
    expect(screen.queryByText(/Graded questions/)).not.toBeNull()
    expect(screen.queryAllByText(/Correct answer/)).toHaveLength(
      mockQuiz.questions.length
    )
  })
})
