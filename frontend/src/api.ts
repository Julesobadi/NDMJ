import type { Ingredient, Recipe, RecipeComment } from './types'

export const fallbackRecipeImage =
  'https://images.unsplash.com/photo-1543353071-873f17a7a088?auto=format&fit=crop&w=1200&q=85'

export type ApiRecipe = {
  _id: string
  recipeName: string
  category: string
  prepTime: number
  ingredients: { name: string; quantity: number; unit: string }[]
  instructions: string
  recipeImage: string
  visibility: 'public' | 'private'
  userId: string | { _id: string; name: string; profilePictureUrl?: string }
  likedBy?: string[]
  savedBy?: string[]
  comments?: Array<{
    _id: string
    userId: string | { _id: string; name: string; profilePictureUrl?: string }
    authorName?: string
    text: string
    rating: number
    createdAt?: string
    updatedAt?: string
  }>
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers)
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`/api${path}`, {
    ...options,
    headers,
    credentials: options.credentials ?? 'include',
  })
  const body = await response.json() as T & { message?: string; error?: string }
  if (!response.ok) {
    throw new Error(body.message || body.error || `Request failed (${response.status})`)
  }
  return body
}

export function toUiRecipe(
  recipe: ApiRecipe,
  currentUserId: string | null,
  currentUserName: string | null = null,
): Recipe {
  const ownerId = typeof recipe.userId === 'string' ? recipe.userId : recipe.userId._id
  const populatedOwnerName = typeof recipe.userId === 'string' ? null : recipe.userId.name
  const ownerName = ownerId === currentUserId
    ? (currentUserName || 'You')
    : (populatedOwnerName || 'Unknown user')
  const initials = ownerName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'U'
  return {
    id: recipe._id,
    title: recipe.recipeName,
    author: ownerName,
    initials,
    authorProfilePictureUrl: typeof recipe.userId === 'string'
      ? undefined
      : recipe.userId.profilePictureUrl,
    category: recipe.category,
    time: `${recipe.prepTime} min`,
    likes: recipe.likedBy?.length ?? 0,
    comments: recipe.comments?.length ?? 0,
    image: recipe.recipeImage || fallbackRecipeImage,
    own: ownerId === currentUserId,
    ingredients: recipe.ingredients.map((ingredient): Ingredient => ({
      name: ingredient.name,
      amount: String(ingredient.quantity),
      unit: ingredient.unit,
    })),
    steps: recipe.instructions.split(/\r?\n/).map((step) => step.trim()).filter(Boolean),
    instructions: recipe.instructions,
    visibility: recipe.visibility,
    commentsList: (recipe.comments ?? []).map((comment): RecipeComment => {
      const commentUserId = typeof comment.userId === 'string' ? comment.userId : comment.userId._id
      const commentAuthorName = typeof comment.userId === 'string'
        ? (comment.authorName || (commentUserId === currentUserId ? currentUserName || 'You' : undefined))
        : comment.userId.name
      return {
        id: comment._id,
        userId: commentUserId,
        authorName: commentAuthorName,
        authorProfilePictureUrl: typeof comment.userId === 'string'
          ? undefined
          : comment.userId.profilePictureUrl,
        text: comment.text,
        rating: comment.rating,
        createdAt: comment.createdAt,
        updatedAt: comment.updatedAt,
      }
    }),
  }
}
