import { RotateCw, TriangleAlert } from 'lucide-react'
import Button from './Button'

// Shown when data or a prediction could not be loaded. `onRetry` adds a Try again button.
export default function ErrorState({ title = 'Something went wrong', message, onRetry, id }) {
  return (
    <div role="alert" id={id} className="grid justify-items-center gap-2 rounded-2xl border border-line bg-card px-5 py-8 text-center">
      <span className="grid size-11 place-items-center rounded-xl bg-bad-bg text-bad">
        <TriangleAlert className="size-5" strokeWidth={1.9} aria-hidden />
      </span>
      <p className="font-semibold">{title}</p>
      {message && <p className="max-w-md text-sm text-muted">{message}</p>}
      {onRetry && (
        <Button variant="secondary" size="sm" icon={RotateCw} onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}
