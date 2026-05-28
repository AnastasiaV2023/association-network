import * as React from "react"
import { cn } from "./utils"
import { Check, ChevronDown, X } from "lucide-react"
import { Badge } from "./badge"

interface MultiSelectOption {
  value: string
  label: string
}

interface MultiSelectProps {
  options: MultiSelectOption[]
  selected: string[]
  onChange: (selected: string[]) => void
  placeholder: string
  className?: string
}

export function MultiSelect({ 
  options, 
  selected, 
  onChange, 
  placeholder,
  className 
}: MultiSelectProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const toggleOption = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter(v => v !== value))
    } else {
      onChange([...selected, value])
    }
  }

  const clearAll = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange([])
  }

  const selectedLabels = options
    .filter(opt => selected.includes(opt.value))
    .map(opt => opt.label)

  return (
    <div ref={ref} className={cn("relative", className)}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "min-h-[48px] px-3 py-2 rounded-xl border-2 cursor-pointer",
          "flex items-center gap-2 flex-wrap",
          "border-emerald-300 bg-emerald-50/30",
          "hover:border-emerald-400 hover:bg-emerald-50/50 transition-colors",
          isOpen && "border-emerald-500 ring-2 ring-emerald-200 bg-emerald-50"
        )}
      >
        {selected.length === 0 ? (
          <span className="text-emerald-700 font-semibold">{placeholder}</span>
        ) : (
          <>
            {selectedLabels.slice(0, 2).map(label => (
              <Badge key={label} variant="secondary" className="rounded-lg text-xs bg-emerald-100 text-emerald-700">
                {label}
              </Badge>
            ))}
            {selectedLabels.length > 2 && (
              <Badge variant="secondary" className="rounded-lg text-xs bg-emerald-100 text-emerald-700">
                +{selectedLabels.length - 2}
              </Badge>
            )}
          </>
        )}
        <div className="ml-auto flex items-center gap-1">
          {selected.length > 0 && (
            <X 
              className="size-4 text-emerald-600 hover:text-emerald-800" 
              onClick={clearAll}
            />
          )}
          <ChevronDown className={cn("size-4 text-emerald-600 transition-transform", isOpen && "rotate-180")} />
        </div>
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border-2 border-emerald-200 rounded-xl shadow-lg shadow-emerald-100/50 max-h-[250px] overflow-y-auto">
          {options.map(option => (
            <div
              key={option.value}
              onClick={() => toggleOption(option.value)}
              className={cn(
                "px-3 py-2 cursor-pointer flex items-center gap-2 hover:bg-emerald-50 transition-colors",
                selected.includes(option.value) && "bg-emerald-100"
              )}
            >
              <div className={cn(
                "w-5 h-5 rounded border-2 flex items-center justify-center transition-colors",
                selected.includes(option.value) 
                  ? "bg-emerald-500 border-emerald-500" 
                  : "border-emerald-400"
              )}>
                {selected.includes(option.value) && <Check className="size-3 text-white" />}
              </div>
              <span className={selected.includes(option.value) ? "text-emerald-700 font-semibold" : "text-gray-700"}>
                {option.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
