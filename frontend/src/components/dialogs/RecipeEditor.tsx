import type { Dispatch, SetStateAction, FormEvent } from 'react'
import type { Recipe, PreviewScreen, Ingredient } from '../../types'
import Modal from '../Modal'
import Icon from '../Icon'
import IconButton from '../IconButton'
import Button from '../Button'

type Props = {
  setModal: Dispatch<SetStateAction<"recipe" | "comment" | "profile" | null>>
  setPreviewScreen: Dispatch<SetStateAction<PreviewScreen>>
  editing: Recipe | null
  saveRecipe: (event: FormEvent<HTMLFormElement>) => void
  ingredients: Ingredient[]
  setIngredients: Dispatch<SetStateAction<Ingredient[]>>
  error: string | null
  saving: boolean
}

export default function RecipeEditor({ setModal, setPreviewScreen, editing, saveRecipe, ingredients, setIngredients, error, saving }: Props) {
  return (
<Modal
          title={editing ? "Update recipe" : "Share a recipe"}
          onClose={() => {
            setModal(null)
            setPreviewScreen("index")
          }}
        >
          <form onSubmit={saveRecipe} className="space-y-5">
            <label className="block text-sm font-semibold">
              Recipe photo URL (optional)
              <input
                name="recipeImage"
                type="url"
                defaultValue={editing?.image}
                maxLength={2048}
                placeholder="https://example.com/recipe.jpg"
                className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-transparent px-4 py-3 outline-none focus:border-[var(--accent)]"
              />
            </label>
            <label className="block text-sm font-semibold">
              Recipe name
              <input
                name="recipeName"
                defaultValue={editing?.title}
                required
                maxLength={120}
                placeholder="e.g. Grandma's lemon cake"
                className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-transparent px-4 py-3 outline-none focus:border-[var(--accent)]"
              />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="block text-sm font-semibold">
                Category
                <select
                  name="category"
                  defaultValue={editing?.category || "Dinner"}
                  required
                  className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-[var(--paper)] px-4 py-3 outline-none"
                >
                  <option>Breakfast</option>
                  <option>Lunch</option>
                  <option>Dinner</option>
                  <option>Snack</option>
                </select>
              </label>
              <label className="block text-sm font-semibold">
                Prep time
                <input
                  name="prepTime"
                  type="number"
                  min="1"
                  max="1440"
                  required
                  defaultValue={editing ? Number.parseInt(editing.time, 10) : ''}
                  placeholder="30"
                  className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-transparent px-4 py-3 outline-none"
                />
              </label>
            </div>
            <fieldset className="space-y-3">
              <div className="flex items-center justify-between">
                <legend className="text-sm font-semibold">Ingredients</legend>
                <button
                  type="button"
                  onClick={() => setIngredients((current) => [...current, { name: "", amount: "", unit: "g" }])}
                  className="flex items-center gap-1 text-xs font-semibold text-[var(--accent)]"
                >
                  <Icon name="plus" size={15} />Add ingredient
                </button>
              </div>
              {ingredients.map((ingredient, index) => (
                <div key={index} className="grid grid-cols-[minmax(0,1fr)_5rem_5rem_2.5rem] gap-2">
                  <input
                    value={ingredient.name}
                    required
                    onChange={(event) => setIngredients((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item))}
                    placeholder="Ingredient"
                    className="min-w-0 rounded-xl border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                  />
                  <input
                    value={ingredient.amount}
                    required
                    onChange={(event) => setIngredients((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, amount: event.target.value } : item))}
                    type="number"
                    min="0.1"
                    step="0.1"
                    placeholder="Qty"
                    className="min-w-0 rounded-xl border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                  />
                  <select
                    value={ingredient.unit}
                    required
                    onChange={(event) => setIngredients((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, unit: event.target.value } : item))}
                    className="min-w-0 rounded-xl border border-[var(--line)] bg-[var(--paper)] px-2 py-2.5 text-sm outline-none"
                  >
                    <option>g</option>
                    <option>kg</option>
                    <option>ml</option>
                    <option>l</option>
                    <option>tsp</option>
                    <option>tbsp</option>
                    <option>cup</option>
                    <option>pcs</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setIngredients((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                    aria-label={`Remove ${ingredient.name || "ingredient"}`}
                    className="grid place-items-center rounded-xl border border-[var(--line)] text-[var(--subtle)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <Icon name="trash" size={17} />
                  </button>
                </div>
              ))}
            </fieldset>
            <label className="block text-sm font-semibold">
              Instructions
              <textarea
                name="instructions"
                defaultValue={editing?.instructions}
                required
                maxLength={10000}
                rows={4}
                placeholder="Tell us how it's made..."
                className="mt-2 w-full resize-none rounded-2xl border border-[var(--line)] bg-transparent px-4 py-3 outline-none focus:border-[var(--accent)]"
              />
            </label>
            {error && (
              <p role="alert" className="rounded-xl bg-red-100 px-4 py-3 text-sm text-red-800">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={saving}>
              {saving ? 'Saving…' : editing ? "Save changes" : "Publish recipe"}
            </Button>
          </form>
        </Modal>
  )
}
