import type { PreviewScreen } from '../types'

export default function ScreenNavigator({
  active,
  onSelect,
}: {
  active: PreviewScreen
  onSelect: (screen: PreviewScreen) => void
}) {
  const screens: { id: PreviewScreen; label: string }[] = [
    { id: "login", label: "Login" },
    { id: "guest", label: "Guest" },
    { id: "index", label: "Recipe index" },
    { id: "profile", label: "Profile" },
    { id: "recipe", label: "Recipe editor" },
    { id: "comments", label: "Reviews" },
  ]

  return (
    <div className="fixed bottom-4 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 rounded-2xl border border-white/15 bg-stone-950/95 p-2 text-white shadow-2xl backdrop-blur-xl">
      <div className="mb-1 hidden px-3 pt-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-white/45 sm:block">
        Screen overview
      </div>
      <div className="flex gap-1 overflow-x-auto">
        {screens.map((screen) => (
          <button
            key={screen.id}
            onClick={() => onSelect(screen.id)}
            className={`shrink-0 rounded-xl px-3 py-2 text-xs font-semibold transition sm:flex-1 ${
              active === screen.id
                ? "bg-white text-stone-950"
                : "text-white/65 hover:bg-white/10 hover:text-white"
            }`}
          >
            {screen.label}
          </button>
        ))}
      </div>
    </div>
  )
}
