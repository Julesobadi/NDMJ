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
    ingredients: [
      { name: "Rigatoni", amount: "250", unit: "g" },
      { name: "Tomatoes", amount: "400", unit: "g" },
      { name: "Cream", amount: "150", unit: "ml" },
    ],
    steps: [
      "Cook the rigatoni according to the package instructions.",
      "Prepare the tomato sauce in a large pan.",
      "Stir in the cream and combine with the pasta before serving.",
    ],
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
    ingredients: [
      { name: "Sourdough bread", amount: "2", unit: "slices" },
      { name: "Avocado", amount: "1", unit: "whole" },
      { name: "Lemon juice", amount: "1", unit: "tbsp" },
    ],
    steps: [
      "Toast the sourdough bread until golden.",
      "Mash the avocado with lemon juice.",
      "Spread the avocado over the toast and season to taste.",
    ],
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
    ingredients: [
      { name: "Mixed greens", amount: "150", unit: "g" },
      { name: "Cucumber", amount: "1", unit: "whole" },
      { name: "Lemon", amount: "1", unit: "whole" },
    ],
    steps: [
      "Wash and dry the greens and cucumber.",
      "Slice the cucumber and toss it with the greens.",
      "Dress the salad with fresh lemon juice before serving.",
    ],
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
    ingredients: [
      { name: "Mixed berries", amount: "150", unit: "g" },
      { name: "Greek yoghurt", amount: "200", unit: "g" },
      { name: "Granola", amount: "50", unit: "g" },
    ],
    steps: [
      "Add the Greek yoghurt to a bowl.",
      "Top with the mixed berries.",
      "Finish with granola and serve immediately.",
    ],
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
    ingredients: [
      { name: "Flatbread", amount: "1", unit: "whole" },
      { name: "Herbs", amount: "30", unit: "g" },
      { name: "Feta", amount: "80", unit: "g" },
    ],
    steps: [
      "Warm the flatbread in the oven.",
      "Add the herbs and crumble the feta over the top.",
      "Bake until warm and serve in slices.",
    ],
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
    ingredients: [
      { name: "Seasonal vegetables", amount: "400", unit: "g" },
      { name: "Potatoes", amount: "300", unit: "g" },
      { name: "Olive oil", amount: "2", unit: "tbsp" },
    ],
    steps: [
      "Chop the vegetables and potatoes into bite-sized pieces.",
      "Toss them with olive oil and seasonings.",
      "Roast until tender and serve warm.",
    ],
  },
]
