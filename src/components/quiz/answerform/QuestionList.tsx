import React from 'react'

import { FormQuestion } from 'api/models'

import Question from './Question'
import { OnAnswerChanged } from './onanswerchanged'

type Props = {
  /**
   * Indexes of the questions whose answers are missing or invalid
   */
  invalidQuestions?: number[]

  questions: FormQuestion[]

  /**
   * Callback for when the answer choice for a question changes.
   */
  onAnswerChanged: OnAnswerChanged
}

/**
 * Displays the questions to the quiz answer form
 */
const QuestionList = ({
  invalidQuestions = [],
  questions,
  onAnswerChanged,
}: Props) => {
  return (
    <div data-testid='questionlist'>
      {questions.map((question, index) => (
        <Question
          key={index}
          index={index}
          question={question}
          onAnswerChanged={onAnswerChanged}
          highlightMissing={invalidQuestions.includes(index)}
        />
      ))}
    </div>
  )
}

export default QuestionList
