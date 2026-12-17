import ProfileDialog from './components/dialogs/ProfileDialog'
import RecipeReviews from './components/dialogs/RecipeReviews'
import RecipeEditor from './components/dialogs/RecipeEditor'
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import type { Ingredient, Recipe, RecipeComment, PreviewScreen } from './types'
import { apiRequest, toUiRecipe } from './api'
import type { ApiRecipe } from './api'
import Icon from './components/Icon'
import Button from './components/Button'
import IconButton from './components/IconButton'
import AuthScreen from './components/AuthScreen'
import RecipeCard from './components/RecipeCard'
import RecipeDetails from './components/RecipeDetails'
import AdminPage from './components/AdminPage'

export default function App() {
  const [viewer, setViewer] = useState<
    "signedOut" | "member" | "guest" | "admin"
  >("guest")

  const [recipeLoadStatus, setRecipeLoadStatus] = useState<
  'loading' | 'ready' | 'error'
>('loading')

  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [currentUserName, setCurrentUserName] = useState<string | null>(null)
  const [currentUserPhoto, setCurrentUserPhoto] = useState('')
  const [currentUserRole, setCurrentUserRole] = useState<'user' | 'admin' | null>(null)
  const [dark, setDark] = useState(false)
  const [category, setCategory] = useState("All recipes")
  const [timeFilter, setTimeFilter] = useState("Any time")
  const [query, setQuery] = useState("")
  const [liked, setLiked] = useState<(number | string)[]>([])
  const [saved, setSaved] = useState<(number | string)[]>([])
  const [items, setItems] = useState<Recipe[]>([])
  const [recipeError, setRecipeError] = useState<string | null>(null)
  const [editorError, setEditorError] = useState<string | null>(null)
  const [savingRecipe, setSavingRecipe] = useState(false)
  const [modal, setModal] = useState<"recipe" | "comment" | "profile" | null>(
    null,
  )
  const [editing, setEditing] = useState<Recipe | null>(null)
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null)
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null)
  const [draftCommentText, setDraftCommentText] = useState('')
  const [commentSubmitting, setCommentSubmitting] = useState(false)
  const [rating, setRating] = useState(5)
  const [ingredients, setIngredients] = useState<Ingredient[]>([
    { name: "", amount: "", unit: "g" },
  ])
  const [previewScreen, setPreviewScreen] =
    useState<PreviewScreen>("login")
  async function toggleTheme() {
  const nextDark = !dark

  if (!currentUserId) {
    setDark(nextDark)
    return
  }

  try {
    const response = await fetch('/api/auth/preferences', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        theme: nextDark ? 'dark' : 'light',
      }),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.error || 'Could not save theme.')
    }

    setDark(result.theme === 'dark')
  } catch (error) {
    alert(error instanceof Error ? error.message : 'Could not save theme.')
  }
}
  useEffect(() => {
    let active = true

    if (!currentUserId) {
      setCurrentUserPhoto('')
      return
    }

    async function loadPhoto() {
      try {
        const response = await fetch('/api/auth/profile', {
          credentials: 'include',
        })

        if (!response.ok) {
          throw new Error('Could not load profile photo.')
        }

        const result = await response.json() as {
          profile: { profilePictureUrl: string 
            theme: 'light' | 'dark'
          }
        }

        if (active) {
          setCurrentUserPhoto(result.profile.profilePictureUrl || '')
          setDark(result.profile.theme === 'dark')
        }
      } catch (error) {
        if (active) {
          setCurrentUserPhoto('')
          console.error('Could not load profile photo:', error)
        }
      }
    }

    loadPhoto()

    return () => {
      active = false
    }
  }, [currentUserId, modal])

  useEffect(() => {
    let active = true

    fetch('/api/auth/me', { credentials: 'include' })
      .then(async (response) => {
        if (!response.ok) return
        const { user } = await response.json() as {
          user: { id: string; name: string; role?: 'user' | 'admin' }
        }
        if (active) {
          setCurrentUserId(user.id)
          setCurrentUserName(user.name)
          setCurrentUserRole(user.role === 'admin' ? 'admin' : 'user')
          setViewer(user.role === 'admin' ? 'admin' : 'member')
        }
      })
      .catch((error: unknown) => {
        if (active) {
          console.error('Could not restore the login session:', error)
        }
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    setRecipeLoadStatus('loading')
    apiRequest<{ recipes: ApiRecipe[] }>('/recipes')
      .then(({ recipes: savedRecipes }) => {
        if (active) {
          const uiRecipes = savedRecipes.map((recipe) => toUiRecipe(recipe, currentUserId, currentUserName))
          setItems(uiRecipes)
          setLiked(uiRecipes.filter((recipe) =>
            typeof recipe.id === 'string' &&
            savedRecipes.find((apiRecipe) => apiRecipe._id === recipe.id)?.likedBy?.includes(currentUserId ?? '')
          ).map((recipe) => recipe.id))
          setSaved(uiRecipes.filter((recipe) =>
            typeof recipe.id === 'string' &&
            savedRecipes.find((apiRecipe) => apiRecipe._id === recipe.id)?.savedBy?.includes(currentUserId ?? '')
          ).map((recipe) => recipe.id))
          setRecipeError(null)
          setRecipeLoadStatus('ready')
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setRecipeError(error instanceof Error ? error.message : 'Could not load saved recipes')
          setRecipeLoadStatus('error')
        }
      })

    return () => {
      active = false
    }
  }, [currentUserId, currentUserName])

  const shown = useMemo(
    () =>
      items.filter((recipe) => {
        const matchesFilter =
          category === "All recipes" ||
          (category === "Favorites" && saved.includes(recipe.id)) ||
          (category === "Liked" && liked.includes(recipe.id)) ||
          (category === "Own recipes" && recipe.own === true) ||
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
      setCurrentUserId(null)
      setCurrentUserName(null)
      setCurrentUserRole(null)
      setModal(null)
      setViewer("signedOut")
      return
    }
    if (screen === "guest") {
      setCurrentUserId(null)
      setCurrentUserName(null)
      setCurrentUserRole(null)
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

  const openMainPage = () => {
    setEditing(null)
    setSelectedRecipe(null)
    setModal(null)
    setPreviewScreen('index')
    setViewer('member')
  }

  const openAdminPage = () => {
    setEditing(null)
    setSelectedRecipe(null)
    setModal(null)
    setPreviewScreen('index')
    setViewer('admin')
  }
  
if (viewer === "admin") {
  return (
    <AdminPage
      adminName={currentUserName || 'admin'}
      onOpenMainPage={openMainPage}
      onSignOut={async () => {
        await apiRequest<{ message: string }>('/auth/logout', { method: 'POST' })
        setCurrentUserId(null)
        setCurrentUserName(null)
        setCurrentUserRole(null)
        setViewer('signedOut')
      }}
    />
  )
}

  if (viewer === "signedOut") {
    return (
      <>
        <AuthScreen
          onEnter={(userId, role, name) => {
            setCurrentUserId(userId || null)
            setCurrentUserName(name)
            setCurrentUserRole(role)
            if (role === 'admin') {
              openAdminPage()
              return
            }
            showScreen("index")
          }}
          onGuest={() => showScreen("guest")}
        />
      </>
    )
  }

  const isGuest = viewer === "guest"
  const openEditor = (recipe?: Recipe) => {
    setEditing(recipe || null)
    setIngredients(recipe?.ingredients?.length
      ? recipe.ingredients
      : [{ name: "", amount: "", unit: "g" }])
    setEditorError(null)
    setModal("recipe")
    setPreviewScreen("recipe")
  }

  const saveRecipe = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!currentUserId) {
      setEditorError('Please sign in before saving a recipe.')
      return
    }

    const formData = new FormData(event.currentTarget)
    const data = {
      recipeName: String(formData.get('recipeName') || ''),
      category: String(formData.get('category') || ''),
      prepTime: Math.round(
        Number(formData.get('prepTime')) *
          (formData.get('prepTimeUnit') === 'hours' ? 60 : 1),
      ),
      recipeImage: String(formData.get('recipeImage') || ''),
      instructions: String(formData.get('instructions') || ''),
      ingredients: ingredients.map((ingredient) => ({
        name: ingredient.name,
        quantity: Number(ingredient.amount),
        unit: ingredient.unit,
      })),
      visibility: String(formData.get('visibility') || 'public'),
    }
    const isSavedRecipe = typeof editing?.id === 'string'

    setSavingRecipe(true)
    setEditorError(null)
    try {
      const path = isSavedRecipe ? `/recipes/${editing.id}` : '/recipes'
      const result = await apiRequest<{ recipe: ApiRecipe }>(path, {
        method: isSavedRecipe ? 'PUT' : 'POST',
        body: JSON.stringify(data),
      })
      const savedRecipe = toUiRecipe(result.recipe, currentUserId, currentUserName)
      setItems((current) => [
        savedRecipe,
        ...current.filter((recipe) => recipe.id !== savedRecipe.id),
      ])
      setModal(null)
      setPreviewScreen('index')
      setRecipeError(null)
    } catch (error) {
      setEditorError(error instanceof Error ? error.message : 'Could not save recipe')
    } finally {
      setSavingRecipe(false)
    }
  }

  const deleteRecipe = async (recipe: Recipe) => {
    if (typeof recipe.id !== 'string') {
      setItems((current) => current.filter((item) => item.id !== recipe.id))
      return
    }
    if (!currentUserId) {
      setRecipeError('Recipe deletion needs the logged-in user ID.')
      return
    }

    try {
      await apiRequest<{ message: string }>(`/recipes/${recipe.id}`, {
        method: 'DELETE',
      })
      setItems((current) => current.filter((item) => item.id !== recipe.id))
      setRecipeError(null)
    } catch (error) {
      setRecipeError(error instanceof Error ? error.message : 'Could not delete recipe')
    }
  }

  const signOut = async () => {
    try {
      await apiRequest<{ message: string }>('/auth/logout', { method: 'POST' })
      setCurrentUserId(null)
      showScreen('login')
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Could not sign out')
    }
  }

  const toggleLike = async (recipe: Recipe) => {
    if (!currentUserId || typeof recipe.id !== 'string') return
    try {
      const result = await apiRequest<{ liked: boolean; likes: number }>(`/recipes/${recipe.id}/like`, {
        method: 'POST',
      })
      setLiked((current) => result.liked
        ? [...current, recipe.id]
        : current.filter((id) => id !== recipe.id))
      setItems((current) => current.map((item) =>
        item.id === recipe.id ? { ...item, likes: result.likes } : item))
      if (selectedRecipe?.id === recipe.id) {
        setSelectedRecipe((current) => current ? { ...current, likes: result.likes } : current)
      }
    } catch (error) {
      setRecipeError(error instanceof Error ? error.message : 'Could not update like')
    }
  }

  const toggleFavourite = async (recipe: Recipe) => {
    if (!currentUserId || typeof recipe.id !== 'string') return
    try {
      const result = await apiRequest<{ saved: boolean }>(`/recipes/${recipe.id}/favourite`, {
        method: 'POST',
      })
      setSaved((current) => result.saved
        ? [...current, recipe.id]
        : current.filter((id) => id !== recipe.id))
    } catch (error) {
      setRecipeError(error instanceof Error ? error.message : 'Could not update favourite')
    }
  }

  const postComment = async () => {
    const text = draftCommentText.trim()
    if (
      !selectedRecipe ||
      typeof selectedRecipe.id !== 'string' ||
      !text ||
      commentSubmitting
    ) return

    const recipeId = selectedRecipe.id
    const temporaryId = `pending-${Date.now()}`
    const pendingComment: RecipeComment = {
      id: temporaryId,
      userId: currentUserId ?? '',
      authorName: currentUserName || 'You',
      authorProfilePictureUrl: currentUserPhoto,
      text,
      rating,
    }

    setRecipeError(null)
    setCommentSubmitting(true)
    setSelectedRecipe((current) => current && current.id === recipeId ? {
      ...current,
      comments: current.comments + 1,
      commentsList: [...(current.commentsList ?? []), pendingComment],
    } : current)
    setItems((current) => current.map((item) => item.id === recipeId ? {
      ...item,
      comments: item.comments + 1,
      commentsList: [...(item.commentsList ?? []), pendingComment],
    } : item))
    setDraftCommentText('')
    setRating(5)

    try {
      const result = await apiRequest<{ comment: { _id: string; userId: string; authorName?: string; authorProfilePictureUrl?: string; text: string; rating: number; createdAt?: string; updatedAt?: string } }>(
        `/recipes/${recipeId}/comments`,
        {
          method: 'POST',
          body: JSON.stringify({ text, rating }),
        },
      )
      const comment = {
        id: result.comment._id,
        userId: result.comment.userId,
        authorName: result.comment.authorName,
        authorProfilePictureUrl: result.comment.authorProfilePictureUrl || currentUserPhoto,
        text: result.comment.text,
        rating: result.comment.rating,
        createdAt: result.comment.createdAt,
        updatedAt: result.comment.updatedAt,
      }
      setSelectedRecipe((current) => current && current.id === recipeId ? {
        ...current,
        commentsList: (current.commentsList ?? []).map((existing) =>
          existing.id === temporaryId ? comment : existing),
      } : current)
      setItems((current) => current.map((item) => item.id === recipeId ? {
        ...item,
        commentsList: (item.commentsList ?? []).map((existing) =>
          existing.id === temporaryId ? comment : existing),
      } : item))
    } catch (error) {
      setDraftCommentText(text)
      setRating(rating)
      setSelectedRecipe((current) => current && current.id === recipeId ? {
        ...current,
        comments: Math.max(0, current.comments - 1),
        commentsList: (current.commentsList ?? []).filter((comment) => comment.id !== temporaryId),
      } : current)
      setItems((current) => current.map((item) => item.id === recipeId ? {
        ...item,
        comments: Math.max(0, item.comments - 1),
        commentsList: (item.commentsList ?? []).filter((comment) => comment.id !== temporaryId),
      } : item))
      setRecipeError(error instanceof Error ? error.message : 'Could not post comment')
    } finally {
      setCommentSubmitting(false)
    }
  }

  const updateComment = async (commentId: string) => {
    if (!selectedRecipe || typeof selectedRecipe.id !== 'string') return
    try {
      await apiRequest<{ comment: unknown }>(
        `/recipes/${selectedRecipe.id}/comments/${commentId}`,
        {
          method: 'PUT',
          body: JSON.stringify({ text: draftCommentText, rating }),
        },
      )
      const updatedComment = {
        id: commentId,
        userId: currentUserId ?? '',
        authorName: currentUserName || 'You',
        authorProfilePictureUrl: currentUserPhoto,
        text: draftCommentText,
        rating,
      }
      setSelectedRecipe((current) => current ? {
        ...current,
        commentsList: (current.commentsList ?? []).map((comment) =>
          comment.id === commentId ? updatedComment : comment),
      } : current)
      setItems((current) => current.map((item) => item.id === selectedRecipe.id ? {
        ...item,
        commentsList: (item.commentsList ?? []).map((comment) =>
          comment.id === commentId ? updatedComment : comment),
      } : item))
      setEditingCommentId(null)
      setDraftCommentText('')
    } catch (error) {
      setRecipeError(error instanceof Error ? error.message : 'Could not update comment')
    }
  }

  const deleteComment = async (commentId: string) => {
    if (!selectedRecipe || typeof selectedRecipe.id !== 'string') return
    try {
      await apiRequest<{ message: string }>(
        `/recipes/${selectedRecipe.id}/comments/${commentId}`,
        { method: 'DELETE' },
      )
      setSelectedRecipe((current) => current ? {
        ...current,
        comments: Math.max(0, current.comments - 1),
        commentsList: (current.commentsList ?? []).filter((comment) => comment.id !== commentId),
      } : current)
      setItems((current) => current.map((item) => item.id === selectedRecipe.id ? {
        ...item,
        comments: Math.max(0, item.comments - 1),
        commentsList: (item.commentsList ?? []).filter((comment) => comment.id !== commentId),
      } : item))
    } catch (error) {
      setRecipeError(error instanceof Error ? error.message : 'Could not delete comment')
    }
  }

  if (previewScreen === "details" && selectedRecipe) {
    return (
      <div className={dark ? "dark" : ""}>
        <main className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
          <RecipeDetails
            recipe={selectedRecipe}
            onBack={() => {
              setSelectedRecipe(null)
              setPreviewScreen("index")
            }}
          />
        </main>
      </div>
    )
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
              onClick={() => { void toggleTheme() }}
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
                {currentUserRole === 'admin' && (
                  <Button variant="secondary" onClick={openAdminPage}>
                    Admin
                  </Button>
                )}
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
                  className="grid size-11 shrink-0 aspect-square place-items-center overflow-hidden rounded-full bg-[var(--sage)] text-sm font-bold text-stone-800 ring-2 ring-[var(--paper)]"
                >
                  {currentUserPhoto ? (
                    <img
                      src={currentUserPhoto}
                      alt="Your profile"
                      className="block size-full object-cover"
                    />
                  ) : (
                    (currentUserName ?? '')
                      .trim()
                      .split(/\s+/)
                      .map(part => part[0])
                      .slice(0, 2)
                      .join('')
                      .toUpperCase()
                  )}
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
              {recipeError && (
                <p role="status" className="mt-4 rounded-xl bg-amber-100 px-4 py-3 text-sm text-amber-900">
                  {recipeError}
                </p>
              )}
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

          <div className="mt-10 flex items-center gap-3">
            <nav className="flex min-w-0 flex-1 gap-2 overflow-x-auto">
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
                    "Own recipes",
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
            <div className="flex shrink-0 items-center gap-3">
              <IconButton
                icon="sliders"
                label="Reset filters"
                onClick={() => {
                  setCategory("All recipes")
                  setTimeFilter("Any time")
                  setQuery("")
                }}
              />
              <span className="text-sm text-[var(--subtle)]">
                {shown.length} recipes
              </span>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-3 pb-2">
            <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
              <span className="mr-1 flex shrink-0 items-center gap-2 text-sm font-semibold text-[var(--subtle)]"><Icon name="clock" size={17} />Cooking time</span>
              {["Any time", "Under 20 min", "20–45 min", "1 hour+"].map((time) => (
                <button key={time} onClick={() => setTimeFilter(time)} className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${timeFilter === time ? "bg-[var(--accent)] text-white" : "bg-[var(--muted)] text-[var(--subtle)] hover:text-[var(--ink)]"}`}>{time}</button>
              ))}
            </div>
          </div>

          {recipeLoadStatus === 'loading' ? (
  <p role="status" className="mt-10 py-16 text-center text-[var(--subtle)]">
    <span
      aria-hidden="true"
      className="mr-2 inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent align-middle motion-reduce:animate-none"
    />
    Loading recipes…
  </p>
) : recipeLoadStatus === 'error' ? (
  <p className="mt-10 py-16 text-center text-[var(--subtle)]">
    Couldn’t load recipes. Refresh the page to try again.
  </p>
) : shown.length ? (
            <div className="mt-7 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {shown.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  liked={liked.includes(recipe.id)}
                  saved={saved.includes(recipe.id)}
                  readOnly={isGuest}
                  onLike={() => { void toggleLike(recipe) }}
                  onSave={() => { void toggleFavourite(recipe) }}
                  onComment={() => {
                    setSelectedRecipe(recipe)
                    setDraftCommentText('')
                    setEditingCommentId(null)
                    setModal("comment")
                    setPreviewScreen("comments")
                  }}
                  onOpen={() => {
                    setSelectedRecipe(recipe)
                    setPreviewScreen("details")
                  }}
                  onEdit={() => openEditor(recipe)}
                  onDelete={() => { void deleteRecipe(recipe) }}
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-[2rem] border border-dashed border-[var(--line)] py-24 text-center">
              <div className="font-serif text-3xl">
                Nothing on the table yet
              </div>
              <div className="mt-2 text-[var(--subtle)]">
                {items.length === 0
                  ? "No recipes have been shared yet."
                  : "Try another search or category."}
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
          error={editorError}
          saving={savingRecipe}
        />
      )}
      {modal === "comment" && (
        <RecipeReviews
          setModal={setModal}
          setPreviewScreen={setPreviewScreen}
          comments={selectedRecipe?.commentsList ?? []}
          currentUserId={currentUserId}
          error={recipeError}
          draftText={draftCommentText}
          setDraftText={setDraftCommentText}
          editingCommentId={editingCommentId}
          setEditingCommentId={setEditingCommentId}
          rating={rating}
          setRating={setRating}
          commentSubmitting={commentSubmitting}
          onPost={() => { void postComment() }}
          onUpdate={(commentId) => { void updateComment(commentId) }}
          onDelete={(commentId) => { void deleteComment(commentId) }}
        />
      )}
      {modal === "profile" && (
        <ProfileDialog
          name={currentUserName ?? ''}
          setModal={setModal}
          setPreviewScreen={setPreviewScreen}
          onSignOut={() => { void signOut() }}
          onProfileUpdated={(updatedName) => setCurrentUserName(updatedName)}
          
        />
      )}
    </div>
  )
}
