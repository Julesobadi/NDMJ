import type { ReactNode } from 'react'
import IconButton from './IconButton'


export default function Modal({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <section
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[2rem] bg-[var(--paper)] p-7 text-[var(--ink)] shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="mb-6 flex items-center justify-between">
          <div className="font-serif text-3xl">{title}</div>
          <IconButton icon="close" label="Close" onClick={onClose} />
        </div>
        {children}
      </section>
    </div>
  )
}
