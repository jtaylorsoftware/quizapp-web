import React from 'react'
import { Button } from 'react-bootstrap'

import { useConfirmModal, ConfirmModalProps } from 'hooks'

type Props = {
  text: string
  onClick: () => void
  confirm?: boolean
  modalConfig?: Partial<ConfirmModalProps>
  className?: string
}

/**
 * A button for performing a delete action. If `confirm` is true, renders
 * a `ConfirmModal` to handle confirming the action.
 */
const DeleteButton = ({
  text,
  onClick,
  confirm,
  modalConfig,
  className,
}: Props) => {
  const config = modalConfig ?? {}
  config.onConfirm = onClick
  const [Modal, , showModal] = useConfirmModal(config)
  return (
    <>
      <Button
        variant='danger'
        size='sm'
        className={className}
        onClick={showModal}>
        {text}
      </Button>
      {confirm && Modal}
    </>
  )
}

export default DeleteButton
