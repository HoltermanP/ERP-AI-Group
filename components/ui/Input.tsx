import React from "react"

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

export function Input({ label, error, hint, className = "", id, ...props }: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-")

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label
          htmlFor={inputId}
          style={{ color: "var(--muted)", fontSize: "13px", fontWeight: 500 }}
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full px-3 py-2 text-sm rounded-lg transition-colors outline-none ${className}`}
        style={{
          background: "var(--surface)",
          border: `1px solid ${error ? "var(--danger)" : "var(--border)"}`,
          color: "var(--text)",
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = "var(--accent)"
          props.onFocus?.(e)
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = error ? "var(--danger)" : "var(--border)"
          props.onBlur?.(e)
        }}
        {...props}
      />
      {error && <p style={{ color: "var(--danger)", fontSize: "12px" }}>{error}</p>}
      {hint && !error && <p style={{ color: "var(--muted)", fontSize: "12px" }}>{hint}</p>}
    </div>
  )
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  hint?: string
}

export function Textarea({ label, error, hint, className = "", id, ...props }: TextareaProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-")

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label
          htmlFor={inputId}
          style={{ color: "var(--muted)", fontSize: "13px", fontWeight: 500 }}
        >
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        className={`w-full px-3 py-2 text-sm rounded-lg transition-colors outline-none resize-vertical ${className}`}
        style={{
          background: "var(--surface)",
          border: `1px solid ${error ? "var(--danger)" : "var(--border)"}`,
          color: "var(--text)",
          minHeight: "80px",
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = "var(--accent)"
          props.onFocus?.(e)
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = error ? "var(--danger)" : "var(--border)"
          props.onBlur?.(e)
        }}
        {...props}
      />
      {error && <p style={{ color: "var(--danger)", fontSize: "12px" }}>{error}</p>}
      {hint && !error && <p style={{ color: "var(--muted)", fontSize: "12px" }}>{hint}</p>}
    </div>
  )
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options: { value: string; label: string }[]
}

export function Select({ label, error, options, className = "", id, ...props }: SelectProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-")

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label
          htmlFor={inputId}
          style={{ color: "var(--muted)", fontSize: "13px", fontWeight: 500 }}
        >
          {label}
        </label>
      )}
      <select
        id={inputId}
        className={`w-full px-3 py-2 text-sm rounded-lg transition-colors outline-none ${className}`}
        style={{
          background: "var(--surface)",
          border: `1px solid ${error ? "var(--danger)" : "var(--border)"}`,
          color: "var(--text)",
        }}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} style={{ background: "var(--surface)", color: "var(--text)" }}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p style={{ color: "var(--danger)", fontSize: "12px" }}>{error}</p>}
    </div>
  )
}
