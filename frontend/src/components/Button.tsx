import type { ReactNode } from 'react'

export default function Button({
  children,
  onClick,
  variant = "primary",
  type = "button",
  className = "",
  disabled = false,
}: {
  children: ReactNode
  onClick?: () => void
  variant?: "primary" | "secondary" | "ghost"
  type?: "button" | "submit"
  className?: string
  disabled?: boolean
}) {
  const styles = {
    primary: "bg-[var(--ink)] text-[var(--paper)] hover:opacity-85",
    secondary:
      "border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--muted)]",
    ghost: "text-[var(--ink)] hover:bg-[var(--muted)]",
  }
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  )
}
