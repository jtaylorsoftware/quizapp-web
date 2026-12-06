import React from 'react'
import { Button, Col, Row } from 'react-bootstrap'

export type DeleteButtonProps = {
  index: number
  editing: boolean
  onRemove: (index: number) => void
}

const QuestionDeleteButton = ({
  index,
  onRemove,
  editing,
}: DeleteButtonProps) => {
  return (
    <Button
      variant='outline-danger'
      size='sm'
      onClick={() => {
        onRemove(index)
      }}
      disabled={editing}>
      Delete Question
    </Button>
  )
}

export default QuestionDeleteButton
