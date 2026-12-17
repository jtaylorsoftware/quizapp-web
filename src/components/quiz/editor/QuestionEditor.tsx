import React from 'react'
import { Row, Col } from 'react-bootstrap'

import MultipleChoiceEditor from './MultipleChoice/QuestionEditor'
import FillInEditor from './Fillin/QuestionEditor'

import {
  EditorFillInQuestion,
  EditorMultipleChoiceQuestion,
  EditorQuestion,
} from './types'

type Props = {
  id: string
  label: string
  editing: boolean
  validate: boolean
  value: EditorQuestion
  onChange: (question: EditorQuestion) => void
  onRemove: () => void
}

const QuestionBody = (props: Props) => {
  const { value: question, ...rest } = props
  const { type } = question

  if (type === 'FillIn') {
    return <FillInEditor value={question as EditorFillInQuestion} {...rest} />
  } else {
    return (
      <MultipleChoiceEditor
        value={question as EditorMultipleChoiceQuestion}
        {...rest}
      />
    )
  }
}

const QuestionEditor = (props: Props) => {
  return (
    <>
      <Row className='mb-2'>
        <Col>
          <QuestionBody {...props} />
        </Col>
      </Row>
    </>
  )
}

export default QuestionEditor
