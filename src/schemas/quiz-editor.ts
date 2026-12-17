import { z } from 'zod'

import { createQuizBody, editQuizBody } from './quizzes'

/**
 * What the quiz editor needs to show for a quiz the API would reject.
 */
export interface QuizErrors {
  /** The first message for each field with a problem, such as `title` or `expiration`. */
  fields: Partial<Record<string, string>>
  /** Indexes of the questions with a problem, including problems with their answers. */
  questions: number[]
}

/**
 * Checks a quiz in the editor against the API's rules for a new quiz or, given the id of
 * the quiz being edited, for an edit. Returns `null` when the quiz is valid.
 */
export function validateQuiz(
  quiz: z.input<typeof createQuizBody>,
  quizId?: string
): QuizErrors | null {
  const result =
    quizId === undefined
      ? createQuizBody.safeParse(quiz)
      : editQuizBody(quizId).safeParse({ ...quiz, id: quizId })
  if (result.success) {
    return null
  }

  const fields: QuizErrors['fields'] = {}
  const questions = new Set<number>()
  for (const { path, message } of result.error.issues) {
    const [field, index] = path
    if (typeof field !== 'string') {
      continue
    }
    fields[field] ??= message
    if (field === 'questions' && typeof index === 'number') {
      questions.add(index)
    }
  }
  return { fields, questions: [...questions].sort((a, b) => a - b) }
}
