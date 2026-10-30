
export default function PagePalette({ className = "" }: { className?: string }) {
  const palette = [
    { name: "Linen", value: "#F8F7F2", color: "bg-[var(--paper)]" },
    { name: "Ink", value: "#24251F", color: "bg-[var(--ink)]" },
    { name: "Tomato", value: "#D75B3F", color: "bg-[var(--accent)]" },
    { name: "Sage", value: "#BDC9A8", color: "bg-[var(--sage)]" },
    { name: "Mist", value: "#EFEEE8", color: "bg-[var(--muted)]" },
  ]
  return (
    <aside className={`w-48 p-4 text-stone-900 ${className}`}>
      <div className="px-1 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-stone-500">Page palette</div>
      <div className="mt-3 space-y-2">
        {palette.map((swatch, index) => (
          <div key={swatch.name} className={`flex items-center gap-3 rounded-2xl p-2 ${index === 0 ? "bg-[rgba(239,238,231,0.7)]" : "bg-[rgba(239,238,232,0.7)]"}`}>
            <span className={`size-9 shrink-0 rounded-xl border border-black/10 ${swatch.color}`} />
            <span><span className="block text-xs font-bold">{swatch.name}</span><span className="block font-mono text-[0.6rem] uppercase text-stone-500">{swatch.value}</span></span>
          </div>
        ))}
      </div>
    </aside>
  )
}
