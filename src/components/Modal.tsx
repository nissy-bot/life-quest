import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close?: () => void
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    d?.showModal()
    return () => d?.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close?.()
      }}
      aria-label={title}
    >
      <div className="modal-head">
        <h2>{title}</h2>
        {close && (
          <button className="icon-btn" aria-label="閉じる" onClick={close}>
            <X />
          </button>
        )}
      </div>
      {children}
    </dialog>
  )
}
