import express from 'express';
import Recipe from '../models/Recipe.js';

const router = express.Router();

router.post('/', async (req, res) => {
    try {
        const {
            recipeName,
            category,
            prepTime,
            ingredients,
            instructions,
            recipeImage,
            visibility,
            userId
        } = req.body

        const newRecipe = await Recipe.create({
            recipeName,
            category,
            prepTime,
            ingredients,
            instructions,
            recipeImage,
            visibility: visibility || 'private',
            userId: req.user._id // Assuming the user ID is available in req.user
        })

        res.status(201).json({
            message: 'Recipe created successfully',
            recipe: newRecipe
        })
    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid recipe data',
                error: error.message
            })
        }
        console.error('Error creating recipe:', error)

        res.status(500).json({
            message: 'Could not create recipe',
            error: error.message
        })
    }
})

export default router