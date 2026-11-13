export type Recipe = {
  id: number | string
  title: string
  author: string
  initials: string
  category: string
  time: string
  likes: number
  comments: number
  image: string
  ingredients: Ingredient[]
  steps: string[]
  own?: boolean
  ingredients?: Ingredient[]
  instructions?: string
  visibility?: 'public' | 'private'
}

export type IconName = "search" | "sun" | "moon" | "plus" | "heart" | "bookmark" | "comment" | "clock" | "sliders" | "chef" | "arrow" | "edit" | "trash" | "upload" | "close" | "star"

export type PreviewScreen =
  | "login"
  | "guest"
  | "index"
  | "profile"
  | "recipe"
  | "comments"

export type Ingredient = { name: string; amount: string; unit: string }
