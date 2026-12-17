// Copied from quizapp-api at 7856fc8: src/api/openapi/quizzes.ts (responses) and
// src/api/middleware/validation/quiz.ts (requests). Keep in step with the server rather
// than changing the rules here.

import { z } from 'zod'

import { DateTime, Id, nonEmptyString } from './common'
import { checkUsername } from './users'

// ---- Questions ----

const AnswerChoice = z.object({
  /** The text of the answer. */
  text: z.string(),
})

/** A multiple-choice question with one correct answer. */
export const MultipleChoiceQuestion = z.object({
  type: z.literal('MultipleChoice'),
  /** The question prompt. */
  text: z.string(),
  /** The index of the correct answer. */
  correctAnswer: z.int(),
  /** The answer choices. Only one is correct. */
  answers: z.array(AnswerChoice),
})

/** A fill-in-the-blank question with one correct answer. */
export const FillInQuestion = z.object({
  type: z.literal('FillIn'),
  /** The question prompt. */
  text: z.string(),
  /** The exact text of the correct answer. */
  correctAnswer: z.string(),
})

/** A quiz question with its correct answer. */
export const Question = z.discriminatedUnion('type', [
  MultipleChoiceQuestion,
  FillInQuestion,
])

/** A multiple-choice question without its correct answer. */
export const MultipleChoiceFormQuestion = MultipleChoiceQuestion.omit({
  correctAnswer: true,
})

/** A fill-in-the-blank question without its correct answer. */
export const FillInFormQuestion = FillInQuestion.omit({ correctAnswer: true })

/** A quiz question as shown to users answering the quiz. */
export const FormQuestion = z.discriminatedUnion('type', [
  MultipleChoiceFormQuestion,
  FillInFormQuestion,
])

// ---- Responses ----

/** A quiz's settings with counts in place of its questions and results. */
export const QuizListing = z.object({
  id: Id,
  createdAt: DateTime,
  /** The id of the quiz owner. */
  user: Id,
  title: z.string(),
  expiration: DateTime,
  /** Whether any user may take the quiz. A private quiz is only for its allowedUsers. */
  isPublic: z.boolean(),
  /** Whether results show the correct answers. */
  showCorrectAnswers: z.boolean(),
  allowMultipleResponses: z.boolean(),
  /** Whether users who take the quiz see their score. */
  publishResults: z.boolean(),
  resultsCount: z.int(),
  questionCount: z.int(),
})

/** A quiz in full, for its owner. */
export const Quiz = QuizListing.extend({
  questions: z.array(Question),
  /** Usernames of the users allowed to take the quiz when it is private. */
  allowedUsers: z.array(z.string()),
})

/** A quiz for users to answer, without its correct answers or the settings only its owner needs. */
export const QuizForm = z.object({
  id: Id,
  createdAt: DateTime,
  /** The username of the owner. */
  user: z.string(),
  title: z.string(),
  expiration: DateTime,
  /** Whether users who take the quiz see their score. */
  publishResults: z.boolean(),
  questions: z.array(FormQuestion),
})

// ---- Requests ----

export const QUESTION_TYPES = ['FillIn', 'MultipleChoice'] as const
export const MIN_ANSWER_COUNT = 2

export const checkTitle = nonEmptyString("Title can't be empty")
export const checkIsPublic = z.boolean({
  error: 'Public setting must be a boolean',
})
export const checkPublishResults = z.boolean({
  error: 'Publish results setting must be a boolean',
})
export const checkShowCorrectAnswers = z
  .boolean({ error: 'Show correct answers setting must be a boolean' })
  .optional()
export const checkAllowMultipleResponses = z
  .boolean({ error: 'Allow multiple responses setting must be a boolean' })
  .optional()

const FUTURE_MESSAGE =
  'Expiration must be an ISO-8601 date and time in the future'

const isValidExpiration = (expiration: Date) =>
  expiration.getTime() > Date.now()

/** A UTC date and time as `Date#toISOString` writes it, in the future. Stays a string. */
export const checkExpiration = z.iso
  .datetime({ error: FUTURE_MESSAGE })
  .refine((expiration) => isValidExpiration(new Date(expiration)), {
    error: FUTURE_MESSAGE,
  })

/**
 * An edit's expiration may be past, so a quiz that has expired can be edited without
 * changing it: the server checks that a changed expiration is in the future.
 */
