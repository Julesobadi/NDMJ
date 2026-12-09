import { describe, expect, it } from 'vitest'
import { fallbackRecipeImage, toUiRecipe } from './api'
import type { ApiRecipe } from './api'

const recipe: ApiRecipe = {
  _id: 'recipe-1',
  recipeName: 'Lemon cake',
  category: 'Breakfast',
  prepTime: 45,
  ingredients: [{ name: 'Flour', quantity: 200, unit: 'g' }],
  instructions: 'Mix ingredients.\nBake.',
  recipeImage: 'https://res.cloudinary.com/demo/image/upload/cake.jpg',
  visibility: 'public',
  userId: 'user-1',
}

describe('toUiRecipe', () => {
  it('maps saved recipe details into the UI format', () => {
    const result = toUiRecipe(recipe, 'user-1', 'Avery Cook')

    expect(result).toMatchObject({
      id: 'recipe-1',
      title: 'Lemon cake',
      author: 'Avery Cook',
      own: true,
      time: '45 min',
      image: recipe.recipeImage,
      ingredients: [{ name: 'Flour', amount: '200', unit: 'g' }],
      steps: ['Mix ingredients.', 'Bake.'],
    })
  })

  it('uses the fallback photo and uploader profile name', () => {
    const result = toUiRecipe(
      {
        ...recipe,
        recipeImage: '',
        userId: { _id: 'another-user', name: 'Taylor Baker' },
      },
      null,
    )

    expect(result.image).toBe(fallbackRecipeImage)
    expect(result.author).toBe('Taylor Baker')
    expect(result.initials).toBe('TB')
    expect(result.own).toBe(false)
  })
})
