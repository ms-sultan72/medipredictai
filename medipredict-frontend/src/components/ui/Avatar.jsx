const STYLES = {
  md: 'size-10 text-sm bg-soft text-brand',
  lg: 'size-[68px] text-[22px] bg-navy text-mustard-bright shadow-[inset_0_0_0_2px_#E2B33C]',
}

// Round initials avatar. `lg` is the navy + mustard version used on profiles.
export default function Avatar({ initials, size = 'md' }) {
  return (
    <span className={`grid flex-none place-items-center rounded-full font-bold ${STYLES[size]}`} aria-hidden>
      {initials}
    </span>
  )
}
