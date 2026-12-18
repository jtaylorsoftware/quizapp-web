import React from 'react'
import userEvent, { type UserEvent } from '@testing-library/user-event'

import { render, screen, waitFor, within } from 'util/test-utils'

import { Failure } from 'api/api-result'
import EmailForm from './EmailForm'

describe('EmailForm', () => {
  const mockChangeUserEmail = vi.fn(
    async (email: string, currentPassword: string): Promise<Failure | null> => {
      return null
    }
  )

  beforeEach(() => {
    mockChangeUserEmail.mockClear()
  })

  const renderForm = () => {
    render(
      <EmailForm
        defaultValue={initialEmail}
        changeEmail={mockChangeUserEmail}
      />
    )
  }
  it('renders without crashing', () => {
    renderForm()
  })

  it('opens the form when the change button is clicked', async () => {
    const user = userEvent.setup()
    renderForm()
    expect(getEmailInput()).toBeNull()
    await openForm(user)
    expect(getEmailInput()).not.toBeNull()
  })

  it('closes the form when the cancel button is clicked', async () => {
    const user = userEvent.setup()
    renderForm()
    await openForm(user)
    await cancel(user)
    expect(getEmailInput()).toBeNull()
  })

  it('shows an error if submitting current email', async () => {
    const user = userEvent.setup()
    renderForm()
    await openForm(user)
    await changeEmailInput(user, initialEmail)
    await submit(user)
    expect(
      screen.queryByText(/You are already using this email/)
    ).toBeInTheDocument()
  })

  it('opens the confirmation modal if a new email and the current password are submitted', async () => {
    const user = userEvent.setup()
    renderForm()
    await openForm(user)
    await changeEmailInput(user, 'foo' + initialEmail)
    await typeCurrentPassword(user, 'password')
    await submit(user)
    expect(screen.queryByRole('dialog')).toBeInTheDocument()
  })

  it('calls changeUserEmail with the new email and current password when modal is confirmed', async () => {
    const user = userEvent.setup()
    renderForm()
    await openForm(user)
    await changeEmailInput(user, 'foo' + initialEmail)
    await typeCurrentPassword(user, 'password')
    await submit(user)
    await confirm(user)
    await waitFor(() =>
      expect(mockChangeUserEmail).toHaveBeenCalledWith(
        'foo' + initialEmail,
        'password'
      )
    )
  })

  it('asks for the current password without opening the modal when it is empty', async () => {
    const user = userEvent.setup()
    renderForm()
    await openForm(user)
    await changeEmailInput(user, 'foo' + initialEmail)
    await submit(user)
    expect(
      screen.queryByText('Please enter your current password.')
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(mockChangeUserEmail).not.toHaveBeenCalled()
  })

  it('shows an error for an email the API would reject without opening the modal', async () => {
    const user = userEvent.setup()
    renderForm()
    await openForm(user)
    await changeEmailInput(user, 'user@localhost')
    await typeCurrentPassword(user, 'password')
    await submit(user)
    expect(
      screen.queryByText('Email field must be in the form of a valid email')
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('shows the error on the current password when the API rejects it', async () => {
    mockChangeUserEmail.mockResolvedValueOnce(
      new Failure(403, [
        {
          field: 'currentPassword',
          message: 'Current password is incorrect.',
        },
      ])
    )
    const user = userEvent.setup()
    renderForm()
    await openForm(user)
    await changeEmailInput(user, 'foo' + initialEmail)
    await typeCurrentPassword(user, 'wrongpassword')
    await submit(user)
    await confirm(user)
    expect(
      await screen.findByText('Current password is incorrect.')
    ).toBeInTheDocument()
  })
})

const initialEmail = 'user@email.com'

const openForm = async (user: UserEvent) => {
  await user.click(screen.getByText('Change Email'))
}

const getEmailInput = () => {
  return screen.queryByPlaceholderText('New email') as Element
}

const changeEmailInput = async (user: UserEvent, email: string) => {
  const input = screen.getByPlaceholderText('New email')
  await user.clear(input)
  await user.type(input, email)
}

const typeCurrentPassword = async (user: UserEvent, password: string) => {
  await user.type(screen.getByPlaceholderText('Current password'), password)
}

const cancel = async (user: UserEvent) => {
  await user.click(screen.getByText('Cancel'))
}

const submit = async (user: UserEvent) => {
  await user.click(screen.getByText('Change'))
}

const confirm = async (user: UserEvent) => {
  const { getByText } = within(screen.getByRole('dialog'))
  await user.click(getByText('Confirm'))
}
