import React, { memo } from 'react'

type Props = {
  value: number
}

const CorrectAnswerDisplay = ({ value }: Props) => {
  return (
    <div className='px-2 mb-2'>
      <h6 className='mb-0'>Correct Answer: {value}</h6>
      <small className='d-block text-muted'>
        Click an answer's radio box to change the correct answer
      </small>
    </div>
  )
}

export default memo(CorrectAnswerDisplay)
