import React from 'react'

export type Props = {
  text: string
  correct: boolean
}

const Answer = ({ text, correct }: Props) => {
  let border = ''

  if (correct) {
    border = 'answer--correct'
  } else {
    border = 'answer--incorrect'
  }

  return (
    <p className={'answer answer__text py-1 mb-2 ' + border}>
      Your answer: {text}
    </p>
  )
}

export default Answer