export const checkEditExpiration = z.iso.datetime({
  error: 'Expiration must be an ISO-8601 date and time',
})

const ALLOWED_USERS_MESSAGE = 'Allowed users must be an array of usernames'

/** One error for the whole list, without an index. */
export const checkAllowedUsers = z
  .preprocess((value, ctx) => {
    if (!z.array(checkUsername).safeParse(value).success) {
      ctx.addIssue({
        code: 'custom',
        message: ALLOWED_USERS_MESSAGE,
        input: value,
      })
    }
    return value
  }, z.array(checkUsername))
  .optional()

// Questions report every problem, with the question's index

const INDEX_MESSAGE =
  'Multiple-choice correct answer must be the index of an answer'
const MC_ANSWERS_MESSAGE = `Multiple-choice answers must be an array of at least ${MIN_ANSWER_COUNT} answers`

// The path ends in [..., 'answers', j, 'text']: the message names the answer's index j
const answerTextMessage = (issue: { path?: PropertyKey[] }) =>
  `Answer at index ${String(issue.path?.at(-2))} must have non-empty text`

const answer = z.object(
  {
    text: z
      .string({ error: answerTextMessage })
      .min(1, { error: answerTextMessage }),
  },
  {
    error: (issue) =>
      `Answer at index ${String(issue.path?.at(-1))} must be an object`,
  }
)
const answerIndex = z
  .int({ error: INDEX_MESSAGE })
  .nonnegative({ error: INDEX_MESSAGE })
const questionText = nonEmptyString('Question text must be a non-empty string')

const fillInQuestion = z.object({
  type: z.literal('FillIn'),
  text: questionText,
  correctAnswer: nonEmptyString(
    'Fill-in correct answer must be a non-empty string'
  ),
})

// The range check needs answers and correctAnswer that are valid in themselves
const answerRangeInputs = z.object({
  answers: z.array(z.unknown()).min(MIN_ANSWER_COUNT),
  correctAnswer: answerIndex,
})

const multipleChoiceQuestion = z
  .object({
    type: z.literal('MultipleChoice'),
    text: questionText,
    answers: z
      .array(answer, { error: MC_ANSWERS_MESSAGE })
      .min(MIN_ANSWER_COUNT, { error: MC_ANSWERS_MESSAGE }),
    correctAnswer: answerIndex,
  })
  .refine((question) => question.correctAnswer < question.answers.length, {
    path: ['correctAnswer'],
    error: (issue) =>
      `Multiple-choice correct answer must be an answer index from 0 to ${(issue.input as { answers: unknown[] }).answers.length - 1}`,
    // Also when some answers are invalid: their errors don't cover the range
    when: ({ value }) => answerRangeInputs.safeParse(value).success,
  })

// An unknown `type` fails with invalid_union, a question that isn't an object with invalid_type
const question = z.discriminatedUnion(
  'type',
  [fillInQuestion, multipleChoiceQuestion],
  {
    error: (issue) =>
      issue.code === 'invalid_union'
        ? `Question type must be one of: ${QUESTION_TYPES.join(', ')}`
        : 'Question must be an object',
  }
)

export const checkQuestions = z
  .array(question, { error: 'Questions must be an array' })
  .min(1, { error: 'There must be at least one question' })

// ---- Bodies (keys in report order) ----

export const createQuizBody = z.object({
  title: checkTitle,
  isPublic: checkIsPublic,
  publishResults: checkPublishResults,
  showCorrectAnswers: checkShowCorrectAnswers,
  allowMultipleResponses: checkAllowMultipleResponses,
  expiration: checkExpiration,
  allowedUsers: checkAllowedUsers,
  questions: checkQuestions,
})

const ID_MESSAGE = 'Quiz id in the body must match the id in the path'

/**
 * An edit body for the quiz `quizId`. Fields the server sets, such as `user` and the
 * dates, are left unchecked.
 */
export const editQuizBody = (quizId: string) =>
  z.object({
    id: z.literal(quizId, { error: ID_MESSAGE }),
    title: checkTitle,
    isPublic: checkIsPublic,
    publishResults: checkPublishResults,
    expiration: checkEditExpiration,
    allowedUsers: checkAllowedUsers,
    questions: checkQuestions,
  })
