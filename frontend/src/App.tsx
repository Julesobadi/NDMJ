import { FormEvent, ReactNode, useMemo, useState } from "react"

type Recipe = {
  id: number
  title: string
  author: string
  initials: string
  category: string
  time: string
  likes: number
  comments: number
  image: string
  own?: boolean
}

const recipes: Recipe[] = [
  {
    id: 1,
    title: "Creamy tomato rigatoni",
    author: "Maya Chen",
    initials: "MC",
    category: "Dinner",
    time: "35 min",
    likes: 248,
    comments: 34,
    image:
      "https://images.unsplash.com/photo-1543353071-873f17a7a088?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: 2,
    title: "Sunday avocado toast",
    author: "You",
    initials: "JD",
    category: "Breakfast",
    time: "15 min",
    likes: 186,
    comments: 21,
    image:
      "https://images.unsplash.com/photo-1626200085261-42d788d8865d?auto=format&fit=crop&w=1200&q=85",
    own: true,
  },
  {
    id: 3,
    title: "Market greens & lemon",
    author: "Sofia Rivera",
    initials: "SR",
    category: "Lunch",
    time: "20 min",
    likes: 312,
    comments: 42,
    image:
      "https://images.unsplash.com/photo-1615366105533-5b8f3255ea5d?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: 4,
    title: "Berry morning bowl",
    author: "Theo Martin",
    initials: "TM",
    category: "Breakfast",
    time: "10 min",
    likes: 145,
    comments: 18,
    image:
      "https://images.unsplash.com/photo-1493770348161-369560ae357d?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: 5,
    title: "Herby garden flatbread",
    author: "Nina Kaur",
    initials: "NK",
    category: "Snack",
    time: "45 min",
    likes: 228,
    comments: 29,
    image:
      "https://images.unsplash.com/photo-1643845257738-c9d72b086fbe?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: 6,
    title: "Cozy harvest plate",
    author: "Luca James",
    initials: "LJ",
    category: "Dinner",
    time: "70 min",
    likes: 174,
    comments: 25,
    image:
      "https://images.unsplash.com/photo-1545216560-68430ad77342?auto=format&fit=crop&w=1200&q=85",
  },
]

type IconName = "search" | "sun" | "moon" | "plus" | "heart" | "bookmark" | "comment" | "clock" | "sliders" | "chef" | "arrow" | "edit" | "trash" | "upload" | "close" | "star"

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </>
    ),
    moon: <path d="M20.7 15.2A9 9 0 0 1 8.8 3.3 9 9 0 1 0 20.7 15.2Z" />,
    plus: <path d="M12 5v14M5 12h14" />,
    heart: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    ),
    bookmark: <path d="M6 3h12v18l-6-4-6 4V3Z" />,
    comment: (
      <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z" />
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    sliders: (
      <>
        <path d="M4 7h16M4 17h16" />
        <circle cx="9" cy="7" r="2" />
        <circle cx="15" cy="17" r="2" />
      </>
    ),
    chef: (
      <>
        <path d="M7 10a4 4 0 0 1 1-7 4 4 0 0 1 4 2 4 4 0 0 1 7 3 4 4 0 0 1-2 3v8H7v-9Z" />
        <path d="M7 15h10" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m14 7 5 5-5 5" />
      </>
    ),
    edit: (
      <>
        <path d="m4 16-1 5 5-1L20 8l-4-4L4 16Z" />
        <path d="m14 6 4 4" />
      </>
    ),
    trash: (
      <>
        <path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14" />
        <path d="M10 11v6M14 11v6" />
      </>
    ),
    upload: (
      <>
        <path d="M12 16V3M7 8l5-5 5 5" />
        <path d="M5 14v6h14v-6" />
      </>
    ),
    close: (
      <>
        <path d="m6 6 12 12M18 6 6 18" />
      </>
    ),
    star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />,
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

function Button({
  children,
  onClick,
  variant = "primary",
  type = "button",
  className = "",
}: {
  children: ReactNode
  onClick?: () => void
  variant?: "primary" | "secondary" | "ghost"
  type?: "button" | "submit"
  className?: string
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
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  )
}

function IconButton({
  icon,
  label,
  active,
  onClick,
  className = "",
}: {
  icon: IconName
  label: string
  active?: boolean
  onClick?: () => void
  className?: string
}) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      className={`grid size-10 place-items-center rounded-full transition ${
        active
          ? "bg-[var(--accent)] text-white"
          : "bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--muted)]"
      } ${className}`}
    >
      <Icon name={icon} size={19} />
    </button>
  )
}

