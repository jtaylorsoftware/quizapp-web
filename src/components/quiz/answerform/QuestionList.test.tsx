import React from 'react'

import { render, screen } from 'util/test-utils'

import clone from 'clone'
import { quiz } from 'mocks/state'

import QuestionList from './QuestionList'

describe('QuestionList', () => {
  let mockState: typeof quiz
  beforeEach(() => {
    mockState = clone(quiz)
  })
  it('renders without crashing', () => {
    render(
      <QuestionList
        questions={mockState.questions}
        onAnswerChanged={() => {}}
      />
    )
  })
  it('highlights the unanswered questions it is given as invalid', () => {
    const questions = [...mockState.questions, clone(mockState.questions[0])]
    render(
      <QuestionList
        invalidQuestions={[1]}
        questions={questions}
        onAnswerChanged={() => {}}
      />
    )
    const highlighted = screen.queryAllByText(/please input or choose/i)
    expect(highlighted).toHaveLength(1)
    expect(
      screen.getByRole('heading', { name: `2. ${questions[1].text}` })
        .nextElementSibling
    ).toBe(highlighted[0])
  })
})
