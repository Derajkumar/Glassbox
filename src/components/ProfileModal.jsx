import { useEffect, useState } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'
import { Avatar, Button, Modal } from './ui'
import { saveUserProfile } from '../firebase/api'
import { compressImageForFirestore } from '../utils/image'

export default function ProfileModal({ open, onClose, user, profile, onSaved, toast }) {
  const [displayName, setDisplayName] = useState('')
  const [isArtisan, setIsArtisan] = useState(false)
  const [craft, setCraft] = useState('')
  const [city, setCity] = useState('')
  const [bio, setBio] = useState('')
  const [avatarDataUrl, setAvatarDataUrl] = useState(null)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (open && profile) {
      setDisplayName(profile.displayName || user?.displayName || '')
      setIsArtisan(Boolean(profile.isArtisan))
      setCraft(profile.craft || '')
      setCity(profile.city || '')
      setBio(profile.bio || '')
      setAvatarDataUrl(profile.avatarDataUrl || null)
    }
  }, [open, profile, user])

  const handleAvatar = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    try {
      const compressed = await compressImageForFirestore(file, {
        maxDimension: 420,
        maxChars: 180000,
      })
      setAvatarDataUrl(compressed)
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!displayName.trim()) {
      toast('Please enter a display name.', 'error')
      return
    }
    setBusy(true)
    try {
      await saveUserProfile(user.uid, {
        displayName,
        isArtisan,
        craft,
        city,
        bio,
        avatarDataUrl,
      })
      onSaved?.()
      toast('Profile saved.')
      onClose()
    } catch (err) {
      toast(err.message || 'Could not update profile.', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} eyebrow="Account settings" title="Edit your profile">
      <form onSubmit={handleSave} className="space-y-4">
        <div className="flex items-center gap-4 rounded-2xl border border-sand-200 bg-sand-100/70 p-4">
          <Avatar name={displayName || user?.email} src={avatarDataUrl} size="xl" />
          <div className="space-y-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-sand-300 bg-ivory px-3 py-1.5 text-xs font-semibold text-espresso hover:bg-sand-100">
              {uploading ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
              {uploading ? 'Optimizing…' : 'Upload photo'}
              <input type="file" accept="image/*" className="sr-only" onChange={handleAvatar} />
            </label>
            {avatarDataUrl && (
              <button
                type="button"
                onClick={() => setAvatarDataUrl(null)}
                className="ml-2 inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline"
              >
                <Trash2 size={13} /> Remove
              </button>
            )}
            <p className="text-[11px] text-taupe">Compressed automatically for fast loading.</p>
          </div>
        </div>

        <div>
          <label htmlFor="profile-name" className="mb-1.5 block text-xs font-semibold text-espresso">
            Display name <span className="text-clay-600">*</span>
          </label>
          <input
            id="profile-name"
            type="text"
            required
            maxLength={80}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="field-input"
          />
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-sand-300 bg-sand-100/50 p-3.5">
          <input
            type="checkbox"
            checked={isArtisan}
            onChange={(e) => setIsArtisan(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-clay-500"
          />
          <span>
            <span className="block text-xs font-semibold text-espresso">
              List my studio on the public Makers gallery
            </span>
            <span className="mt-0.5 block text-[11px] text-walnut">
              Shows your name, craft, city, and bio on the Glassbox homepage (never your email).
            </span>
          </span>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-craft" className="mb-1.5 block text-xs font-semibold text-espresso">
              Craft / specialty
            </label>
            <input
              id="profile-craft"
              type="text"
              maxLength={100}
              value={craft}
              onChange={(e) => setCraft(e.target.value)}
              placeholder="e.g. Pottery & ceramics"
              className="field-input"
            />
          </div>
          <div>
            <label htmlFor="profile-city" className="mb-1.5 block text-xs font-semibold text-espresso">
              City / state
            </label>
            <input
              id="profile-city"
              type="text"
              maxLength={100}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Kochi, Kerala"
              className="field-input"
            />
          </div>
        </div>

        <div>
          <label htmlFor="profile-bio" className="mb-1.5 block text-xs font-semibold text-espresso">
            Bio
          </label>
          <textarea
            id="profile-bio"
            rows={3}
            maxLength={500}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share a little about your materials, story, or what you love commissioning..."
            className="field-input resize-y"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy || uploading}>
            {busy && <Loader2 size={14} className="animate-spin" />}
            Save profile
          </Button>
        </div>
      </form>
    </Modal>
  )
}
