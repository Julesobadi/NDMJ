import express from 'express'
import mongoose from 'mongoose'
import Recipe from '../models/Recipe.js'
import authGuard from '../../middleware/auth.mjs'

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
  try {
    const userId = req.session?.user?.id
    const filter = userId
      ? { $or: [{ visibility: 'public' }, { userId }] }
      : { visibility: 'public' }
    const recipes = await Recipe.find(filter)
      .populate('userId', 'name profilePictureUrl')
      .populate('comments.userId', 'name profilePictureUrl')
      .sort({ createdAt: -1 })
      .limit(100)
    return res.json({ recipes })
  } catch (error) {
    console.error('Could not load recipes:', error)
    return res.status(500).json({ message: 'Could not load recipes' })
  }
})

router.post('/', authGuard, async (req, res) => {
  const userId = req.session.user.id
  const result = validateRecipe(req.body)
  if (result.error) {
    return res.status(400).json({ message: result.error })
  }

  try {
    const recipe = await Recipe.create({ ...result.value, userId })
    await recipe.populate([
      { path: 'userId', select: 'name profilePictureUrl' },
      { path: 'comments.userId', select: 'name profilePictureUrl' },
    ])
    return res.status(201).json({ recipe })
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid recipe data' })
    }
    console.error('Could not create recipe:', error)
    return res.status(500).json({ message: 'Could not create recipe' })
  }
})

router.put('/:id', authGuard, async (req, res) => {
  const userId = req.session.user.id
  if (!isObjectId(req.params.id)) {
    return res.status(400).json({ message: 'A valid recipe ID is required' })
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
    ).populate([
      { path: 'userId', select: 'name profilePictureUrl' },
      { path: 'comments.userId', select: 'name profilePictureUrl' },
    ])
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found for this user' })
    }
    return res.json({ recipe })
  } catch (error) {
    console.error('Could not update recipe:', error)
    return res.status(500).json({ message: 'Could not update recipe' })
  }
})

router.delete('/:id', authGuard, async (req, res) => {
  const userId = req.session.user.id
  if (!isObjectId(req.params.id)) {
    return res.status(400).json({ message: 'A valid recipe ID is required' })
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

async function findAccessibleRecipe(req, recipeId) {
  if (!isObjectId(recipeId)) return null
  const recipe = await Recipe.findById(recipeId)
  if (!recipe) return null

  if (recipe.visibility === 'public') return recipe
  if (req.session?.user?.id && recipe.userId.toString() === req.session.user.id) return recipe
  return null
}

router.post('/:id/like', authGuard, async (req, res) => {
  try {
    const recipe = await findAccessibleRecipe(req, req.params.id)
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' })

    const userId = req.session.user.id
    const alreadyLiked = recipe.likedBy.some((id) => id.toString() === userId)
    if (alreadyLiked) {
      recipe.likedBy = recipe.likedBy.filter((id) => id.toString() !== userId)
    } else {
      recipe.likedBy.push(userId)
    }
    await recipe.save()

    return res.json({
      liked: !alreadyLiked,
      likes: recipe.likedBy.length,
    })
  } catch (error) {
    console.error('Could not update recipe like:', error)
    return res.status(500).json({ message: 'Could not update recipe like' })
  }
})

router.post('/:id/favourite', authGuard, async (req, res) => {
  try {
    const recipe = await findAccessibleRecipe(req, req.params.id)
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' })

    const userId = req.session.user.id
    const alreadySaved = recipe.savedBy.some((id) => id.toString() === userId)
    if (alreadySaved) {
      recipe.savedBy = recipe.savedBy.filter((id) => id.toString() !== userId)
    } else {
      recipe.savedBy.push(userId)
    }
    await recipe.save()
    return res.json({ saved: !alreadySaved })
  } catch (error) {
    console.error('Could not update favourite:', error)
    return res.status(500).json({ message: 'Could not update favourite' })
  }
})

router.post('/:id/comments', authGuard, async (req, res) => {
  const { text, rating } = req.body ?? {}
  if (typeof text !== 'string' || !text.trim() || text.trim().length > 2000) {
    return res.status(400).json({ message: 'Comment text must be between 1 and 2000 characters' })
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Rating must be between 1 and 5' })
  }

  try {
    const recipe = await findAccessibleRecipe(req, req.params.id)
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' })

    recipe.comments.push({
      userId: req.session.user.id,
      text: text.trim(),
      rating,
    })
    await recipe.save()
    const comment = recipe.comments[recipe.comments.length - 1]
    return res.status(201).json({
      comment: {
        ...comment.toObject(),
        authorName: req.session.user.name,
        authorProfilePictureUrl: req.session.user.profilePictureUrl || '',
      },
    })
  } catch (error) {
    console.error('Could not add comment:', error)
    return res.status(500).json({ message: 'Could not add comment' })
  }
})

router.put('/:id/comments/:commentId', authGuard, async (req, res) => {
  const { text, rating } = req.body ?? {}
  if (!isObjectId(req.params.id) || !isObjectId(req.params.commentId)) {
    return res.status(400).json({ message: 'Valid recipe and comment IDs are required' })
  }
  if (typeof text !== 'string' || !text.trim() || text.trim().length > 2000) {
    return res.status(400).json({ message: 'Comment text must be between 1 and 2000 characters' })
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Rating must be between 1 and 5' })
  }

  try {
    const recipe = await findAccessibleRecipe(req, req.params.id)
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' })

    const comment = recipe.comments.id(req.params.commentId)
    if (!comment || comment.userId.toString() !== req.session.user.id) {
      return res.status(404).json({ message: 'Comment not found for this user' })
    }
    comment.text = text.trim()
    comment.rating = rating
    comment.updatedAt = new Date()
    await recipe.save()
    return res.json({
      comment: {
        ...comment.toObject(),
        authorName: req.session.user.name,
      },
    })
  } catch (error) {
    console.error('Could not update comment:', error)
    return res.status(500).json({ message: 'Could not update comment' })
  }
})

router.delete('/:id/comments/:commentId', authGuard, async (req, res) => {
  if (!isObjectId(req.params.id) || !isObjectId(req.params.commentId)) {
    return res.status(400).json({ message: 'Valid recipe and comment IDs are required' })
  }

  try {
    const recipe = await findAccessibleRecipe(req, req.params.id)
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' })

    const comment = recipe.comments.id(req.params.commentId)
    if (!comment || comment.userId.toString() !== req.session.user.id) {
      return res.status(404).json({ message: 'Comment not found for this user' })
    }
    recipe.comments = recipe.comments.filter(
      (item) => item._id.toString() !== req.params.commentId,
    )
    await recipe.save()
    return res.json({ message: 'Comment deleted' })
  } catch (error) {
    console.error('Could not delete comment:', error)
    return res.status(500).json({ message: 'Could not delete comment' })
  }
})

export default router