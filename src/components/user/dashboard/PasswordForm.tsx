import React, { useCallback, useState } from 'react'
import { z } from 'zod'
import { Button, Col, Form, Row } from 'react-bootstrap'

import { useConfirmModal } from 'hooks'
import { Failure } from 'api/api-result'
import { changePasswordBody, MAX_PASSWORD_BYTES } from 'schemas/users'

type Props = {
  changePassword: (
    password: string,
    currentPassword: string
  ) => Promise<Failure | null>
}

/**
 * Displays and controls a form for the user to change their password.
 */
const PasswordForm = ({ changePassword }: Props) => {
  const [passwordInput, setPasswordInput] = useState({
    currentPassword: '',
    password: '',
    confirmPassword: '',
  })

  const { currentPassword, password, confirmPassword } = passwordInput

  const [isOpen, setIsOpen] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [currentPasswordError, setCurrentPasswordError] = useState<
    string | null
  >(null)

  const closeForm = () => {
    setPasswordInput({ currentPassword: '', password: '', confirmPassword: '' })
    setIsOpen(false)
    setFormError(null)
    setCurrentPasswordError(null)
  }

  const openForm = () => {
    setFormError(null)
    setCurrentPasswordError(null)
    setIsOpen(true)
  }

  const onConfirm = useCallback(() => {
    changePassword(password, currentPassword).then((apiError) => {
      if (apiError) {
        if (apiError.status === 403) {
          setCurrentPasswordError(
            apiError.errors[0]?.message ?? 'Current password is incorrect.'
          )
        } else {
          setFormError('Cannot change password at this time.')
        }
      } else {
        closeForm()
      }
    })
  }, [password, currentPassword, changePassword])

  const [Modal, , showModal] = useConfirmModal({
    header: 'Confirm Changes',
    body: 'Are you sure you want to change password?',
    onConfirm: onConfirm,
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.name === 'currentPassword') {
      setCurrentPasswordError(null)
    } else {
      setFormError('')
    }
    setPasswordInput({
      ...passwordInput,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!password || !confirmPassword) {
      setFormError('Please enter a password.')
      return
    }
    if (password !== confirmPassword) {
      setFormError('Passwords do not match.')
      return
    }
    const parsed = changePasswordBody.safeParse({ password, currentPassword })
    if (!parsed.success) {
      const { fieldErrors } = z.flattenError(parsed.error)
      setFormError(fieldErrors.password?.[0] ?? null)
      setCurrentPasswordError(fieldErrors.currentPassword?.[0] ?? null)
      return
    }
    showModal()
  }

  return (
    <>
      {!isOpen ? (
        <Row className='my-2'>
          <Col>
            <Button variant='info' size='sm' onClick={openForm}>
              Change Password
            </Button>
          </Col>
        </Row>
      ) : (
        <Form onSubmit={handleSubmit}>
          <Row>
            <Col>
              <Row className='my-2'>
                <Col>
                  <Form.Control
                    className={currentPasswordError ? ' is-invalid' : ''}
                    type='password'
                    placeholder='Current password'
                    name='currentPassword'
                    value={currentPassword}
                    onChange={handleChange}
                    maxLength={MAX_PASSWORD_BYTES}
                  />
                  {currentPasswordError ? (
                    <div className='invalid-feedback'>
                      {currentPasswordError}
                    </div>
                  ) : null}
                </Col>
              </Row>
              <Row className='my-2'>
                <Col>
                  <Form.Control
                    className={formError ? ' is-invalid' : ''}
                    type='password'
                    placeholder='New password'
                    name='password'
                    value={password}
                    onChange={handleChange}
                    minLength={8}
                    maxLength={MAX_PASSWORD_BYTES}
                  />
                </Col>
              </Row>
              <Row className='my-2'>
                <Col>
                  <Form.Control
                    className={formError ? ' is-invalid' : ''}
                    type='password'
                    placeholder='Confirm new password'
                    name='confirmPassword'
                    value={confirmPassword}
                    onChange={handleChange}
                    minLength={8}
                    maxLength={MAX_PASSWORD_BYTES}
                  />
                  {formError ? (
                    <div className='invalid-feedback'>{formError}</div>
                  ) : null}
                </Col>
              </Row>
              <Row className='my-2'>
                <Col>
                  <Button variant='secondary' size='sm' onClick={closeForm}>
                    Cancel
                  </Button>
                </Col>
              </Row>
              <Row className='my-2'>
                <Col>
                  <Button type='submit' variant='primary' size='sm'>
                    Change
                  </Button>
                </Col>
              </Row>
            </Col>
          </Row>
        </Form>
      )}
      {Modal}
    </>
  )
}

export default PasswordForm
