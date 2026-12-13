export type Recipe = {
  id: number | string
  title: string
  author: string
  initials: string
  authorProfilePictureUrl?: string
  category: string
  time: string
  likes: number
  comments: number
  image: string
  ingredients: Ingredient[]
  steps: string[]
  own?: boolean
  instructions?: string
  visibility?: 'public' | 'private'
  commentsList?: RecipeComment[]
}

export type IconName = "search" | "sun" | "moon" | "plus" | "heart" | "bookmark" | "comment" | "clock" | "sliders" | "chef" | "arrow" | "edit" | "trash" | "upload" | "close" | "star"

export type PreviewScreen =
  | "login"
  | "guest"
  | "index"
  | "profile"
  | "recipe"
  | "details"
  | "comments"

export type Ingredient = { name: string; amount: string; unit: string }

export type RecipeComment = {
  id: string
  userId: string
  authorName?: string
  authorProfilePictureUrl?: string
  text: string
  rating: number
  createdAt?: string
  updatedAt?: string
}
