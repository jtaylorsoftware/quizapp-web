import React, { useEffect } from 'react'
import { Col, Container, Row } from 'react-bootstrap'

import { useAppDispatch } from 'hooks'
import { createAlert } from 'store/alerts/thunks'
import { Page } from 'api/models'
import { Failure } from 'api/api-result'

import { countPages } from './TableFooter'

/** Most quizzes or results shown on one page of a table. */
export const PAGE_SIZE = 10

const colSize = {
  xs: 12,
  xl: 11,
  xxl: 10,
}

type Props = {
  /** The last page that loaded. */
  data?: Page<unknown>
  /** Why the last load failed, or null once a load succeeds. */
  error?: Failure | null
  /** The 1-based page number the URL names. */
  page: number
  /** Puts another page in the URL. */
  onPageChange: (page: number) => void
  /** Alert shown when a page fails to load. */
  errorMessage: string
  /** The table showing the page. */
  children: React.ReactNode
}

/**
 * Lays out a page showing one of the user's lists as a paged table. Alerts
 * when a page fails to load, and moves back to the last page when the URL
 * names one past the end.
 */
const ListPage = ({
  data,
  error,
  page,
  onPageChange,
  errorMessage,
  children,
}: Props) => {
  const dispatch = useAppDispatch()

  // Each failed load gives a new error, so this alerts once per failure rather
  // than on every render. The table keeps showing the last page that loaded.
  useEffect(() => {
    if (error == null) {
      return
    }
    dispatch(createAlert({ msg: errorMessage, type: 'danger' }))
  }, [error, errorMessage, dispatch])

  // A page can end up past the last one, such as after deleting the only quiz
  // on it, so move back to the last page that has items.
  useEffect(() => {
    if (data != null && data.total > 0 && page > countPages(data)) {
      onPageChange(countPages(data))
    }
  }, [data, page, onPageChange])

  return (
    <div className='content'>
      <Container fluid className='dashboard'>
        <Row className='pt-1 mt-1'>
          <Col {...colSize} className='dashboard__block mx-auto'>
            {children}
          </Col>
        </Row>
      </Container>
    </div>
  )
}

export default ListPage
