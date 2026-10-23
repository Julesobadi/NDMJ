const mongoose = require('mongoose');

mongoose.connect('here comes the connection string to mongoDB'); // connect to MongoDB database

// Structure for recipe scheme
const recipeSchema = new mongoose.Schema({ //schema for recipe
    recipeName: { type: String, required: true, trim: true },
    category: { type: String, required: true},
    prepTime: { type: Number, required: true },
    ingredients: [{
        name: { type: String, required: true },
        quantity: { type: Number, required: true, min: 0 },
        unit: { type: String, required: true }
    }],
    instructions: { type: String, required: true },
    recipeImage: { type: String, default: '' },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Reference to the User model
    visibility: { type: String, enum: ['public', 'private'], default: 'public' } // Visibility field
},
{
    timestamps: true
});

module.exports = Recipe

const recipe = mongoose.model('Recipe', recipeSchema);
const Recipe = require('./models/Recipe');

async function createRecipe(req, res) { //Example for a recipe creation
    try {
    const newRecipe = await Recipe.create({
        recipeName: req.body.recipeName,
        category: req.body.category,
        prepTime: req.body.prepTime,
        ingredients: req.body.ingredients,
        instructions: req.body.instructions,
        recipeImage: req.body.recipeImage,
        visibility: req.body.visibility || 'private',

        userId: req.user._id // Assuming the user ID is available in req.user
    });

        res.status(201).json(newRecipe);
} catch (error) {
    res.status(400).json({ 
        message: 'Error creating recipe',
        error: error.message
    });
}
}