function PagePalette({ className = "" }: { className?: string }) {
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

function AuthScreen({
  onEnter,
  onGuest,
}: {
  onEnter: () => void
  onGuest: () => void
}) {
  const [mode, setMode] = useState<"login" | "signup">("login")
  const submit = (event: FormEvent) => {
    event.preventDefault()
    onEnter()
  }
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[var(--paper)] px-5 pb-32 pt-36 text-[var(--ink)]">
      <header className="fixed inset-0 overflow-hidden">
        <img
          src={recipes[0].image}
          alt="Fresh dishes shared by The Happy Plate community"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 flex items-start justify-center bg-gradient-to-b from-black/65 via-black/35 to-black/70 px-6 pt-8 text-white">
          <div className="text-center">
            <div className="flex items-center justify-center gap-4 text-lg font-semibold tracking-[0.14em]">
              <span className="grid size-14 place-items-center rounded-full bg-white text-stone-900 shadow-lg">
                <Icon name="chef" size={25} />
              </span>
              THE HAPPY PLATE
            </div>
            <div className="mt-3 font-serif text-xl text-white/85">
              Recipes worth gathering around.
            </div>
          </div>
        </div>
      </header>
      <section className="relative z-10 flex w-full justify-center">
        <div className="w-full max-w-lg rounded-[2rem] border border-white/70 bg-[color-mix(in_srgb,var(--surface)_90%,transparent)] p-7 shadow-2xl shadow-black/25 backdrop-blur-xl sm:p-10">
          <div className="grid grid-cols-2 rounded-full bg-[var(--muted)] p-1">
            <button
              onClick={() => setMode("login")}
              className={`rounded-full px-4 py-2.5 text-sm font-semibold transition ${mode === "login" ? "bg-[var(--surface)] shadow-sm" : "text-[var(--subtle)]"}`}
            >
              Sign in
            </button>
            <button
              onClick={() => setMode("signup")}
              className={`rounded-full px-4 py-2.5 text-sm font-semibold transition ${mode === "signup" ? "bg-[var(--surface)] shadow-sm" : "text-[var(--subtle)]"}`}
            >
              Create account
            </button>
          </div>
          <div className="mt-8 text-center font-serif text-4xl">
            {mode === "login" ? "Welcome back" : "Join the table"}
          </div>
          <div className="mt-3 text-center text-[var(--subtle)]">
            {mode === "login"
              ? "Sign in to discover and share recipes."
              : "Create an account and save what inspires you."}
          </div>
          <div className="mt-7 grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={onEnter} className="w-full">
              <span className="grid size-5 place-items-center rounded-full bg-white font-bold text-blue-600">G</span>
              Google
            </Button>
            <Button variant="secondary" onClick={onEnter} className="w-full">
              <span className="grid size-5 place-items-center rounded-full bg-blue-600 font-serif font-bold text-white">f</span>
              Facebook
            </Button>
          </div>
          <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wider text-[var(--subtle)]">
            <span className="h-px flex-1 bg-[var(--line)]" />
            or continue with email
            <span className="h-px flex-1 bg-[var(--line)]" />
          </div>
          <form onSubmit={submit} className="space-y-5">
            {mode === "signup" && (
              <label className="block text-sm font-medium">
                Your name
                <input
                  required
                  className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-[var(--paper)]/70 px-4 py-3.5 outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
                  placeholder="Jamie Doe"
                />
              </label>
            )}
            <label className="block text-sm font-medium">
              Email address
              <input
                required
                type="email"
                className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-[var(--paper)]/70 px-4 py-3.5 outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
                placeholder="you@example.com"
              />
            </label>
            <label className="block text-sm font-medium">
              <span className="flex items-center justify-between">
                Password
                {mode === "login" && <button type="button" className="text-xs font-semibold text-[var(--accent)]">Forgot password?</button>}
              </span>
              <input
                required
                type="password"
                className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-[var(--paper)]/70 px-4 py-3.5 outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
                placeholder="••••••••"
              />
            </label>
            <Button type="submit" className="w-full py-3.5">
              {mode === "login" ? "Sign in" : "Create account"}
              <Icon name="arrow" />
            </Button>
          </form>
          <button
            onClick={onGuest}
            className="mt-6 flex w-full items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--paper)]/50 px-5 py-4 text-left transition hover:border-[var(--subtle)]"
          >
            <span><span className="block text-sm font-semibold text-[var(--ink)]">Just looking around?</span><span className="mt-0.5 block text-xs text-[var(--subtle)]">Browse recipes without an account</span></span>
            <Icon name="arrow" size={18} />
          </button>
        </div>
      </section>
      <PagePalette className="fixed right-5 top-20 z-20 hidden xl:block" />
    </main>
  )
}

