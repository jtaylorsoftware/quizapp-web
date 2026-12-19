import React, { useCallback } from 'react'
import { Stack } from 'react-bootstrap'

import {
  deleteUser,
  changeUserEmail,
  changeUserPassword,
} from 'store/user/thunks'
import { useAppDispatch, useAppSelector } from 'hooks'
import { MIN_PASSWORD_LEN } from 'schemas/users'

import PasswordForm from './PasswordForm'
import EmailForm from './EmailForm'
import DeleteButton from 'components/common/DeleteButton'

/**
 * Displays the Profile page's settings, one section each to change the user's
 * email or password or delete their account.
 */
const AccountSettings = () => {
  const dispatch = useAppDispatch()
  const { email } = useAppSelector((state) => state.user.user)!
  const changeEmail = useCallback(
    (email: string, currentPassword: string) =>
      dispatch(changeUserEmail(email, currentPassword)),
    [dispatch]
  )
  const changePassword = useCallback(
    (password: string, currentPassword: string) =>
      dispatch(changeUserPassword(password, currentPassword)),
    [dispatch]
  )
  return (
    <Stack gap={4}>
      <h3 className='mb-0'>Account Settings</h3>
      <Stack gap={2}>
        <h5 className='mb-0'>Email</h5>
        <p className='mb-0'>{email}</p>
        <EmailForm defaultValue={email} changeEmail={changeEmail} />
      </Stack>
      <Stack gap={2}>
        <h5 className='mb-0'>Password</h5>
        <p className='mb-0 text-muted'>
          Your password must be at least {MIN_PASSWORD_LEN} characters long.
          You'll need your current password to change it.
        </p>
        <PasswordForm changePassword={changePassword} />
      </Stack>
      <Stack gap={2}>
        <h5 className='mb-0'>Delete Account</h5>
        <p className='mb-0 text-muted'>
          Deleting your account is permanent and can't be undone.
        </p>
        <DeleteButton
          text='Delete Account'
          onClick={() => dispatch(deleteUser())}
          confirm={true}
          modalConfig={{
            header: 'Confirm Account Deletion',
            body: 'Are you sure you want to delete your account? This action is irreversible!',
            confirmText: 'Yes, delete my account.',
          }}
          className='align-self-start'
        />
      </Stack>
    </Stack>
  )
}

export default AccountSettings
