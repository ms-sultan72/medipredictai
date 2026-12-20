import { useLayoutEffect, useRef, useState } from 'react'

// Accessible tabs with a sliding mustard underline. Left/right arrow keys switch tabs.
export default function Tabs({ tabs, value, onChange, label }) {
  const listRef = useRef(null)
  const [bar, setBar] = useState({ left: 0, width: 0 })

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const update = () => {
      const active = list.querySelector(`[data-tab="${value}"]`)
      if (active) setBar({ left: active.offsetLeft, width: active.offsetWidth })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(list)
    return () => observer.disconnect()
  }, [value])

  function onKeyDown(e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const i = tabs.findIndex((t) => t.id === value)
    const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]
    onChange(next.id)
    requestAnimationFrame(() => listRef.current?.querySelector(`[data-tab="${next.id}"]`)?.focus())
  }

  return (
    <div ref={listRef} role="tablist" aria-label={label} onKeyDown={onKeyDown} className="relative flex gap-1 overflow-x-auto border-b border-line">
      {tabs.map(({ id, label: text, icon: Icon }) => {
        const on = id === value
        return (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            data-tab={id}
            aria-selected={on}
            aria-controls={`panel-${id}`}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(id)}
            className={`flex min-h-[46px] items-center gap-2 rounded-t-[10px] px-[18px] text-[15px] font-semibold whitespace-nowrap hover:bg-soft ${
              on ? 'text-brand' : 'text-muted hover:text-ink'
            }`}
          >
            {Icon && <Icon className="size-5" strokeWidth={1.9} aria-hidden />}
            {text}
          </button>
        )
      })}
      <span aria-hidden className="absolute bottom-0 h-[3px] rounded-full bg-mustard transition-all duration-300" style={{ left: bar.left, width: bar.width }} />
    </div>
  )
}

export function TabPanel({ id, children }) {
  return (
    <div role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} className="grid animate-fadeup gap-5">
      {children}
    </div>
  )
}
