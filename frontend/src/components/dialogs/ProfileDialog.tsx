import { useEffect, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import type { PreviewScreen } from '../../types'
import Modal from '../Modal'
import Icon from '../Icon'
import IconButton from '../IconButton'
import Button from '../Button'

type Profile = {
  name: string
  email: string
  bio: string
  profilePictureUrl: string
  theme: 'light' | 'dark'
}

type Props = {
  name: string
  setModal: Dispatch<
    SetStateAction<'recipe' | 'comment' | 'profile' | null>
  >
  setPreviewScreen: Dispatch<SetStateAction<PreviewScreen>>
  onProfileUpdated: (name: string) => void
  onSignOut: () => void
}

export default function ProfileDialog({
  name,
  setModal,
  setPreviewScreen,
  onProfileUpdated,
  onSignOut,
}: Props) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function loadProfile() {
      try {
        const response = await fetch('/api/auth/profile', {
          credentials: 'include',
        })

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.error || 'Could not load profile.')
        }

        if (active) {
          setProfile(result.profile)
        }
      } catch (error) {
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : 'Could not load profile.',
          )
        }
      }
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [])
  function uploadProfilePhoto() {
  if (!profile) return

  if (!window.cloudinary) {
    setError('Photo uploader is still loading. Please try again.')
    return
  }

  setError(null)

  const widget = window.cloudinary.createUploadWidget(
    {
      cloudName: 'keni8bkg',
      uploadPreset: 'ndmj-profile-photos',
      sources: ['local'],
      multiple: false,
      resourceType: 'image',
      clientAllowedFormats: ['jpg', 'jpeg', 'png', 'webp'],
      maxImageFileSize: 2 * 1024 * 1024,
    },
    (error, result) => {
      if (error) {
        setError('Could not upload your photo. Please try again.')
        return
      }

      if (result?.event === 'success') {
        const photoUrl = result.info?.secure_url

        if (photoUrl) {
          setProfile((current) =>
            current
              ? { ...current, profilePictureUrl: photoUrl }
              : current,
          )
          setEditing(true)
        }
      }
    },
  )

  widget.open()
}

  async function saveProfile() {
    if (!profile || saving) return

    setSaving(true)
    setError(null)

    try {
      const response = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: profile.name,
          profilePictureUrl: profile.profilePictureUrl,
          bio: profile.bio,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Could not save profile.')
      }

      setProfile(result.profile)
      onProfileUpdated(result.profile.name)
      setEditing(false)
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Could not save profile.',
      )
    } finally {
      setSaving(false)
    }
  }

  const displayName = profile?.name ?? name
  const initials = displayName
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <Modal
      title="Your profile"
      onClose={() => {
        setModal(null)
        setPreviewScreen('index')
      }}
    >
      <div className="flex flex-col items-center">
        <div className="relative size-24 shrink-0">
          <div className="grid size-full aspect-square place-items-center overflow-hidden rounded-full bg-[var(--sage)] text-2xl font-bold">
            {profile?.profilePictureUrl ? (
              <img
                src={profile.profilePictureUrl}
                alt="Your profile"
                className="block size-full object-cover"
              />
            ) : (
              initials
            )}
          </div>
          <IconButton
            icon="upload"
            label="Update profile photo"
            onClick={uploadProfilePhoto}
            className="absolute -bottom-1 -right-1 border border-[var(--line)] shadow-md"
          />
        </div>

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {error}
          </p>
        )}

        {!profile && !error && (
          <p className="mt-4 text-sm">Loading profile...</p>
        )}

        {editing && profile ? (
          <div className="mt-4 w-full space-y-4">
            <label className="block text-sm">
              Name
              <input
                required
                maxLength={100}
                disabled={saving}
                className="mt-1 w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] p-2 text-[var(--ink)]"
                value={profile.name}
                onChange={(event) =>
                  setProfile({
                    ...profile,
                    name: event.target.value,
                  })
                }
              />
            </label>

            <label className="block text-sm">
              Bio
              <textarea
                rows={4}
                maxLength={1000}
                disabled={saving}
                className="mt-1 w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] p-2 text-[var(--ink)]"
                value={profile.bio}
                onChange={(event) =>
                  setProfile({
                    ...profile,
                    bio: event.target.value,
                  })
                }
              />
            </label>
          </div>
        ) : (
          <>
            <div className="mt-4 font-serif text-2xl">
              {displayName}
            </div>

            <div className="mt-1 text-sm text-[var(--subtle)]">
              {profile?.email}
            </div>

            {profile && (
              <p className="mt-3 text-center text-sm">
                {profile.bio || 'No bio added yet.'}
              </p>
            )}
          </>
        )}

        <div className="mt-7 grid w-full grid-cols-2 gap-3">
          {editing ? (
            <Button
              onClick={saveProfile}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save profile'}
            </Button>
          ) : (
            <Button
              variant="secondary"
              disabled={!profile}
              onClick={() => {
                setError(null)
                setEditing(true)
              }}
            >
              <Icon name="edit" />
              Edit profile
            </Button>
          )}

          <Button
            variant="ghost"
            disabled={saving}
            onClick={onSignOut}
          >
            Sign out
          </Button>
        </div>
      </div>
    </Modal>
  )
}