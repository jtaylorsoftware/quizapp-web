import React, { useState } from 'react'

import { useNavigate, useParams } from 'react-router-dom'

import ErrorPage from 'components/errors/ErrorPage'
import Spinner from 'components/common/Spinner'

import API from 'api'
import { Failure, isSuccess } from 'api/api-result'

import { useQuiz, useBeforeUnload } from 'hooks'
import { createAlert } from 'store/alerts/thunks'
import { loadUser } from 'store/user/thunks'
import { useAppDispatch } from 'hooks'

import { EditorQuiz } from './types'
import QuizEditorForm from './QuizEditorForm'

/**
 * Displays forms for editing a quiz and directly handles submission of the quiz.
 */
const QuizEditor = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()

  const [userQuiz, quizError, loading] = useQuiz(id ?? '', 'full')
  const [submitError, setSubmitError] = useState<Failure | null>()

  useBeforeUnload((e) => {
    e.returnValue =
      'Are you sure you want to reload? Changes will not be saved.'
  })

  const goToDashboard = () => {
    navigate('/dashboard')
  }

  const submitQuiz = (quiz: EditorQuiz) => {
    API.Quiz.editQuiz({ ...quiz, id: userQuiz!.id }).then((result) => {
      if (!isSuccess(result)) {
        setSubmitError(result)
        dispatch(
          createAlert({
            msg: 'Failed to create quiz - are there invalid fields?',
            type: 'danger',
          })
        )
      } else {
        dispatch(
          createAlert({
            msg: 'Quiz edited successfully',
            type: 'success',
          })
        )
        dispatch(loadUser()).then(() => goToDashboard())
      }
    })
  }

  const validate = submitError?.status === 400
  if (loading) {
    return <Spinner />
  } else if (quizError) {
    return <ErrorPage status={quizError.status} />
  }

  return (
    <QuizEditorForm
      defaultValue={userQuiz!}
      cancelSubmit={goToDashboard}
      onSubmit={submitQuiz}
      validate={validate}
      editing={true}
    />
  )
}
export default QuizEditor
