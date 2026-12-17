import { validateResponses } from './quiz-answer'

describe('validateResponses', () => {
  it('accepts an answer for every question', () => {
    expect(
      validateResponses([
        { type: 'MultipleChoice', choice: 1 },
        { type: 'FillIn', answer: 'text' },
      ])
    ).toEqual([])
  })

  it('returns the indexes of unanswered questions', () => {
    expect(
      validateResponses([
        { type: 'MultipleChoice' },
        { type: 'FillIn', answer: 'text' },
        { type: 'FillIn' },
      ])
    ).toEqual([0, 2])
  })

  it('treats an empty fill-in answer as unanswered', () => {
    expect(validateResponses([{ type: 'FillIn', answer: '' }])).toEqual([0])
  })
})
