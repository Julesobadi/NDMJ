import type { Dispatch, SetStateAction, FormEvent } from 'react'
import type { Recipe, PreviewScreen, Ingredient } from '../../types'
import Modal from '../Modal'
import Icon from '../Icon'
import IconButton from '../IconButton'
import Button from '../Button'

type Props = {
  setModal: Dispatch<SetStateAction<"recipe" | "comment" | "profile" | null>>
  setPreviewScreen: Dispatch<SetStateAction<PreviewScreen>>
  setViewer: Dispatch<SetStateAction<"signedOut" | "member" | "guest" | "admin">>
}

export default function ProfileDialog({ setModal, setPreviewScreen, setViewer }: Props) {
  return (
<Modal
          title="Your profile"
          onClose={() => {
            setModal(null)
            setPreviewScreen("index")
          }}
        >
          <div className="flex flex-col items-center">
            <div className="relative grid size-24 place-items-center rounded-full bg-[var(--sage)] text-2xl font-bold">
              JD
              <IconButton
                icon="upload"
                label="Update profile photo"
                className="absolute -bottom-1 -right-1 border border-[var(--line)] shadow-md"
              />
            </div>
            <div className="mt-4 font-serif text-2xl">Jamie Doe</div>
            <div className="mt-1 text-sm text-[var(--subtle)]">
              12 recipes · 340 followers
            </div>
            <div className="mt-7 grid w-full grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => setModal(null)}>
                <Icon name="edit" />
                Edit profile
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setModal(null)
                  setViewer("signedOut")
                  setPreviewScreen("login")
                }}
              >
                Sign out
              </Button>
            </div>
          </div>
        </Modal>
  )
}
