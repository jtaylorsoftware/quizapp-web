import { z } from 'zod'

import { Id, IdResponse, pageOf, TokenResponse } from 'schemas/common'
import {
  authorizeUserBody,
  registerUserBody,
  Role,
  UserProfile,
} from 'schemas/users'
import {
  createQuizBody,
  editQuizBody,
  FillInQuestion as FillInQuestionSchema,
  FormQuestion as FormQuestionSchema,
  MultipleChoiceQuestion as MultipleChoiceQuestionSchema,
  Question as QuestionSchema,
  Quiz as QuizSchema,
  QuizForm as QuizFormSchema,
  QuizListing as QuizListingSchema,
} from 'schemas/quizzes'
import {
  GradedAnswer,
  GradedFillInAnswer,
  GradedMultipleChoiceAnswer,
  Result as ResultSchema,
  ResultListing as ResultListingSchema,
} from 'schemas/results'

export type ID = z.infer<typeof Id>

/**
 * Models a response where the data is just an id.
 */
export type IdResult = z.infer<typeof IdResponse>

/**
 * A response containing a JWT.
 */
export type JWT = z.infer<typeof TokenResponse>

/**
 * One page of a list.
 */
export type Page<T> = Omit<z.infer<ReturnType<typeof pageOf>>, 'items'> & {
  items: T[]
}

// ---- Users ----

export type UserRole = z.infer<typeof Role>

export type User = z.infer<typeof UserProfile> & {
  quizzes: ID[]
  results: ID[]
}

export type UserRegistration = z.input<typeof registerUserBody>

export type UserLogin = z.input<typeof authorizeUserBody>

// ---- Quizzes ----

export type FillInType = 'FillIn'
export type MultipleChoiceType = 'MultipleChoice'
export type QuestionType = FillInType | MultipleChoiceType

export type MultipleChoiceQuestion = z.infer<
  typeof MultipleChoiceQuestionSchema
>
export type MultipleChoiceAnswer = MultipleChoiceQuestion['answers'][number]
export type FillInQuestion = z.infer<typeof FillInQuestionSchema>
export type Question = z.infer<typeof QuestionSchema>

// A quiz in full, for its owner.
export type Quiz = z.infer<typeof QuizSchema>

// A brief format of a Quiz, shown to a Quiz creator. It includes extra
// computed data such as number of results.
export type QuizListing = z.infer<typeof QuizListingSchema>

// A question as part of a QuizForm that a user is interacting with as they take a Quiz.
export type FormQuestion = z.infer<typeof FormQuestionSchema>

// A sanitized Quiz that contains only the data necessary for a user to take the Quiz and submit
// their response.
export type QuizForm = z.infer<typeof QuizFormSchema>

export type CreateQuizRequest = z.input<typeof createQuizBody>
export type EditQuizRequest = z.input<ReturnType<typeof editQuizBody>>

export interface MultipleChoiceResponse {
  type: MultipleChoiceType
  choice?: number
}

export interface FillInResponse {
  type: FillInType
  answer?: string
}

// An answer as part of a QuizForm that a user is interacting with as they take a Quiz.
export type FormResponse = MultipleChoiceResponse | FillInResponse

export type QuizFormat = 'full' | 'form'
export type QuizType<FormatType> = FormatType extends 'full'
  ? Quiz
  : FormatType extends 'form'
    ? QuizForm
    : never

export type QuizListFormat = 'full' | 'listing'
export type QuizListType<FormatType> = FormatType extends 'full'
  ? Quiz[]
  : FormatType extends 'listing'
    ? QuizListing[]
    : never

// ---- Results ----

// A brief format of a Quiz Result, shown to a Quiz creator or taker. It includes extra
// computed data such as the graded score.
export type ResultListing = z.infer<typeof ResultListingSchema>

// A graded FillInAnswer (a Result response)
export type FillInResult = z.infer<typeof GradedFillInAnswer>

// A graded MultipleChoiceAnswer (a Result response)
export type MultipleChoiceResult = z.infer<typeof GradedMultipleChoiceAnswer>

// An Answer as part of a Result, which includes the original submitted choice and,
// optionally, fields indicating if it's correct and the actual correct answer.
export type ResultAnswer = z.infer<typeof GradedAnswer>

// A graded Quiz submission.
export type Result = z.infer<typeof ResultSchema>

export type ResultFormat = 'full' | 'listing'
export type SingleResultType<FormatType> = FormatType extends 'full'
  ? Result
  : FormatType extends 'listing'
    ? ResultListing
    : never

export type ResultListType<FormatType> = FormatType extends 'full'
  ? Result[]
  : FormatType extends 'listing'
    ? ResultListing[]
    : never
