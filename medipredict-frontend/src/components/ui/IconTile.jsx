const TONES = {
  blue: 'bg-soft text-brand',
  mustard: 'bg-mustard-soft text-mustard-ink',
  dark: 'bg-navy text-mustard-bright',
}

const SIZES = { sm: 'size-[38px] rounded-[10px]', md: 'size-11 rounded-xl', lg: 'size-[52px] rounded-xl', xl: 'size-14 rounded-2xl' }

// Rounded square holding an icon (used on cards, tables and lists).
export default function IconTile({ icon: Icon, tone = 'blue', size = 'md' }) {
  return (
    <span className={`grid flex-none place-items-center ${TONES[tone]} ${SIZES[size]}`}>
      <Icon className={size === 'xl' ? 'size-6' : 'size-5'} strokeWidth={1.9} aria-hidden />
    </span>
  )
}
