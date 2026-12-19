import React from 'react'
import { Stack } from 'react-bootstrap'

import { dateToLongLocaleString } from 'util/date'
import { useAppSelector } from 'hooks'

/**
 * Displays the user's account info on the Dashboard: their username, email,
 * when they joined and their role.
 */
const UserInfo = () => {
  const user = useAppSelector((state) => state.user.user)
  const { username, email, createdAt, role } = user!
  return (
    <Stack gap={1}>
      <h1 className='mb-0'>
        Hello, <span>{username}</span>
      </h1>
      <h4 className='mb-0'>
        Email: <span>{email}</span>
      </h4>
      <h4 className='mb-0'>
        Joined: <span>{dateToLongLocaleString(createdAt)}</span>
      </h4>
      <h4 className='mb-0'>
        Role: <span>{role}</span>
      </h4>
    </Stack>
  )
}

export default UserInfo
