import {
  FillInQuestion,
  ID,
  MultipleChoiceAnswer,
  MultipleChoiceQuestion,
} from 'api/models'

/**
 * Editor state carries an `id` on questions and answers for use as a React key. It is
 * client-only: the API ignores it.
 */
type WithEditorId<T> = T & { id?: string }

export type EditorAnswer = WithEditorId<MultipleChoiceAnswer>

export type EditorMultipleChoiceQuestion = WithEditorId<
  Omit<MultipleChoiceQuestion, 'answers'> & { answers: EditorAnswer[] }
>

export type EditorFillInQuestion = WithEditorId<FillInQuestion>

export type EditorQuestion = EditorMultipleChoiceQuestion | EditorFillInQuestion

/**
 * A quiz being created or edited. `id` is the quiz's id when editing an existing quiz.
 */
export interface EditorQuiz {
  id?: ID
  title: string
  isPublic: boolean
  publishResults: boolean
  showCorrectAnswers: boolean
  expiration: string
  allowedUsers: string[]
  questions: EditorQuestion[]
}
