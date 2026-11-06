import express from 'express'
import mongoose from 'mongoose'
import Recipe from '../models/Recipe.js'

const router = express.Router()
const categories = new Set(['Breakfast', 'Lunch', 'Dinner', 'Snack'])
const visibilities = new Set(['public', 'private'])

function isObjectId(value) {
  return typeof value === 'string' && mongoose.Types.ObjectId.isValid(value)
}

function validateRecipe(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Recipe data is required' }
  }

  const { recipeName, category, prepTime, ingredients, instructions } = body
  const recipeImage = body.recipeImage ?? ''
  const visibility = body.visibility ?? 'public'

  if (typeof recipeName !== 'string' || !recipeName.trim() || recipeName.trim().length > 120) {
    return { error: 'Recipe name is required and must be at most 120 characters' }
  }
  if (!categories.has(category)) {
    return { error: 'Choose a valid recipe category' }
  }
  if (!Number.isInteger(prepTime) || prepTime < 1 || prepTime > 1440) {
    return { error: 'Preparation time must be between 1 and 1440 minutes' }
  }
  if (!Array.isArray(ingredients) || ingredients.length === 0 || ingredients.length > 50) {
    return { error: 'Add between 1 and 50 ingredients' }
  }

  const normalizedIngredients = []
  for (const ingredient of ingredients) {
    if (
      !ingredient ||
      typeof ingredient.name !== 'string' ||
      !ingredient.name.trim() ||
      ingredient.name.trim().length > 100 ||
      typeof ingredient.quantity !== 'number' ||
      !Number.isFinite(ingredient.quantity) ||
      ingredient.quantity <= 0 ||
      typeof ingredient.unit !== 'string' ||
      !ingredient.unit.trim() ||
      ingredient.unit.trim().length > 30
    ) {
      return { error: 'Each ingredient needs a name, positive quantity, and unit' }
    }
    normalizedIngredients.push({
      name: ingredient.name.trim(),
      quantity: ingredient.quantity,
      unit: ingredient.unit.trim(),
    })
  }

  if (typeof instructions !== 'string' || !instructions.trim() || instructions.trim().length > 10000) {
    return { error: 'Instructions are required and must be at most 10000 characters' }
  }
  if (typeof recipeImage !== 'string' || recipeImage.length > 2048) {
    return { error: 'Recipe image URL must be at most 2048 characters' }
  }
  if (recipeImage.trim()) {
    try {
      const imageUrl = new URL(recipeImage)
      if (!['http:', 'https:'].includes(imageUrl.protocol)) {
        return { error: 'Recipe image URL must use HTTP or HTTPS' }
      }
    } catch {
      return { error: 'Enter a valid recipe image URL' }
    }
  }
  if (!visibilities.has(visibility)) {
    return { error: 'Visibility must be public or private' }
  }

  return {
    value: {
      recipeName: recipeName.trim(),
      category,
      prepTime,
      ingredients: normalizedIngredients,
      instructions: instructions.trim(),
      recipeImage: recipeImage.trim(),
      visibility,
    },
  }
}

router.get('/', async (req, res) => {
  const { userId } = req.query
  if (userId !== undefined && !isObjectId(userId)) {
    return res.status(400).json({ message: 'A valid userId is required' })
  }

  try {
    const filter = userId
      ? { $or: [{ visibility: 'public' }, { userId }] }
      : { visibility: 'public' }
    const recipes = await Recipe.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
    return res.json({ recipes })
  } catch (error) {
    console.error('Could not load recipes:', error)
    return res.status(500).json({ message: 'Could not load recipes' })
  }
})

router.post('/', async (req, res) => {
  const { userId } = req.body ?? {}
  if (!isObjectId(userId)) {
    return res.status(400).json({ message: 'A valid userId is required' })
  }

  const result = validateRecipe(req.body)
  if (result.error) {
    return res.status(400).json({ message: result.error })
  }

  try {
    const recipe = await Recipe.create({ ...result.value, userId })
    return res.status(201).json({ recipe })
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid recipe data' })
    }
    console.error('Could not create recipe:', error)
    return res.status(500).json({ message: 'Could not create recipe' })
  }
})

router.put('/:id', async (req, res) => {
  const { userId } = req.body ?? {}
  if (!isObjectId(req.params.id) || !isObjectId(userId)) {
    return res.status(400).json({ message: 'Valid recipe and user IDs are required' })
  }

  const result = validateRecipe(req.body)
  if (result.error) {
    return res.status(400).json({ message: result.error })
  }

  try {
    const recipe = await Recipe.findOneAndUpdate(
      { _id: req.params.id, userId },
      result.value,
      { new: true, runValidators: true },
    )
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found for this user' })
    }
    return res.json({ recipe })
  } catch (error) {
    console.error('Could not update recipe:', error)
    return res.status(500).json({ message: 'Could not update recipe' })
  }
})

router.delete('/:id', async (req, res) => {
  const { userId } = req.body ?? {}
  if (!isObjectId(req.params.id) || !isObjectId(userId)) {
    return res.status(400).json({ message: 'Valid recipe and user IDs are required' })
  }

  try {
    const recipe = await Recipe.findOneAndDelete({ _id: req.params.id, userId })
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found for this user' })
    }
    return res.json({ message: 'Recipe deleted' })
  } catch (error) {
    console.error('Could not delete recipe:', error)
    return res.status(500).json({ message: 'Could not delete recipe' })
  }
})

export default router