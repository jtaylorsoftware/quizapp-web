// Copied from quizapp-api at 7856fc8: src/api/openapi/results.ts (responses) and
// src/api/middleware/validation/result.ts (requests). Keep in step with the server rather
// than changing the rules here.

import { z } from 'zod'

import { DateTime, Id, nonEmptyString } from './common'
import { QUESTION_TYPES } from './quizzes'

// ---- Responses ----

/** Whether the answer is correct. */
const isCorrect = z.boolean().optional()

/** A graded answer to a multiple-choice question. */
export const GradedMultipleChoiceAnswer = z.object({
  type: z.literal('MultipleChoice'),
  /** The index of the chosen answer. */
  choice: z.int(),
  /** The index of the correct answer. Present only if the quiz shows correct answers. */
  correctAnswer: z.int().optional(),
  isCorrect,
})

/** A graded answer to a fill-in-the-blank question. */
export const GradedFillInAnswer = z.object({
  type: z.literal('FillIn'),
  /** The text answered. */
  answer: z.string(),
  /** The correct answer. Present only if the quiz shows correct answers. */
  correctAnswer: z.string().optional(),
  isCorrect,
})

/** A graded answer to a question. */
export const GradedAnswer = z.discriminatedUnion('type', [
  GradedMultipleChoiceAnswer,
  GradedFillInAnswer,
])

/** A quiz result without its graded answers. */
export const ResultListing = z.object({
  id: Id,
  createdAt: DateTime,
  /** The id of the user who submitted the result. */
  user: Id,
  /** The id of the quiz. */
  quiz: Id,
  /** The id of the quiz owner. */
  quizOwner: Id,
  /** The score, from 0 to 1. Left out when the quiz's results aren't published to the viewer. */
  score: z.number().optional(),
  /** The username of the user who submitted the result. */
  username: z.string(),
  quizTitle: z.string(),
  /** The username of the quiz owner. */
  ownerUsername: z.string(),
})

/** A quiz result with its graded answers. */
export const Result = ResultListing.extend({
  /** The graded answers, in question order. Left out when the quiz's results aren't published to the viewer. */
  answers: z.array(GradedAnswer).optional(),
})

// ---- Requests ----

const TYPE_MESSAGE = `Answer type must be one of: ${QUESTION_TYPES.join(', ')}`
const CHOICE_MESSAGE = 'Multiple-choice choice must be a non-negative integer'

// An unknown `type` fails with invalid_union, an answer that isn't an object with invalid_type
const answer = z.discriminatedUnion(
  'type',
  [
    z.object({
      type: z.literal('FillIn'),
      answer: nonEmptyString('Fill-in answer must be a non-empty string'),
    }),
    z.object({
      type: z.literal('MultipleChoice'),
      choice: z
        .int({ error: CHOICE_MESSAGE })
        .nonnegative({ error: CHOICE_MESSAGE }),
    }),
  ],
  {
    error: (issue) =>
      issue.code === 'invalid_union'
        ? TYPE_MESSAGE
        : 'Answer must be an object',
  }
)

/** Every problem is reported, with the answer's index. */
export const checkAnswers = z
  .array(answer, { error: 'Answers must be an array' })
  .min(1, { error: 'Answers must have at least one value' })

/** One answer per quiz question, in question order. */
export const submitResultBody = z.object({
  answers: checkAnswers,
})
