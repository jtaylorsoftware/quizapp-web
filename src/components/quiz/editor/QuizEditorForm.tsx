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
                validate={validate}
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
                validate={validate}
              />
            </Col>
          </Row>
        </Container>
      </div>
      <Footer>
        <Button variant='secondary' className='ms-1' onClick={cancelSubmit}>
          Cancel
        </Button>
        <Button
          variant='success'
          className='ms-1'
          onClick={() => {
            onSubmit(quiz)
          }}>
          {editing ? 'Confirm Edits' : 'Submit'}
        </Button>
      </Footer>
    </>
  )
}
export default QuizEditorForm
