import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface Props<T extends string> {
  label: string
  value: T | null
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  placeholder?: string
  className?: string
  id?: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}

/** The shared one-of-many picker: a list of options with a visible or spoken label. */
export function SimpleSelect<T extends string>({ label, value, options, onChange, placeholder = 'Select', className = '', ...trigger }: Props<T>) {
  return (
    <Select items={options} value={value} onValueChange={(next) => { if (next !== null) onChange(next as T) }}>
      <SelectTrigger aria-label={label} className={`min-w-44 bg-card font-semibold ${className}`} {...trigger}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
      </SelectContent>
    </Select>
  )
}
