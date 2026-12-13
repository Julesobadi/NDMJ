import type { IconName } from '../types'
import Icon from './Icon'

export default function IconButton({
  icon,
  label,
  active,
  onClick,
  size = "md",
  className = "",
}: {
  icon: IconName
  label: string
  active?: boolean
  onClick?: () => void
  size?: "sm" | "md"
  className?: string
}) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      className={`grid ${size === "sm" ? "size-8" : "size-10"} place-items-center rounded-full transition ${
        active
          ? "bg-[var(--accent)] text-white"
          : "bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--muted)]"
      } ${className}`}
    >
      <Icon name={icon} size={size === "sm" ? 16 : 19} />
    </button>
  )
}
