import type { Recipe } from '../types'

export const recipes: Recipe[] = [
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
