import type { Dispatch, SetStateAction, FormEvent } from 'react'
import type { Recipe, PreviewScreen, Ingredient } from '../../types'
import Modal from '../Modal'
import Icon from '../Icon'
import IconButton from '../IconButton'
import Button from '../Button'

type Props = {
  setModal: Dispatch<SetStateAction<"recipe" | "comment" | "profile" | null>>
  setPreviewScreen: Dispatch<SetStateAction<PreviewScreen>>
  editingComment: boolean
  setEditingComment: Dispatch<SetStateAction<boolean>>
  commentText: string
  setCommentText: Dispatch<SetStateAction<string>>
  rating: number
  setRating: Dispatch<SetStateAction<number>>
}

export default function RecipeReviews({ setModal, setPreviewScreen, editingComment, setEditingComment, commentText, setCommentText, rating, setRating }: Props) {
  return (
<Modal
          title="Recipe reviews"
          onClose={() => {
            setModal(null)
            setPreviewScreen("index")
          }}
        >
          <div className="space-y-5">
            <div className="flex gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--sage)] text-xs font-bold">
                JD
              </span>
              <div className="flex-1 rounded-2xl bg-[var(--muted)] p-4 text-sm">
                <div className="flex items-center justify-between"><b>You</b><span className="flex text-[var(--accent)]">{[1, 2, 3, 4, 5].map((star) => <Icon key={star} name="star" size={14} />)}</span></div>
                {editingComment ? (
                  <textarea
                    value={commentText}
                    onChange={(event) => setCommentText(event.target.value)}
                    rows={3}
                    className="mt-2 w-full resize-none rounded-xl border border-[var(--line)] bg-[var(--paper)] p-3 outline-none focus:border-[var(--accent)]"
                  />
                ) : (
                  <div className="mt-1 text-[var(--subtle)]">{commentText}</div>
                )}
                <div className="mt-3 flex gap-4">
                  <button
                    onClick={() => setEditingComment(!editingComment)}
                    className="text-xs font-semibold text-[var(--accent)]"
                  >
                    {editingComment ? "Save" : "Edit"}
                  </button>
                  <button className="text-xs font-semibold text-[var(--subtle)] hover:text-[var(--ink)]">
                    Delete
                  </button>
                </div>
              </div>
            </div>
            <div>
              <div className="mb-2 text-sm font-semibold">Your rating</div>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} onClick={() => setRating(star)} aria-label={`${star} star rating`} className={star <= rating ? "text-[var(--accent)]" : "text-[var(--line)]"}>
                    <Icon name="star" size={26} />
                  </button>
                ))}
              </div>
            </div>
            <textarea
              autoFocus
              rows={3}
              placeholder="What did you think of this recipe?"
              className="w-full resize-none rounded-2xl border border-[var(--line)] bg-transparent p-4 outline-none focus:border-[var(--accent)]"
            />
            <Button
              onClick={() => {
                setModal(null)
                setPreviewScreen("index")
              }}
              className="w-full"
            >
              Post review
            </Button>
          </div>
        </Modal>
  )
}
