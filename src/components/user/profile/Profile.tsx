import React from 'react'
import { Col, Container, Row } from 'react-bootstrap'

import { useAppSelector } from 'hooks'

import Spinner from 'components/common/Spinner'
import UserInfo from './UserInfo'

const colSize = {
  sm: 10,
  md: 8,
  lg: 7,
  xl: 6,
}

/**
 * Page showing the signed-in user's account info, where they can change their
 * email or password or delete their account.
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
            <UserInfo />
          </Col>
        </Row>
      </Container>
    </div>
  )
}

export default Profile
