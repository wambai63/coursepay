import { useEffect, useState } from 'react'
import { Search, X } from 'lucide-react'

/**
 * Results update as you type. Local state keeps typing instant while the URL
 * (and therefore the result list) follows on the next frame.
 */
export function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value)

  useEffect(() => setText(value), [value])

  useEffect(() => {
    if (text === value) return
    const id = window.setTimeout(() => onChange(text), 120)
    return () => window.clearTimeout(id)
  }, [text, value, onChange])

  return (
    <div role="search" className="relative">
      <label htmlFor="class-search" className="sr-only">
        Search classes
      </label>
      <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
      <input
        id="class-search"
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search classes, subjects, instructors"
        autoComplete="off"
        enterKeyHint="search"
        className="h-14 w-full rounded-full bg-white pl-13 pr-12 text-base text-ink ring-1 ring-inset ring-line transition-shadow duration-200 placeholder:text-muted/80 hover:ring-brand/30 focus:outline-none focus:ring-2 focus:ring-brand [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <button
          type="button"
          onClick={() => {
            setText('')
            onChange('')
          }}
          className="pressable absolute right-2.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-lavender hover:text-ink-heading"
          aria-label="Clear search"
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </div>
  )
}
