
import express from 'express'
import mongoose from 'mongoose'
import Recipe from '../models/Recipe.js'
import User from '../models/User.js'
import authGuard from '../../middleware/auth.mjs'

const router = express.Router()

// Use the team's existing authentication middleware
router.use(authGuard)

// Allow only administrators to access the dashboard
router.use(async (req, res, next) => {
  try {
    const user = await User.findById(req.session.user.id)

    if (!user || user.role !== 'admin') {
      return res.status(403).json({
        error: 'Administrator access required.',
      })
    }

    next()
  } catch (error) {
    console.error('Admin permission check failed:', error)
    res.status(500).json({
      error: 'Could not verify administrator access.',
    })
  }
})

// GET /api/admin/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        error: 'Database not connected.',
      })
    }

    // Get real totals from MongoDB
    const [
      totalRecipes,
      totalUsers,
      reviewTotals,
      recentRecipes,
      recentUsers,
    ] = await Promise.all([
      Recipe.countDocuments(),

      User.countDocuments(),

      Recipe.aggregate([
        {
          $group: {
            _id: null,
            total: {
              $sum: { $size: { $ifNull: ['$comments', []] } },
            },
          },
        },
      ]),

      Recipe.find()
        .select('recipeName userId visibility createdAt')
        .populate('userId', 'name')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

      User.find()
        .select('name role createdAt')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ])

    const totalReviews = reviewTotals[0]?.total ?? 0

    // Format recent recipes for the Admin Page
    const formattedRecipes = recentRecipes.map((recipe) => ({
      id: recipe._id.toString(),
      name: recipe.recipeName,
      author: recipe.userId?.name || 'Unknown author',
      status: recipe.visibility === 'private'
        ? 'Private'
        : 'Published',
    }))

    // Format recent registered users
    const formattedUsers = recentUsers.map((user) => ({
      id: user._id.toString(),
      name: user.name,
      joined: user.createdAt
        ? new Date(user.createdAt).toLocaleDateString('en-CA')
        : 'Unknown',
      role: user.role === 'admin' ? 'Admin' : 'Member',
    }))

    // Recent comments are embedded inside recipes
    const commentRecipes = await Recipe.find({
      'comments.0': { $exists: true },
    })
      .select('recipeName comments')
      .lean()

    const comments = commentRecipes.flatMap((recipe) =>
      (recipe.comments || []).map((comment) => ({
        id: comment._id.toString(),
        userId: comment.userId.toString(),
        recipeName: recipe.recipeName,
        rating: comment.rating,
        text: comment.text,
        createdAt: comment.createdAt,
      })),
    )

    comments.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime(),
    )

    const latestComments = comments.slice(0, 5)

    // Look up the names of recent comment authors
    const commentAuthorIds = latestComments.map(
      (comment) => comment.userId,
    )

    const commentAuthors = await User.find({
      _id: { $in: commentAuthorIds },
    })
      .select('name')
      .lean()

    const authorNames = new Map(
      commentAuthors.map((user) => [
        user._id.toString(),
        user.name,
      ]),
    )

    const recentComments = latestComments.map((comment) => ({
      id: comment.id,
      author: authorNames.get(comment.userId) || 'Unknown user',
      recipeName: comment.recipeName,
      rating: comment.rating,
      text: comment.text,
      createdAt: comment.createdAt,
    }))

    // Send database data to React
    return res.json({
      totalRecipes,
      totalUsers,
      totalReviews,
      recentRecipes: formattedRecipes,
      recentUsers: formattedUsers,
      recentComments,
      updatedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Admin dashboard error:', error)

    return res.status(500).json({
      error: 'Failed to load dashboard.',
    })
  }
})

export default router
