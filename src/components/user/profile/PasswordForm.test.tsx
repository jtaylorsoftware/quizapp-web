import React from 'react'
import userEvent, { type UserEvent } from '@testing-library/user-event'

import { render, screen, waitFor, within } from 'util/test-utils'

import { Failure } from 'api/api-result'
import PasswordForm from './PasswordForm'

describe('PasswordForm', () => {
  const mockChangeUserPassword = vi.fn(
    async (
      password: string,
      currentPassword: string
    ): Promise<Failure | null> => {
      return null
    }
  )

  beforeEach(() => {
    mockChangeUserPassword.mockClear()
  })

  const renderForm = () =>
    render(<PasswordForm changePassword={mockChangeUserPassword} />)

  it('renders without crashing', () => {
    renderForm()
  })

  it('opens the form when the change button is clicked', async () => {
    const user = userEvent.setup()
    renderForm()
    await openForm(user)
    expect(getPasswordInput()).not.toBeNull()
  })

  it('closes the form when the cancel button is clicked', async () => {
    const user = userEvent.setup()
    renderForm()
    await openForm(user)
    await cancel(user)
    expect(getPasswordInput()).toBeNull()
  })

  it('closes the form when the cancel button is clicked', async () => {
    const user = userEvent.setup()
    renderForm()
    await openForm(user)
    const cancelBtn = screen.getByText('Cancel')
    await user.click(cancelBtn)
    expect(getPasswordInput()).toBeNull()
  })

  it('shows an error if passwords do not match', async () => {
    const user = userEvent.setup()
    renderForm()
    await openForm(user)
    await fillOutForm(user, newPassword, newPassword + 'foo')
    await submit(user)
    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument()
  })

  it('shows an error if first password input is empty', async () => {
    const user = userEvent.setup()
    renderForm()
    await openForm(user)
    await fillOutForm(user, '', newPassword)
    await submit(user)
    expect(screen.getByText(/please enter a password/i)).toBeInTheDocument()
  })

  it('shows an error if confirmation input is empty', async () => {
    const user = userEvent.setup()
    renderForm()
    await openForm(user)
    await fillOutForm(user, newPassword, '')
    await submit(user)
    expect(screen.queryByText(/please enter a password/i)).toBeInTheDocument()
  })

  it('opens the confirmation modal if passwords match and the current password is entered', async () => {
    const user = userEvent.setup()
    renderForm()
    await openForm(user)
    await fillOutForm(user, newPassword, newPassword, currentPassword)
    await submit(user)
    expect(screen.queryByRole('dialog')).toBeInTheDocument()
  })

  it('calls changeUserPassword with the new and current passwords when modal is confirmed', async () => {
    const user = userEvent.setup()
    renderForm()
    await openForm(user)
    await fillOutForm(user, newPassword, newPassword, currentPassword)
    await submit(user)
    await confirm(user)
    await waitFor(() =>
      expect(mockChangeUserPassword).toHaveBeenCalledWith(
        newPassword,
        currentPassword
      )
    )
  })

  it('asks for the current password without opening the modal when it is empty', async () => {
    const user = userEvent.setup()
    renderForm()
    await openForm(user)
    await fillOutForm(user, newPassword, newPassword)
    await submit(user)
    expect(
      screen.queryByText('Please enter your current password.')
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(mockChangeUserPassword).not.toHaveBeenCalled()
  })

  it('shows an error for a new password that is too short without opening the modal', async () => {
    const user = userEvent.setup()
    renderForm()
    await openForm(user)
    await fillOutForm(user, 'short', 'short', currentPassword)
    await submit(user)
    expect(
      screen.queryByText(/Password field must be at least 8 characters/)
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('shows the error on the current password when the API rejects it', async () => {
    mockChangeUserPassword.mockResolvedValueOnce(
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
    await fillOutForm(user, newPassword, newPassword, 'wrongpassword')
    await submit(user)
    await confirm(user)
    expect(
      await screen.findByText('Current password is incorrect.')
    ).toBeInTheDocument()
  })
})

const newPassword = 'password'
const currentPassword = 'oldpassword'

const openForm = async (user: UserEvent) => {
  await user.click(screen.getByText('Change Password'))
}

const getPasswordInput = () => {
  return screen.queryByPlaceholderText('New password')
}

const changePasswordInput = async (user: UserEvent, password: string) => {
  const input = screen.getByPlaceholderText('New password')
  await user.clear(input)
  if (password) {
    await user.type(input, password)
  }
}

const changeConfirmInput = async (user: UserEvent, password: string) => {
  const input = screen.getByPlaceholderText('Confirm new password')
  await user.clear(input)
  if (password) {
    await user.type(input, password)
  }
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

const fillOutForm = async (
  user: UserEvent,
  password: string,
  confirmPassword: string,
  current = ''
) => {
  if (current) {
    await user.type(screen.getByPlaceholderText('Current password'), current)
  }
  await changePasswordInput(user, password)
  await changeConfirmInput(user, confirmPassword)
}
