// White rounded card with a soft mustard outline and shadow.
// `accent` gives it the stronger mustard border (used for the risk results panel).
export default function Card({ as: Tag = 'section', accent = false, className = '', children, ...props }) {
  return (
    <Tag className={`rounded-2xl border bg-card shadow-card ${accent ? 'border-mustard' : 'border-edge'} ${className}`} {...props}>
      {children}
    </Tag>
  )
}
