import {
  FormQuestion,
  Question,
  Quiz,
  QuizForm,
  QuizListing,
  Result,
  ResultListing,
} from 'api/models'
import moment from 'moment'
import { AuthState } from 'store/auth/types'
import { UserState } from 'store/user/types'

const now = moment().toISOString()
const expiration = moment(now).add(1, 'd').toISOString()

const id = (t: string, n: number) => `${t}-id-${n}`
const userid = (n: number) => id('user', n)
const quizid = (n: number) => id('quiz', n)
const resultid = (n: number) => id('result', n)

const username = (n: number) => `username-${n}`

export const auth: AuthState = {
  token: '',
  isAuthenticated: false,
}

export const user: UserState = {
  loading: false,
  error: null,
  user: {
    id: userid(0),
    date: now,
    username: username(0),
    email: 'email@email.com',
    role: 'student',
    quizzes: [quizid(0)],
    results: [],
  },
}

export const quiz: QuizForm = {
  id: quizid(0),
  date: now,
  user: username(0),
  title: 'quiz0',
  expiration: expiration,
  publishResults: true,
  questions: [
    {
      type: 'MultipleChoice',
      text: 'Q1',
      answers: [{ text: 'A1' }, { text: 'A2' }],
    } as FormQuestion,
  ],
}

export const scoredQuiz: Quiz = {
  id: quizid(0),
  date: now,
  user: username(0),
  title: 'quiz0',
  expiration: expiration,
  publishResults: true,
  showCorrectAnswers: true,
  allowedUsers: [],
  isPublic: true,
  allowMultipleResponses: false,
  resultsCount: 1,
  questionCount: 1,
  questions: [
    {
      type: 'MultipleChoice',
      text: 'Q1',
      correctAnswer: 0,
      answers: [{ text: 'A1' }, { text: 'A2' }],
    },
  ],
}

export const quizResults: ResultListing[] = [
  {
    id: resultid(0),
    date: now,
    user: userid(1),
    quiz: quizid(0),
    quizOwner: userid(0),
    quizTitle: 'quiz0',
    ownerUsername: username(0),
    score: 0,
    username: username(1),
  },
]

export const result: Result = {
  id: resultid(0),
  date: now,
  user: userid(1),
  quiz: quizid(0),
  quizOwner: userid(0),
  answers: [
    { type: 'MultipleChoice', choice: 0, isCorrect: false, correctAnswer: 1 },
  ],
  score: 0,
  quizTitle: 'quiz0',
  ownerUsername: username(0),
  username: username(1),
}

export const quizzes: QuizListing[] = [
  {
    id: quizid(0),
    user: userid(0),
    title: 'quiz0',
    date: now,
    expiration: expiration,
    questionCount: 1,
    resultsCount: 1,
    isPublic: true,
    showCorrectAnswers: true,
    allowMultipleResponses: false,
    publishResults: true,
  },
]
