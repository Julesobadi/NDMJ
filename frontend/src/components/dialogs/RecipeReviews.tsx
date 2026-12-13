import type { Dispatch, SetStateAction } from 'react'
import type { PreviewScreen, RecipeComment } from '../../types'
import Modal from '../Modal'
import Icon from '../Icon'
import Button from '../Button'

type Props = {
  setModal: Dispatch<SetStateAction<"recipe" | "comment" | "profile" | null>>
  setPreviewScreen: Dispatch<SetStateAction<PreviewScreen>>
  comments: RecipeComment[]
  currentUserId: string | null
  error: string | null
  draftText: string
  setDraftText: Dispatch<SetStateAction<string>>
  editingCommentId: string | null
  setEditingCommentId: Dispatch<SetStateAction<string | null>>
  rating: number
  setRating: Dispatch<SetStateAction<number>>
  commentSubmitting: boolean
  onPost: () => void
  onUpdate: (commentId: string) => void
  onDelete: (commentId: string) => void
}

export default function RecipeReviews({
  setModal,
  setPreviewScreen,
  comments,
  currentUserId,
  error,
  draftText,
  setDraftText,
  editingCommentId,
  setEditingCommentId,
  rating,
  setRating,
  commentSubmitting,
  onPost,
  onUpdate,
  onDelete,
}: Props) {
  return (
<Modal
          title="Recipe reviews"
          onClose={() => {
            setModal(null)
            setPreviewScreen("index")
          }}
        >
          <div className="space-y-5">
            {error && (
              <p role="alert" className="rounded-xl bg-red-100 px-4 py-3 text-sm text-red-800">
                {error}
              </p>
            )}
            {comments.map((comment) => {
              const ownComment = comment.userId === currentUserId
              const authorName = comment.authorName || (ownComment ? 'You' : 'Unknown user')
              const editing = editingCommentId === comment.id
              return (
                <div key={comment.id} className="flex gap-3">
                  <div className="grid size-9 shrink-0 aspect-square place-items-center overflow-hidden rounded-full bg-[var(--sage)] text-xs font-bold">
                    {comment.authorProfilePictureUrl ? (
                      <img
                        src={comment.authorProfilePictureUrl}
                        alt={`${authorName}'s profile`}
                        className="block size-full object-cover"
                      />
                    ) : (
                      authorName
                        .split(/\s+/)
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((part) => part[0]?.toUpperCase())
                        .join('') || 'U'
                    )}
                  </div>
                  <div className="flex-1 rounded-2xl bg-[var(--muted)] p-4 text-sm">
                    <div className="flex items-center justify-between">
                      <b>{authorName}</b>
                      <span className="flex text-[var(--accent)]">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span key={star} className={star <= comment.rating ? 'text-[var(--accent)]' : 'text-[var(--line)]'}>
                            <Icon name="star" size={14} />
                          </span>
                        ))}
                      </span>
                    </div>
                    {editing ? (
                      <textarea
                        value={draftText}
                        onChange={(event) => setDraftText(event.target.value)}
                        rows={3}
                        className="mt-2 w-full resize-none rounded-xl border border-[var(--line)] bg-[var(--paper)] p-3 outline-none focus:border-[var(--accent)]"
                      />
                    ) : (
                      <div className="mt-1 text-[var(--subtle)]">{comment.text}</div>
                    )}
                    {ownComment && (
                      <div className="mt-3 flex gap-4">
                        <button
                          onClick={() => editing ? onUpdate(comment.id) : (setEditingCommentId(comment.id), setDraftText(comment.text), setRating(comment.rating))}
                          className="text-xs font-semibold text-[var(--accent)]"
                        >
                          {editing ? 'Save' : 'Edit'}
                        </button>
                        <button
                          onClick={() => onDelete(comment.id)}
                          className="text-xs font-semibold text-[var(--subtle)] hover:text-[var(--ink)]"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
            {!editingCommentId && (
              <>
                <div>
                  <div className="mb-2 text-sm font-semibold">Your rating</div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button key={star} disabled={commentSubmitting} onClick={() => setRating(star)} aria-label={`${star} star rating`} className={star <= rating ? "text-[var(--accent)]" : "text-[var(--line)]"}>
                        <Icon name="star" size={26} />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  autoFocus
                  rows={3}
                  disabled={commentSubmitting}
                  value={draftText}
                  onChange={(event) => setDraftText(event.target.value)}
                  placeholder="What did you think of this recipe?"
                  className="w-full resize-none rounded-2xl border border-[var(--line)] bg-transparent p-4 outline-none focus:border-[var(--accent)]"
                />
                <Button
                  onClick={onPost}
                  disabled={commentSubmitting || !draftText.trim()}
                  className="w-full"
                >
                  {commentSubmitting ? 'Posting...' : 'Post review'}
                </Button>
              </>
            )}
          </div>
        </Modal>
  )
}
