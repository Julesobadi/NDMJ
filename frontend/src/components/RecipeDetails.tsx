import type { Recipe } from "../types"
import Icon from "./Icon"

type RecipeDetailsProps = {
  recipe: Recipe
  onBack: () => void
}

export default function RecipeDetails({
  recipe,
  onBack,
}: RecipeDetailsProps) {
  const comments = recipe.commentsList ?? []

  return (
    <section className="mx-auto max-w-4xl px-5 py-10 lg:px-10">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 text-sm font-semibold text-[var(--accent)]"
      >
        ← Back to recipes
      </button>

      <article className="overflow-hidden rounded-[2rem] border border-[var(--line)] bg-[var(--surface)]">
        <img
          src={recipe.image}
          alt={recipe.title}
          className="h-72 w-full object-cover"
        />

        <div className="p-6 lg:p-10">
          <div className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            {recipe.category}
          </div>

          <h1 className="mt-3 font-serif text-4xl">{recipe.title}</h1>

          <p className="mt-3 text-[var(--subtle)]">
            By {recipe.author} · {recipe.time}
          </p>

          <div className="mt-8">
            <h2 className="font-serif text-2xl">Ingredients</h2>

            <ul className="mt-4 space-y-3">
              {recipe.ingredients.map((ingredient) => (
                <li
                  key={`${ingredient.name}-${ingredient.amount}-${ingredient.unit}`}
                  className="border-b border-[var(--line)] pb-3"
                >
                  {ingredient.amount} {ingredient.unit} {ingredient.name}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            <h2 className="font-serif text-2xl">Steps</h2>

            <ol className="mt-4 space-y-4">
              {recipe.steps.map((step, index) => (
                <li key={step} className="flex gap-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--muted)] text-sm font-bold">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-8">
            <h2 className="font-serif text-2xl">Comments ({comments.length})</h2>

            {comments.length > 0 ? (
              <ul className="mt-4 space-y-4">
                {comments.map((comment) => (
                  <li key={comment.id} className="border-b border-[var(--line)] pb-4 last:border-b-0">
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-semibold">{comment.authorName || 'Member'}</span>
                      <span className="flex shrink-0 items-center gap-1 text-sm text-[var(--accent)]" aria-label={`${comment.rating} out of 5 stars`}>
                        <Icon name="star" size={15} />
                        {comment.rating}/5
                      </span>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-[var(--subtle)]">{comment.text}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-[var(--subtle)]">No comments yet.</p>
            )}
          </div>
        </div>
      </article>
    </section>
  )
}