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
}

export default function RecipeEditor({ setModal, setPreviewScreen, editing, saveRecipe, ingredients, setIngredients }: Props) {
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
              Recipe photo
              <button
                type="button"
                className="mt-2 flex w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface)] py-8 text-[var(--subtle)]"
              >
                <Icon name="upload" />
                Choose a beautiful photo
              </button>
            </label>
            <label className="block text-sm font-semibold">
              Recipe name
              <input
                defaultValue={editing?.title}
                required
                placeholder="e.g. Grandma's lemon cake"
                className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-transparent px-4 py-3 outline-none focus:border-[var(--accent)]"
              />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="block text-sm font-semibold">
                Category
                <select
                  defaultValue={editing?.category || "Dinner"}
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
                  defaultValue={editing?.time}
                  placeholder="30 min"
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
                    onChange={(event) => setIngredients((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item))}
                    placeholder="Ingredient"
                    className="min-w-0 rounded-xl border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                  />
                  <input
                    value={ingredient.amount}
                    onChange={(event) => setIngredients((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, amount: event.target.value } : item))}
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="Qty"
                    className="min-w-0 rounded-xl border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                  />
                  <select
                    value={ingredient.unit}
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
                rows={4}
                placeholder="Tell us how it's made..."
                className="mt-2 w-full resize-none rounded-2xl border border-[var(--line)] bg-transparent px-4 py-3 outline-none focus:border-[var(--accent)]"
              />
            </label>
            <Button type="submit" className="w-full">
              {editing ? "Save changes" : "Publish recipe"}
            </Button>
          </form>
        </Modal>
  )
}