function RecipeCard({
  recipe,
  liked,
  saved,
  readOnly,
  onLike,
  onSave,
  onComment,
  onEdit,
  onDelete,
}: {
  recipe: Recipe
  liked: boolean
  saved: boolean
  readOnly: boolean
  onLike: () => void
  onSave: () => void
  onComment: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <article className="group overflow-hidden rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/5">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={recipe.image}
          alt={recipe.title}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
        <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-stone-800 backdrop-blur">
          {recipe.category}
        </div>
        {!readOnly && (
          <IconButton
            icon="bookmark"
            label="Save recipe"
            active={saved}
            onClick={onSave}
            className="absolute right-4 top-4 shadow-sm"
          />
        )}
        {recipe.own && !readOnly && (
          <div className="absolute bottom-4 right-4 flex gap-2">
            <IconButton icon="edit" label="Edit recipe" onClick={onEdit} />
            <IconButton icon="trash" label="Delete recipe" onClick={onDelete} />
          </div>
        )}
      </div>
      <div className="p-5">
        <div className="flex items-center justify-between text-xs font-medium text-[var(--subtle)]">
          <span className="flex items-center gap-1.5">
            <Icon name="clock" size={15} />
            {recipe.time}
          </span>
          <span>Easy</span>
        </div>
        <div className="mt-3 font-serif text-[1.65rem] leading-tight">
          {recipe.title}
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-[var(--line)] pt-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-full bg-[var(--muted)] text-xs font-bold">
              {recipe.initials}
            </span>
            <span className="text-sm font-medium">{recipe.author}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-[var(--subtle)]">
            {readOnly ? (
              <>
                <span className="flex items-center gap-1.5">
                  <Icon name="heart" size={18} />
                  <span>{recipe.likes}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Icon name="comment" size={18} />
                  <span>{recipe.comments}</span>
                </span>
              </>
            ) : (
              <>
                <button
                  onClick={onLike}
                  className={`flex items-center gap-1.5 transition ${
                    liked ? "text-[var(--accent)]" : "hover:text-[var(--ink)]"
                  }`}
                >
                  <Icon name="heart" size={18} />
                  <span>{recipe.likes + (liked ? 1 : 0)}</span>
                </button>
                <button
                  onClick={onComment}
                  className="flex items-center gap-1.5 transition hover:text-[var(--ink)]"
                >
                  <Icon name="comment" size={18} />
                  <span>{recipe.comments}</span>
                </button>
              </>
            )}
          </div>
        </div> 
      </div>
    </article>
  )
}

function Modal({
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
      <PagePalette className="absolute left-[calc(50%+18rem)] top-1/2 hidden -translate-y-1/2 xl:block" />
    </div>
  )
}

type PreviewScreen =
  | "login"
  | "guest"
  | "index"
  | "profile"
  | "recipe"
  | "comments"

