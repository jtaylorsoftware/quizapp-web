import React from 'react'

import {
  FillInResult,
  FormQuestion,
  MultipleChoiceResult,
  ResultAnswer,
} from 'api/models'

import MultipleChoiceAnswer from './MultipleChoice/Answer'
import FillInAnswer from './Fillin/Answer'

type Props = {
  index: number
  result: ResultAnswer
  question: FormQuestion
}

type BodyProps = {
  result: ResultAnswer
  question: FormQuestion
}

/**
 * Displays the scored answer(s) from a question
 */
const QuestionBody = ({ question, result }: BodyProps) => {
  if (question.type === 'FillIn') {
    const isCorrect = result.isCorrect ?? false

    return (
      <>
        {(result as FillInResult).correctAnswer !== undefined ? (
          <h5 className='mb-4'>
            Correct answer: {(result as FillInResult).correctAnswer!!}
          </h5>
        ) : null}
        <FillInAnswer
          text={(result as FillInResult).answer}
          correct={isCorrect}
        />
      </>
    )
  } else {
    return (
      <>
        {(result as MultipleChoiceResult).correctAnswer !== undefined ? (
          <h5 className='mb-4'>
            Correct answer:{' '}
            {(result as MultipleChoiceResult).correctAnswer!! + 1}
          </h5>
        ) : null}
        {question.answers.map((answer, index) => {
          let isCorrect: boolean
          const selected = (result as MultipleChoiceResult).choice === index
          if (result.correctAnswer !== undefined) {
            isCorrect = result.correctAnswer === index
          } else {
            isCorrect = (result.isCorrect ?? false) && selected
          }
          return (
            <MultipleChoiceAnswer
              key={index}
              index={index}
              text={answer.text}
              correct={isCorrect}
              selected={selected}
            />
          )
        })}
      </>
    )
  }
}

/**
 * Displays a single scored question from a quiz
 */
const ScoredQuestion = ({ index: questionIndex, question, result }: Props) => {
  return (
    <div className='mb-4'>
      <h3 className='mb-2'>
        {questionIndex + 1}. {question.text}
      </h3>
      <QuestionBody result={result} question={question} />
    </div>
  )
}

export default ScoredQuestion
