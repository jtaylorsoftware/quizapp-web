import React from 'react'

export type Props = {
  index: number
  text: string
  selected: boolean
  correct: boolean
}

/**
 * Displays a single answer with appropriate border
 */
const Answer = ({ index, text, selected, correct }: Props) => {
  let border = ''

  if (correct) {
    border = 'answer--correct'
  } else if (selected) {
    border = 'answer--incorrect'
  }
  return (
    <p className={'answer answer__text py-1 mb-2 ' + border}>
      {index + 1}. {text}
    </p>
  )
}

export default Answer
