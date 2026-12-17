import type { Recipe } from '../types'
import Icon from './Icon'
import IconButton from './IconButton'

export default function RecipeCard({
  recipe,
  liked,
  saved,
  readOnly,
  onLike,
  onSave,
  onComment,
  onEdit,
  onDelete,
  onOpen,
}: {
  recipe: Recipe
  liked: boolean
  saved: boolean
  readOnly: boolean
  onLike: () => void
  onSave: () => void
  onComment: () => void
  onEdit: () => void
  onDelete: () => void
  onOpen: () => void
}) {
  return (
    <article className="group overflow-hidden rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/5">
      <div className="relative aspect-[4/3] overflow-hidden">
        <button
          type="button"
          onClick={onOpen}
          className="block h-full w-full text-left"
          aria-label={`Open ${recipe.title}`}
        >
          <img
            src={recipe.image}
            alt={recipe.title}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
          <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-stone-800 backdrop-blur">
            {recipe.category}
          </div>
        </button>
        {!readOnly && (
          <IconButton
            icon="bookmark"
            label={saved ? 'Remove from favourites' : 'Save recipe'}
            active={saved}
            onClick={onSave}
            className="absolute right-4 top-4 shadow-sm"
          />
        )}
        {recipe.own && !readOnly && (
          <div className="absolute bottom-4 right-4 flex gap-2">
            <IconButton icon="edit" label="Edit recipe" onClick={onEdit} />
            <IconButton icon="trash" label="Delete recipe" onClick={onDelete} />
          </div>
        )}
      </div>
      <div className="p-5">
        <div className="flex items-center justify-between text-xs font-medium text-[var(--subtle)]">
          <span className="flex items-center gap-1.5">
            <Icon name="clock" size={15} />
            {recipe.time}
          </span>
          <span>Easy</span>
        </div>
        <div className="mt-3 font-serif text-[1.65rem] leading-tight">
          {recipe.title}
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-[var(--line)] pt-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 shrink-0 aspect-square place-items-center overflow-hidden rounded-full bg-[var(--muted)] text-xs font-bold">
              {recipe.authorProfilePictureUrl ? (
                <img
                  src={recipe.authorProfilePictureUrl}
                  alt={`${recipe.author}'s profile`}
                  className="block size-full object-cover"
                />
              ) : (
                recipe.initials
              )}
            </span>
            <span className="text-sm font-medium">{recipe.author}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-[var(--subtle)]">
            {readOnly ? (
              <>
                <span className="flex items-center gap-1.5">
                  <Icon name="heart" size={18} />
                  <span>{recipe.likes}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Icon name="comment" size={18} />
                  <span>{recipe.comments}</span>
                </span>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onLike}
                  aria-label={liked ? `Unlike ${recipe.title}` : `Like ${recipe.title}`}
                  className={`flex items-center gap-1.5 transition ${
                    liked ? "text-[var(--accent)]" : "hover:text-[var(--ink)]"
                  }`}
                >
                  <Icon name="heart" size={18} />
                  <span>{recipe.likes}</span>
                </button>
                <button
                  type="button"
                  onClick={onComment}
                  aria-label={`View comments for ${recipe.title}`}
                  className="flex items-center gap-1.5 transition hover:text-[var(--ink)]"
                >
                  <Icon name="comment" size={18} />
                  <span>{recipe.comments}</span>
                </button>
              </>
            )}
          </div>
        </div> 
      </div>
    </article>
  )
}
