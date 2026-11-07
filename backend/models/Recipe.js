import mongoose from 'mongoose';

const recipeSchema = new mongoose.Schema({
    recipeName: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    prepTime: { type: Number, required: true, min: 0},
    ingredients: [{
        name: { type: String, required: true, trim: true },
        quantity: { type: Number, required: true, min: 0 },
        unit: { type: String, required: true, trim: true }
    }],
    instructions: { type: String, required: true, trim: true },
    recipeImage: { type: String, default: '' },
    visibility: { type: String, enum: ['public', 'private'], default: 'public' },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true } // Filled from the authenticated user when login is implemented
},
{
    timestamps: true
}
)

const Recipe = mongoose.model('Recipe', recipeSchema);

export default Recipe;