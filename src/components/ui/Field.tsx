import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'

interface LabelProps {
  label: string
  hint?: string
  htmlFor?: string
  children: ReactNode
}

export function Field({ label, hint, htmlFor, children }: LabelProps) {
  return (
    <div>
      <label className="field-label" htmlFor={htmlFor}>
        {label}
        {hint && <span className="ml-2 font-normal normal-case tracking-normal text-paper-muted/70">{hint}</span>}
      </label>
      {children}
    </div>
  )
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input(
  { className = '', ...props },
  ref,
) {
  return <input ref={ref} className={`field ${className}`} {...props} />
})

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea(
  { className = '', rows = 3, ...props },
  ref,
) {
  return <textarea ref={ref} rows={rows} className={`field resize-y leading-relaxed ${className}`} {...props} />
})

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select(
  { className = '', children, ...props },
  ref,
) {
  return (
    <select ref={ref} className={`field cursor-pointer appearance-none ${className}`} {...props}>
      {children}
    </select>
  )
})
