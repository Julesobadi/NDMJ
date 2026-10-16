const mongoose = require('mongoose');

mongoose.connect('here comes the connection string to mongoDB'); // connect to MongoDB database

// Structure for recipe scheme
const recipeSchema = new mongoose.Schema({ //schema for recipe
    recipeName: String,
    category: String,
    prepTime: String,
    ingredients: [{
        name: String,
        quantity: Number,
        unit: String
    }],
    instructions: String,
    recipeImage: String
});

const recipe = mongoose.model('Recipe', recipeSchema);

async function createRecipe() { //Example for a recipe creation
    const newRecipe = new recipe({
    recipeName: 'Spaghetti Bolognese',
    category: 'Italian',
    prepTime: '30 minutes',
    ingredients: [
        {
            name: 'Ground Beef',
            quantity: 1,
            unit: 'pound'
        },git 
        {
            name: 'Spaghetti',
            quantity: 1,
            unit: 'package'
        }
    ],
    instructions: 'Cook ground beef and spaghetti according to package directions.',
    recipeImage: 'spaghetti_bolognese.jpg'
    })

    const savesRecipe = await newRecipe.save(); // save the recipe to the database

    console.log('Recipe saved:', savesRecipe);
    console.log('Recipe saved:', savesRecipe._id);
}


createRecipe(); // call the function to create a recipe 