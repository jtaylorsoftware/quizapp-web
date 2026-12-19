import React from 'react'
import { Col, Container, Row } from 'react-bootstrap'

import { useAppSelector } from 'hooks'

import Spinner from 'components/common/Spinner'
import AccountSettings from './AccountSettings'

const colSize = {
  sm: 10,
  md: 8,
  lg: 7,
  xl: 6,
}

/**
 * Page where the signed-in user can change their email or password or delete
 * their account.
 */
const Profile = () => {
  const loading = useAppSelector((state) => state.user.loading)
  if (loading) {
    return <Spinner />
  }
  return (
    <div className='content'>
      <Container fluid className='dashboard'>
        <Row className='pt-1 mt-1'>
          <Col {...colSize} className='dashboard__block mx-auto'>
            <AccountSettings />
          </Col>
        </Row>
      </Container>
    </div>
  )
}

export default Profile
