import React from 'react'
import userEvent from '@testing-library/user-event'

import { render, screen } from 'util/test-utils'

import TablePagination from './TablePagination'

type Props = React.ComponentProps<typeof TablePagination>

const renderPagination = (overrides: Partial<Props> = {}) => {
  const props: Props = {
    page: 1,
    pageCount: 3,
    onPageChange: vi.fn(),
    label: 'Quiz pages',
    ...overrides,
  }
  render(<TablePagination {...props} />)
  return props
}

describe('TablePagination', () => {
  it('shows disabled controls when there is only one page', async () => {
    const user = userEvent.setup()
    const { onPageChange } = renderPagination({ page: 1, pageCount: 1 })
    expect(
      screen.getByRole('navigation', { name: 'Quiz pages' })
    ).toBeInTheDocument()
    expect(screen.getByText('1')).toHaveAttribute('aria-current', 'page')
    expect(screen.queryByRole('button')).toBeNull()
    await user.click(screen.getByText('Previous'))
    await user.click(screen.getByText('Next'))
    expect(onPageChange).not.toHaveBeenCalled()
  })

  it('renders a labelled navigation with a button for each other page', () => {
    renderPagination({ page: 2, pageCount: 3 })
    expect(
      screen.getByRole('navigation', { name: 'Quiz pages' })
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '3' })).toBeInTheDocument()
  })

  it('marks the current page', () => {
    renderPagination({ page: 2, pageCount: 3 })
    expect(screen.getByText('2')).toHaveAttribute('aria-current', 'page')
    expect(screen.queryByRole('button', { name: /^2/ })).toBeNull()
  })

  it('calls onPageChange with the page clicked', async () => {
    const user = userEvent.setup()
    const { onPageChange } = renderPagination({ page: 1, pageCount: 3 })
    await user.click(screen.getByRole('button', { name: '3' }))
    expect(onPageChange).toHaveBeenCalledWith(3)
  })

  it('moves one page with the previous and next buttons', async () => {
    const user = userEvent.setup()
    const { onPageChange } = renderPagination({ page: 2, pageCount: 3 })
    await user.click(screen.getByRole('button', { name: /previous/i }))
    expect(onPageChange).toHaveBeenLastCalledWith(1)
    await user.click(screen.getByRole('button', { name: /next/i }))
    expect(onPageChange).toHaveBeenLastCalledWith(3)
  })

  it('disables previous on the first page and next on the last', async () => {
    const user = userEvent.setup()
    const { onPageChange } = renderPagination({ page: 1, pageCount: 2 })
    expect(screen.queryByRole('button', { name: /previous/i })).toBeNull()
    await user.click(screen.getByText('Previous'))
    expect(onPageChange).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: /next/i })).toBeInTheDocument()
  })

  it('shortens long page ranges around the current page', () => {
    renderPagination({ page: 10, pageCount: 20 })
    expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '9' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '11' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '20' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '5' })).toBeNull()
    expect(screen.queryByRole('button', { name: '15' })).toBeNull()
  })
})
