import React from 'react'
import { ListGroup } from 'react-bootstrap'
import { Link } from 'react-router-dom'

import { QuizListing } from 'api/models'

import Spinner from 'components/common/Spinner'
import QuizItem from './QuizItem'

type Props = {
  loading: boolean
  quizzes: QuizListing[]
  /** Called with a quiz's id after it was deleted. */
  onQuizDeleted?: (id: string) => void
}

/**
 * Displays a list of Quizzes created by the user with buttons to navigate
 * to the QuizEditor or full Quiz.
 */
const QuizList = ({ loading, quizzes, onQuizDeleted }: Props) => {
  return (
    <>
      <h3 className='mb-2'>Quizzes You Created:</h3>
      {loading ? (
        <Spinner />
      ) : (
        <>
          {quizzes.length === 0 && (
            <h6 className='mb-2'>You haven't made any quizzes!</h6>
          )}
          <Link
            to='/quizzes/create'
            className='btn btn-success btn-sm ms-auto mb-1'>
            Create A Quiz
          </Link>
          <ListGroup>
            {quizzes.map((quiz, index) => {
              return (
                <ListGroup.Item key={index}>
                  <QuizItem quiz={quiz} onDeleted={onQuizDeleted} />
                </ListGroup.Item>
              )
            })}
          </ListGroup>
        </>
      )}
    </>
  )
}

export default QuizList
