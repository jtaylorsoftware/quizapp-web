import React, { useState } from 'react'

import clone from 'clone'

import { Button, Col, Container, Row } from 'react-bootstrap'

import Footer from 'components/quiz/common/Footer'
import AllowedUsersEditor from './AllowedUsersEditor'
import Checkbox from './Checkbox'
import TitleEditor from './TitleEditor'
import ExpirationEditor from './ExpirationEditor'
import QuestionList from './QuestionList'

import { useBeforeUnload } from 'hooks'

import { EditorQuiz } from './types'
import { QuizErrors, validateQuiz } from 'schemas/quiz-editor'

/** Fields whose errors have no display next to their input. */
const FORM_LEVEL_FIELDS = ['expiration', 'allowedUsers', 'id']

type Props = {
  defaultValue: EditorQuiz
  cancelSubmit: () => void
  onSubmit: (quiz: EditorQuiz) => void
  editing: boolean
  validate: boolean
}

const colSize = {
  sm: 10,
  md: 8,
  lg: 7,
  xl: 6,
}

/**
 * Displays forms for editing a quiz and directly handles submission of the quiz.
 */
const QuizEditorForm = ({
  defaultValue,
  onSubmit,
  cancelSubmit,
  editing,
  validate,
}: Props) => {
  const [quiz, setQuiz] = useState<EditorQuiz>(defaultValue)
  const [errors, setErrors] = useState<QuizErrors | null>(null)
  const showErrors = validate || errors != null
  const formErrors = FORM_LEVEL_FIELDS.flatMap(
    (field) => errors?.fields[field] ?? []
  )

  const submit = () => {
    const quizErrors = validateQuiz(quiz, editing ? quiz.id : undefined)
    setErrors(quizErrors)
    if (quizErrors == null) {
      onSubmit(quiz)
    }
  }

  useBeforeUnload((e) => {
    e.returnValue =
      'Are you sure you want to reload? Changes will not be saved.'
  })

  return (
    <>
      <div className='content'>
        <Container fluid className='quiz-editor'>
          <Row>
            <Col {...colSize} className='quiz-editor__block mx-auto'>
              <TitleEditor
                defaultValue={quiz.title}
                validate={showErrors}
                onChange={(title) => {
                  setQuiz((prev) => {
                    return { ...prev, title }
                  })
                }}
              />
              <Checkbox
                defaultValue={quiz.isPublic}
                id='publicCheckbox'
                label='Public'
                onChange={(checked) => {
                  setQuiz((prev) => {
                    return { ...prev, isPublic: checked }
                  })
                }}
              />
              <Checkbox
                defaultValue={quiz.publishResults}
                id='publishResultsCheckbox'
                label='Publish Results'
                onChange={(checked) => {
                  setQuiz((prev) => {
                    return { ...prev, publishResults: checked }
                  })
                }}
              />
              <Checkbox
                defaultValue={quiz.showCorrectAnswers}
                id='showCorrectAnswersCheckbox'
                label='Show Correct Answers'
                onChange={(checked) => {
                  setQuiz((prev) => {
                    return { ...prev, showCorrectAnswers: checked }
                  })
                }}
              />
              {!quiz.isPublic ? (
                <AllowedUsersEditor
                  defaultValue={quiz.allowedUsers}
                  onChange={(users) => {
                    setQuiz((prev) => {
                      return { ...prev, allowedUsers: users }
                    })
                  }}
                />
              ) : null}
              <ExpirationEditor
                defaultValue={quiz.expiration}
                editing={editing}
                onChange={(exp) => {
                  setQuiz((prev) => {
                    return { ...prev, expiration: exp }
                  })
                }}
              />
              <QuestionList
                questions={quiz.questions}
                onAdd={(question) => {
                  setQuiz((prev) => {
                    return {
                      ...prev,
                      questions: [...prev.questions, clone(question)],
                    }
                  })
                }}
                onRemove={(index) => {
                  setQuiz((prev) => {
                    return {
                      ...prev,
                      questions: prev.questions.filter(
                        (_, ind) => ind !== index
                      ),
                    }
                  })
                }}
                onChange={(index, question) => {
                  setQuiz((prev) => {
                    const questions = [...prev.questions]
                    questions[index] = clone(question)
                    return {
                      ...prev,
                      questions,
                    }
                  })
                }}
                editing={editing}
                validate={showErrors}
              />
              {formErrors.length > 0 ? (
                <div className='text-danger mb-4' data-testid='quiz-errors'>
                  {formErrors.map((message) => (
                    <p className='mb-1' key={message}>
                      {message}
                    </p>
                  ))}
                </div>
              ) : null}
            </Col>
          </Row>
        </Container>
      </div>
      <Footer>
        <Button variant='secondary' className='ms-1' onClick={cancelSubmit}>
          Cancel
        </Button>
        <Button variant='success' className='ms-1' onClick={submit}>
          {editing ? 'Confirm Edits' : 'Submit'}
        </Button>
      </Footer>
    </>
  )
}
export default QuizEditorForm
