import React, { useState } from 'react'
import { Form, Stack } from 'react-bootstrap'

type Props = {
  id: string
  defaultValue: string
  validate: boolean
  onChange: (text: string) => void
}

const QuestionText = ({ id, defaultValue, validate, onChange }: Props) => {
  const [text, setText] = useState(defaultValue)
  const isInvalid = validate && text.length === 0
  return (
    <Stack className='mb-2'>
      <Form.Control
        type='text'
        className={isInvalid ? ' is-invalid' : ''}
        id={id}
        onChange={(e) => {
          setText(e.target.value)
        }}
        onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
          const text = e.target.value
          setText(text)
          onChange(text)
        }}
        value={text}
        placeholder={'Question prompt...'}
        minLength={1}
      />
      {isInvalid ? (
        <div className='invalid-feedback'>
          Please enter at least one character.
        </div>
      ) : null}
    </Stack>
  )
}

export default QuestionText
