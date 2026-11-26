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
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    savedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: [{
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        text: { type: String, required: true, trim: true, maxlength: 2000 },
        rating: { type: Number, required: true, min: 1, max: 5 },
        createdAt: { type: Date, default: Date.now },
        updatedAt: { type: Date, default: Date.now }
    }]
},
{
    timestamps: true
}
)

const Recipe = mongoose.model('Recipe', recipeSchema);

export default Recipe;