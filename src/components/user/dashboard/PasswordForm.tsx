import React, { useCallback, useState } from 'react'
import { Button, Form, Stack } from 'react-bootstrap'

import { useConfirmModal } from 'hooks'
import { Failure } from 'api/result'

type Props = {
  changePassword: (password: string) => Promise<Failure | null>
}

/**
 * Displays and controls a form for the user to change their password.
 */
const PasswordForm = ({ changePassword }: Props) => {
  const [passwordInput, setPasswordInput] = useState({
    password: '',
    confirmPassword: '',
  })

  const { password, confirmPassword } = passwordInput

  const [isOpen, setIsOpen] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const closeForm = () => {
    setPasswordInput({ password: '', confirmPassword: '' })
    setIsOpen(false)
    setFormError(null)
  }

  const openForm = () => {
    setFormError(null)
    setIsOpen(true)
  }

  const onConfirm = useCallback(() => {
    changePassword(password).then((apiError) => {
      if (apiError) {
        setFormError('Cannot change password at this time.')
      } else {
        closeForm()
      }
    })
  }, [password, changePassword])

  const [Modal, , showModal] = useConfirmModal({
    header: 'Confirm Changes',
    body: 'Are you sure you want to change password?',
    onConfirm: onConfirm,
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormError('')
    setPasswordInput({
      ...passwordInput,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (password && confirmPassword) {
      if (password === confirmPassword) {
        showModal()
      } else {
        setFormError('Passwords do not match.')
      }
    } else {
      setFormError('Please enter a password.')
    }
  }

  return (
    <>
      {!isOpen ? (
        <Button
          variant='info'
          size='sm'
          className='align-self-start'
          onClick={openForm}>
          Change Password
        </Button>
      ) : (
        <Form onSubmit={handleSubmit}>
          <Stack gap={2}>
            <Form.Control
              className={formError ? ' is-invalid' : ''}
              type='password'
              placeholder='New password'
              name='password'
              value={password}
              onChange={handleChange}
              minLength={8}
              maxLength={20}
            />
            <Form.Control
              className={formError ? ' is-invalid' : ''}
              type='password'
              placeholder='Confirm new password'
              name='confirmPassword'
              value={confirmPassword}
              onChange={handleChange}
              minLength={8}
              maxLength={20}
            />
            {formError ? (
              <div className='invalid-feedback'>{formError}</div>
            ) : null}
            <Stack direction='horizontal' gap={2}>
              <Button variant='secondary' size='sm' onClick={closeForm}>
                Cancel
              </Button>
              <Button type='submit' variant='primary' size='sm'>
                Change
              </Button>
            </Stack>
          </Stack>
        </Form>
      )}
      {Modal}
    </>
  )
}

export default PasswordForm