function ScreenNavigator({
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

export default function App() {
  const [viewer, setViewer] = useState<"signedOut" | "member" | "guest">(
    "signedOut",
  )
  const [dark, setDark] = useState(false)
  const [category, setCategory] = useState("All recipes")
  const [timeFilter, setTimeFilter] = useState("Any time")
  const [query, setQuery] = useState("")
  const [liked, setLiked] = useState<number[]>([])
  const [saved, setSaved] = useState<number[]>([])
  const [items, setItems] = useState(recipes)
  const [modal, setModal] = useState<"recipe" | "comment" | "profile" | null>(
    null,
  )
  const [editing, setEditing] = useState<Recipe | null>(null)
  const [editingComment, setEditingComment] = useState(false)
  const [commentText, setCommentText] = useState(
    "Made this last night and everyone asked for seconds!",
  )
  const [rating, setRating] = useState(5)
  const [ingredients, setIngredients] = useState([
    { name: "", amount: "", unit: "g" },
  ])
  const [previewScreen, setPreviewScreen] =
    useState<PreviewScreen>("login")

  const shown = useMemo(
    () =>
      items.filter((recipe) => {
        const matchesFilter =
          category === "All recipes" ||
          (category === "Favorites" && saved.includes(recipe.id)) ||
          (category === "Liked" && liked.includes(recipe.id)) ||
          recipe.category === category
        const minutes = Number.parseInt(recipe.time, 10)
        const matchesTime =
          timeFilter === "Any time" ||
          (timeFilter === "Under 20 min" && minutes <= 20) ||
          (timeFilter === "20–45 min" && minutes > 20 && minutes <= 45) ||
          (timeFilter === "1 hour+" && minutes >= 60)
        return (
          matchesFilter &&
          matchesTime &&
          recipe.title.toLowerCase().includes(query.toLowerCase())
        )
      }),
    [items, category, query, saved, liked, timeFilter],
  )
  const featuredRecipe = useMemo(
    () => [...items].sort((a, b) => b.likes - a.likes)[0],
    [items],
  )

  const showScreen = (screen: PreviewScreen) => {
    setPreviewScreen(screen)
    setEditing(null)
    if (screen === "login") {
      setModal(null)
      setViewer("signedOut")
      return
    }
    if (screen === "guest") {
      setModal(null)
      setCategory("All recipes")
      setViewer("guest")
      return
    }
    setViewer("member")
    setModal(
      screen === "index"
        ? null
        : screen === "profile"
          ? "profile"
          : screen === "recipe"
            ? "recipe"
            : "comment",
    )
  }

  if (viewer === "signedOut") {
    return (
      <>
        <AuthScreen
          onEnter={() => showScreen("index")}
          onGuest={() => showScreen("guest")}
        />
      </>
    )
  }

  const isGuest = viewer === "guest"

  const openEditor = (recipe?: Recipe) => {
    setEditing(recipe || null)
    setModal("recipe")
    setPreviewScreen("recipe")
  }

  const saveRecipe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editing) {
      setItems([
        {
          ...recipes[1],
          id: Date.now(),
          title: "My newest kitchen creation",
          likes: 0,
          comments: 0,
        },
        ...items,
      ])
    }
    setModal(null)
    setPreviewScreen("index")
  }

  return (
    <div className={dark ? "dark" : ""}>
      <main className="min-h-screen bg-[var(--paper)] text-[var(--ink)] transition-colors">
        <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--paper)_90%,transparent)] backdrop-blur-xl">
          <div className="mx-auto flex max-w-[90rem] items-center gap-4 px-5 py-4 lg:px-10">
            <div className="flex shrink-0 items-center gap-2.5 font-semibold tracking-tight">
              <span className="grid size-10 place-items-center rounded-full bg-[var(--ink)] text-[var(--paper)]">
                <Icon name="chef" />
              </span>
              <span className="hidden sm:block">THE HAPPY PLATE</span>
            </div>
            <div className="relative ml-auto w-full max-w-md">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--subtle)]">
                <Icon name="search" size={18} />
              </span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search recipes, ingredients..."
                className="w-full rounded-full bg-[var(--muted)] py-3 pl-11 pr-4 text-sm outline-none ring-[var(--accent)] focus:ring-2"
              />
            </div>
            <IconButton
              icon={dark ? "sun" : "moon"}
              label="Toggle color theme"
              onClick={() => setDark(!dark)}
            />
            {isGuest ? (
              <>
                <span className="hidden rounded-full bg-[var(--muted)] px-3 py-2 text-xs font-semibold text-[var(--subtle)] sm:block">
                  Guest mode
                </span>
                <Button
                  variant="secondary"
                  onClick={() => showScreen("login")}
                >
                  Sign in
                </Button>
              </>
            ) : (
              <>
                <Button onClick={() => openEditor()} className="hidden sm:flex">
                  <Icon name="plus" size={18} />
                  Share recipe
                </Button>
                <button
                  onClick={() => {
                    setModal("profile")
                    setPreviewScreen("profile")
                  }}
                  aria-label="Open profile"
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--sage)] text-sm font-bold text-stone-800 ring-2 ring-[var(--paper)]"
                >
                  JD
                </button>
              </>
            )}
          </div>
        </header>
        <PagePalette className="fixed right-4 top-24 z-30 hidden xl:block" />

        <section className="mx-auto max-w-[90rem] px-5 pb-20 pt-10 lg:px-10 lg:pt-14">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
                Community kitchen
              </div>
              <div className="max-w-3xl font-serif text-5xl leading-[1.05] sm:text-6xl">
                What are we cooking today?
              </div>
              <div className="mt-4 text-lg text-[var(--subtle)]">
                Fresh ideas from home cooks, curated for your table.
              </div>
            </div>
            <div className="flex items-center gap-3">
              <IconButton icon="sliders" label="Filter recipes" />
              <span className="text-sm text-[var(--subtle)]">
                {shown.length} recipes
              </span>
            </div>
          </div>

          {featuredRecipe && (
            <section className="mt-10 grid overflow-hidden rounded-[2rem] bg-[var(--ink)] text-[var(--paper)] md:grid-cols-[0.9fr_1.1fr]">
              <img src={featuredRecipe.image} alt={featuredRecipe.title} className="h-full min-h-64 w-full object-cover" />
              <div className="flex flex-col justify-center p-8 lg:p-12">
                <div className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--sage)]">{isGuest ? "Guest recommendation" : "Recommended for you"} · Most liked</div>
                <div className="mt-3 font-serif text-4xl">{featuredRecipe.title}</div>
                <div className="mt-3 max-w-lg text-[var(--paper)]/65">The community favorite right now, loved for its bright flavors and easy preparation.</div>
                <div className="mt-6 flex items-center gap-5 text-sm"><span className="flex items-center gap-2"><Icon name="heart" />{featuredRecipe.likes} likes</span><span className="flex items-center gap-2"><Icon name="clock" />{featuredRecipe.time}</span></div>
              </div>
            </section>
          )}

          <nav className="mt-10 flex gap-2 overflow-x-auto pb-3">
            {(isGuest
              ? ["All recipes", "Breakfast", "Lunch", "Dinner", "Snack"]
              : [
                  "All recipes",
                  "Favorites",
                  "Liked",
                  "Breakfast",
                  "Lunch",
                  "Dinner",
                  "Snack",
                ]
            ).map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                  category === item
                    ? "bg-[var(--ink)] text-[var(--paper)]"
                    : "border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--muted)]"
                }`}
              >
                {item}
              </button>
            ))}
          </nav>
          <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-2">
            <span className="mr-1 flex shrink-0 items-center gap-2 text-sm font-semibold text-[var(--subtle)]"><Icon name="clock" size={17} />Cooking time</span>
            {["Any time", "Under 20 min", "20–45 min", "1 hour+"].map((time) => (
              <button key={time} onClick={() => setTimeFilter(time)} className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${timeFilter === time ? "bg-[var(--accent)] text-white" : "bg-[var(--muted)] text-[var(--subtle)] hover:text-[var(--ink)]"}`}>{time}</button>
            ))}
          </div>

          {shown.length ? (
            <div className="mt-7 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {shown.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  liked={liked.includes(recipe.id)}
                  saved={saved.includes(recipe.id)}
                  readOnly={isGuest}
                  onLike={() =>
                    setLiked((current) =>
                      current.includes(recipe.id)
                        ? current.filter((id) => id !== recipe.id)
                        : [...current, recipe.id],
                    )
                  }
                  onSave={() =>
                    setSaved((current) =>
                      current.includes(recipe.id)
                        ? current.filter((id) => id !== recipe.id)
                        : [...current, recipe.id],
                    )
                  }
                  onComment={() => {
                    setModal("comment")
                    setPreviewScreen("comments")
                  }}
                  onEdit={() => openEditor(recipe)}
                  onDelete={() =>
                    setItems((current) =>
                      current.filter((item) => item.id !== recipe.id),
                    )
                  }
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-[2rem] border border-dashed border-[var(--line)] py-24 text-center">
              <div className="font-serif text-3xl">
                Nothing on the table yet
              </div>
              <div className="mt-2 text-[var(--subtle)]">
                Try another search or category.
              </div>
            </div>
          )}
        </section>
        {!isGuest && (
          <button
            onClick={() => openEditor()}
            className="fixed bottom-24 right-5 grid size-14 place-items-center rounded-full bg-[var(--accent)] text-white shadow-xl sm:hidden"
            aria-label="Share recipe"
          >
            <Icon name="plus" />
          </button>
        )}
      </main>

      {modal === "recipe" && (
        <Modal
          title={editing ? "Update recipe" : "Share a recipe"}
          onClose={() => {
            setModal(null)
            setPreviewScreen("index")
          }}
        >
          <form onSubmit={saveRecipe} className="space-y-5">
            <label className="block text-sm font-semibold">
              Recipe photo
              <button
                type="button"
                className="mt-2 flex w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface)] py-8 text-[var(--subtle)]"
              >
                <Icon name="upload" />
                Choose a beautiful photo
              </button>
            </label>
            <label className="block text-sm font-semibold">
              Recipe name
              <input
                defaultValue={editing?.title}
                required
                placeholder="e.g. Grandma's lemon cake"
                className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-transparent px-4 py-3 outline-none focus:border-[var(--accent)]"
              />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="block text-sm font-semibold">
                Category
                <select
                  defaultValue={editing?.category || "Dinner"}
                  className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-[var(--paper)] px-4 py-3 outline-none"
                >
                  <option>Breakfast</option>
                  <option>Lunch</option>
                  <option>Dinner</option>
                  <option>Snack</option>
                </select>
              </label>
              <label className="block text-sm font-semibold">
                Prep time
                <input
                  defaultValue={editing?.time}
                  placeholder="30 min"
                  className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-transparent px-4 py-3 outline-none"
                />
              </label>
            </div>
            <fieldset className="space-y-3">
              <div className="flex items-center justify-between">
                <legend className="text-sm font-semibold">Ingredients</legend>
                <button
                  type="button"
                  onClick={() => setIngredients((current) => [...current, { name: "", amount: "", unit: "g" }])}
                  className="flex items-center gap-1 text-xs font-semibold text-[var(--accent)]"
                >
                  <Icon name="plus" size={15} />Add ingredient
                </button>
              </div>
              {ingredients.map((ingredient, index) => (
                <div key={index} className="grid grid-cols-[minmax(0,1fr)_5rem_5rem_2.5rem] gap-2">
                  <input
                    value={ingredient.name}
                    onChange={(event) => setIngredients((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item))}
                    placeholder="Ingredient"
                    className="min-w-0 rounded-xl border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                  />
                  <input
                    value={ingredient.amount}
                    onChange={(event) => setIngredients((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, amount: event.target.value } : item))}
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="Qty"
                    className="min-w-0 rounded-xl border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                  />
                  <select
                    value={ingredient.unit}
                    onChange={(event) => setIngredients((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, unit: event.target.value } : item))}
                    className="min-w-0 rounded-xl border border-[var(--line)] bg-[var(--paper)] px-2 py-2.5 text-sm outline-none"
                  >
                    <option>g</option>
                    <option>kg</option>
                    <option>ml</option>
                    <option>l</option>
                    <option>tsp</option>
                    <option>tbsp</option>
                    <option>cup</option>
                    <option>pcs</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setIngredients((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                    aria-label={`Remove ${ingredient.name || "ingredient"}`}
                    className="grid place-items-center rounded-xl border border-[var(--line)] text-[var(--subtle)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <Icon name="trash" size={17} />
                  </button>
                </div>
              ))}
            </fieldset>
            <label className="block text-sm font-semibold">
              Instructions
              <textarea
                rows={4}
                placeholder="Tell us how it's made..."
                className="mt-2 w-full resize-none rounded-2xl border border-[var(--line)] bg-transparent px-4 py-3 outline-none focus:border-[var(--accent)]"
              />
            </label>
            <Button type="submit" className="w-full">
              {editing ? "Save changes" : "Publish recipe"}
            </Button>
          </form>
        </Modal>
      )}
      {modal === "comment" && (
        <Modal
          title="Recipe reviews"
          onClose={() => {
            setModal(null)
            setPreviewScreen("index")
          }}
        >
          <div className="space-y-5">
            <div className="flex gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--sage)] text-xs font-bold">
                JD
              </span>
              <div className="flex-1 rounded-2xl bg-[var(--muted)] p-4 text-sm">
                <div className="flex items-center justify-between"><b>You</b><span className="flex text-[var(--accent)]">{[1, 2, 3, 4, 5].map((star) => <Icon key={star} name="star" size={14} />)}</span></div>
                {editingComment ? (
                  <textarea
                    value={commentText}
                    onChange={(event) => setCommentText(event.target.value)}
                    rows={3}
                    className="mt-2 w-full resize-none rounded-xl border border-[var(--line)] bg-[var(--paper)] p-3 outline-none focus:border-[var(--accent)]"
                  />
                ) : (
                  <div className="mt-1 text-[var(--subtle)]">{commentText}</div>
                )}
                <div className="mt-3 flex gap-4">
                  <button
                    onClick={() => setEditingComment(!editingComment)}
                    className="text-xs font-semibold text-[var(--accent)]"
                  >
                    {editingComment ? "Save" : "Edit"}
                  </button>
                  <button className="text-xs font-semibold text-[var(--subtle)] hover:text-[var(--ink)]">
                    Delete
                  </button>
                </div>
              </div>
            </div>
            <div>
              <div className="mb-2 text-sm font-semibold">Your rating</div>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} onClick={() => setRating(star)} aria-label={`${star} star rating`} className={star <= rating ? "text-[var(--accent)]" : "text-[var(--line)]"}>
                    <Icon name="star" size={26} />
                  </button>
                ))}
              </div>
            </div>
            <textarea
              autoFocus
              rows={3}
              placeholder="What did you think of this recipe?"
              className="w-full resize-none rounded-2xl border border-[var(--line)] bg-transparent p-4 outline-none focus:border-[var(--accent)]"
            />
            <Button
              onClick={() => {
                setModal(null)
                setPreviewScreen("index")
              }}
              className="w-full"
            >
              Post review
            </Button>
          </div>
        </Modal>
      )}
      {modal === "profile" && (
        <Modal
          title="Your profile"
          onClose={() => {
            setModal(null)
            setPreviewScreen("index")
          }}
        >
          <div className="flex flex-col items-center">
            <div className="relative grid size-24 place-items-center rounded-full bg-[var(--sage)] text-2xl font-bold">
              JD
              <IconButton
                icon="upload"
                label="Update profile photo"
                className="absolute -bottom-1 -right-1 border border-[var(--line)] shadow-md"
              />
            </div>
            <div className="mt-4 font-serif text-2xl">Jamie Doe</div>
            <div className="mt-1 text-sm text-[var(--subtle)]">
              12 recipes · 340 followers
            </div>
            <div className="mt-7 grid w-full grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => setModal(null)}>
                <Icon name="edit" />
                Edit profile
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setModal(null)
                  setViewer("signedOut")
                  setPreviewScreen("login")
                }}
              >
                Sign out
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
