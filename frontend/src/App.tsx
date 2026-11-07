import ProfileDialog from './components/dialogs/ProfileDialog'
import RecipeReviews from './components/dialogs/RecipeReviews'
import RecipeEditor from './components/dialogs/RecipeEditor'
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import type { Recipe, PreviewScreen } from './types'
import { recipes } from './data/recipes'
import Icon from './components/Icon'
import Button from './components/Button'
import IconButton from './components/IconButton'
import AuthScreen from './components/AuthScreen'
import RecipeCard from './components/RecipeCard'
import AdminPage from './components/AdminPage'

export default function App() {
  const [viewer, setViewer] = useState<
  "signedOut" | "member" | "guest" | "admin"
>("guest")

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
  
if (viewer === "admin") {
  return (
    <AdminPage onSignOut={() => setViewer("guest")} />
  )
}

  if (viewer === "signedOut") {
    return (
      <>
        <AuthScreen
          onEnter={() => showScreen("index")}
          onGuest={() => showScreen("guest")}
          onAdmin={() => setViewer("admin")}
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
        <RecipeEditor
          setModal={setModal}
          setPreviewScreen={setPreviewScreen}
          editing={editing}
          saveRecipe={saveRecipe}
          ingredients={ingredients}
          setIngredients={setIngredients}
        />
      )}
      {modal === "comment" && (
        <RecipeReviews
          setModal={setModal}
          setPreviewScreen={setPreviewScreen}
          editingComment={editingComment}
          setEditingComment={setEditingComment}
          commentText={commentText}
          setCommentText={setCommentText}
          rating={rating}
          setRating={setRating}
        />
      )}
      {modal === "profile" && (
        <ProfileDialog
          setModal={setModal}
          setPreviewScreen={setPreviewScreen}
          setViewer={setViewer}
        />
      )}
    </div>
  )
}
