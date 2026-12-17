import moment from 'moment'

import { validateQuiz } from './quiz-editor'

const future = () => moment().add(1, 'd').toISOString()
const past = () => moment().subtract(1, 'd').toISOString()

const validQuiz = () => ({
  title: 'My Quiz',
  isPublic: true,
  publishResults: true,
  showCorrectAnswers: true,
  expiration: future(),
  allowedUsers: [],
  questions: [
    { type: 'FillIn' as const, text: 'Question?', correctAnswer: 'Answer' },
    {
      type: 'MultipleChoice' as const,
      text: 'Pick one',
      correctAnswer: 0,
      answers: [{ text: 'A' }, { text: 'B' }],
    },
  ],
})

describe('validateQuiz', () => {
  it('accepts a valid new quiz', () => {
    expect(validateQuiz(validQuiz())).toBeNull()
  })

  it('ignores client-only ids on questions and answers', () => {
    const quiz = validQuiz()
    const withIds = {
      ...quiz,
      questions: quiz.questions.map((q) => ({ ...q, id: 'key' })),
    }
    expect(validateQuiz(withIds)).toBeNull()
  })

  it('reports the first message for each field with a problem', () => {
    const errors = validateQuiz({ ...validQuiz(), title: '', questions: [] })
    expect(errors?.fields).toEqual({
      title: "Title can't be empty",
      questions: 'There must be at least one question',
    })
  })

  it('reports the indexes of questions with problems, including their answers', () => {
    const quiz = validQuiz()
    const errors = validateQuiz({
      ...quiz,
      questions: [
        { type: 'FillIn', text: '', correctAnswer: 'Answer' },
        quiz.questions[0],
        {
          type: 'MultipleChoice',
          text: 'Pick one',
          correctAnswer: 0,
          answers: [{ text: 'A' }, { text: '' }],
        },
      ],
    })
    expect(errors?.questions).toEqual([0, 2])
  })

  it('rejects a new quiz whose expiration has passed', () => {
    const errors = validateQuiz({ ...validQuiz(), expiration: past() })
    expect(errors?.fields.expiration).toBe(
      'Expiration must be an ISO-8601 date and time in the future'
    )
  })

  it('accepts an edit whose expiration has passed', () => {
    expect(
      validateQuiz({ ...validQuiz(), expiration: past() }, 'quizid')
    ).toBeNull()
  })

  it('rejects allowed users that are not valid usernames', () => {
    const errors = validateQuiz({ ...validQuiz(), allowedUsers: ['no'] })
    expect(errors?.fields.allowedUsers).toBe(
      'Allowed users must be an array of usernames'
    )
  })
})
