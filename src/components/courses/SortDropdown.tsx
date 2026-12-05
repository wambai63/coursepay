import { Select } from '@/components/ui/Field'
import { sortOptions, type SortId } from '@/lib/classes'

export function SortDropdown({ value, onChange }: { value: SortId; onChange: (v: SortId) => void }) {
  return (
    <Select
      label="Sort classes"
      hideLabel
      value={value}
      onChange={(e) => onChange(e.target.value as SortId)}
      options={sortOptions.map((o) => ({ value: o.id, label: o.label }))}
      className="h-11 rounded-full text-sm font-semibold"
      containerClassName="w-52 max-sm:w-full"
    />
  )
}
