import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import Button from './Button'

// Small overlay window. Closes with the X, the Close button, Esc, or a click outside.
// Focus moves into the window when it opens and back to the trigger when it closes.
export default function Modal({ open, onClose, title, subtitle, children }) {
  const closeButton = useRef(null)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!open) return
    const trigger = document.activeElement
    closeButton.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onCloseRef.current()
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      trigger?.focus?.()
    }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-[rgb(8_20_19/0.45)] p-4" data-testid="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="modal-title" className="grid max-h-[calc(100%-32px)] w-full max-w-[560px] gap-[18px] overflow-auto rounded-2xl border border-mustard bg-card p-6 shadow-card">
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <h2 id="modal-title" className="heading-2">{title}</h2>
            {subtitle && <p className="text-[13px] text-muted">{subtitle}</p>}
          </div>
          <button ref={closeButton} type="button" aria-label="Close details" onClick={onClose} className="grid size-11 flex-none place-items-center rounded-xl bg-page">
            <X className="size-5" strokeWidth={1.9} aria-hidden />
          </button>
        </div>
        {children}
        <Button variant="secondary" onClick={onClose}>Close</Button>
      </div>
    </div>
  )
}
