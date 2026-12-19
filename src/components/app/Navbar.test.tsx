import React from 'react'
import userEvent from '@testing-library/user-event'

import { render, screen } from 'util/test-utils'

import Navbar from './Navbar'

import { logout } from 'store/user/thunks'
import { RootState } from 'store/store'

vi.mock('store/user/thunks')

describe('Navbar', () => {
  const logoutMock = vi.mocked(logout)

  it('renders without crashing', () => {
    const mockStore = {
      alerts: [],
      auth: {
        token: '',
        isAuthenticated: false,
      },
    }

    render(<Navbar />, mockStore)
  })

  it('contains a link to home', () => {
    const mockStore = {
      alerts: [],
      auth: {
        token: '',
        isAuthenticated: false,
      },
    }

    render(<Navbar />, mockStore)
    expect(screen.queryByText('QuizNow')).not.toBeNull()
  })

  it('does not display links for unauthenticated users', () => {
    const mockStore = {
      alerts: [],
      auth: {
        token: '',
        isAuthenticated: false,
      },
    }

    render(<Navbar />, mockStore)
    expect(screen.queryByText('Create')).toBeNull()
    expect(screen.queryByText('Dashboard')).toBeNull()
    expect(screen.queryByText('Profile')).toBeNull()
    expect(screen.queryByText('Logout')).toBeNull()
  })

  it('displays links for authenticated users with teacher role', () => {
    const mockStore: Partial<RootState> = {
      alerts: [],
      auth: {
        token: '',
        isAuthenticated: true,
      },
      user: {
        loading: false,
        user: {
          id: '',
          createdAt: '',
          username: '',
          email: '',
          role: 'teacher',
        },
        error: null,
      },
    }

    render(<Navbar />, mockStore)
    expect(screen.queryByText('Create')).not.toBeNull()
    expect(screen.queryByText('Dashboard')).not.toBeNull()
    expect(screen.getByRole('link', { name: 'Quizzes' })).toHaveAttribute(
      'href',
      '/quizzes'
    )
    expect(screen.queryByRole('link', { name: 'Results' })).toBeNull()
    expect(screen.queryByText('Profile')).not.toBeNull()
    expect(screen.queryByText('Logout')).not.toBeNull()
  })

  it('displays links for authenticated users with student role', () => {
    const mockStore: Partial<RootState> = {
      alerts: [],
      auth: {
        token: '',
        isAuthenticated: true,
      },
      user: {
        loading: false,
        user: {
          id: '',
          createdAt: '',
          username: '',
          email: '',
          role: 'student',
        },
        error: null,
      },
    }

    render(<Navbar />, mockStore)
    expect(screen.queryByText('Create')).toBeNull()
    expect(screen.queryByText('Dashboard')).not.toBeNull()
    expect(screen.getByRole('link', { name: 'Results' })).toHaveAttribute(
      'href',
      '/results'
    )
    expect(screen.queryByRole('link', { name: 'Quizzes' })).toBeNull()
    expect(screen.queryByText('Profile')).not.toBeNull()
    expect(screen.queryByText('Logout')).not.toBeNull()
  })

  it('links Profile to the profile page inside the collapsing menu', () => {
    const mockStore = {
      alerts: [],
      auth: {
        token: '',
        isAuthenticated: true,
      },
    }

    render(<Navbar />, mockStore)
    const profileLink = screen.getByRole('link', { name: 'Profile' })
    expect(profileLink).toHaveAttribute('href', '/profile')
    const toggle = screen.getByRole('button', { name: /toggle navigation/i })
    const menu = document.getElementById(toggle.getAttribute('aria-controls')!)
    expect(menu).toContainElement(profileLink)
  })

  it('calls the logout function when logout is clicked', async () => {
    const mockStore = {
      alerts: [],
      auth: {
        token: '',
        isAuthenticated: true,
      },
    }

    render(<Navbar />, mockStore)

    logoutMock.mockReturnValueOnce((dispatch) => {})
    const user = userEvent.setup()

    const logoutBtn = screen.getByText('Logout')
    await user.click(logoutBtn)
    expect(logoutMock).toHaveBeenCalledTimes(1)
  })
})
