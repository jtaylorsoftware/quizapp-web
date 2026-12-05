import React, { useCallback, useState } from 'react'

import { useConfirmModal } from 'hooks'
import { Button, Form, Stack } from 'react-bootstrap'
import { Failure } from 'api/result'

type Props = {
  defaultValue: string
  changeEmail: (email: string) => Promise<Failure | null>
}

/**
 * Displays and controls a form for the user to change their email.
 */
const EmailForm = ({ defaultValue, changeEmail }: Props) => {
  const [email, setEmail] = useState(defaultValue)
  const [isOpen, setIsOpen] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const closeForm = useCallback(() => {
    setEmail(defaultValue)
    setIsOpen(false)
    setFormError(null)
  }, [defaultValue])

  const openForm = () => {
    setFormError(null)
    setIsOpen(true)
  }

  const onConfirm = useCallback(() => {
    changeEmail(email).then((apiError) => {
      if (apiError) {
        if (apiError.status === 409) {
          setFormError('Email already in use.')
        } else {
          setFormError('Cannot change email at this time.')
        }
      } else {
        closeForm()
      }
    })
  }, [email, changeEmail, closeForm])

  const [Modal, , showModal] = useConfirmModal({
    header: 'Confirm Changes',
    body: 'Are you sure you want to change email?',
    onConfirm: onConfirm,
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormError('')
    setEmail(e.target.value)
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (email !== defaultValue) {
      showModal()
    } else {
      setFormError('You are already using this email.')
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
