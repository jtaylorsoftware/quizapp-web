import React, { useCallback, useState } from 'react'
import { z } from 'zod'

import { useConfirmModal } from 'hooks'
import { Button, Form, Stack } from 'react-bootstrap'
import { Failure } from 'api/api-result'
import { changeEmailBody, MAX_PASSWORD_BYTES } from 'schemas/users'

type Props = {
  defaultValue: string
  changeEmail: (
    email: string,
    currentPassword: string
  ) => Promise<Failure | null>
}

/**
 * Displays and controls a form for the user to change their email.
 */
const EmailForm = ({ defaultValue, changeEmail }: Props) => {
  const [email, setEmail] = useState(defaultValue)
  const [currentPassword, setCurrentPassword] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [passwordError, setPasswordError] = useState<string | null>(null)

  const closeForm = useCallback(() => {
    setEmail(defaultValue)
    setCurrentPassword('')
    setIsOpen(false)
    setFormError(null)
    setPasswordError(null)
  }, [defaultValue])

  const openForm = () => {
    setFormError(null)
    setPasswordError(null)
    setIsOpen(true)
  }

  const onConfirm = useCallback(() => {
    changeEmail(email, currentPassword).then((apiError) => {
      if (apiError) {
        if (apiError.status === 409) {
          setFormError('Email already in use.')
        } else if (apiError.status === 403) {
          setPasswordError(
            apiError.errors[0]?.message ?? 'Current password is incorrect.'
          )
        } else {
          setFormError('Cannot change email at this time.')
        }
      } else {
        closeForm()
      }
    })
  }, [email, currentPassword, changeEmail, closeForm])

  const [Modal, , showModal] = useConfirmModal({
    header: 'Confirm Changes',
    body: 'Are you sure you want to change email?',
    onConfirm: onConfirm,
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormError('')
    setEmail(e.target.value)
  }

  const handleCurrentPasswordChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setPasswordError(null)
    setCurrentPassword(e.target.value)
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (email === defaultValue) {
      setFormError('You are already using this email.')
      return
    }
    const parsed = changeEmailBody.safeParse({ email, currentPassword })
    if (!parsed.success) {
      const { fieldErrors } = z.flattenError(parsed.error)
      setFormError(fieldErrors.email?.[0] ?? null)
      setPasswordError(fieldErrors.currentPassword?.[0] ?? null)
      return
    }
    showModal()
  }

  return (
    <>
      {!isOpen ? (
        <Button
          variant='info'
          size='sm'
          className='align-self-start'
          onClick={openForm}>
          Change Email
        </Button>
      ) : (
        <Form onSubmit={handleSubmit}>
          <Stack gap={2}>
            <Form.Control
              className={formError ? ' is-invalid' : ''}
              type='email'
              placeholder='New email'
              name='email'
              value={email}
              onChange={handleChange}
              required
            />
            {formError ? (
              <div className='invalid-feedback'>{formError}</div>
            ) : null}
            <Form.Control
              className={passwordError ? ' is-invalid' : ''}
              type='password'
              placeholder='Current password'
              name='currentPassword'
              value={currentPassword}
              onChange={handleCurrentPasswordChange}
              maxLength={MAX_PASSWORD_BYTES}
            />
            {passwordError ? (
              <div className='invalid-feedback'>{passwordError}</div>
            ) : null}
            <Stack direction='horizontal' gap={2}>
              <Button
                type='button'
                variant='secondary'
                size='sm'
                onClick={closeForm}>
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

export default EmailForm
