import { supabase } from '@/lib/supabase'

const MAX_PHOTO_BYTES = 5 * 1024 * 1024 // 5 MB

/**
 * Uploads a diary photo to the user's folder in the `diary-photos` Supabase bucket
 * and returns its public URL.
 */
export async function uploadDiaryPhoto(userId: string, file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (JPG, PNG, WebP, etc.).')
  }

  if (file.size > MAX_PHOTO_BYTES) {
    throw new Error('Photo must be smaller than 5 MB.')
  }

  const rawExt = file.name.split('.').pop()?.toLowerCase() ?? 'jpg'
  const safeExt = rawExt.replace(/[^a-z0-9]/g, '') || 'jpg'
  const filePath = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`

  const { error: uploadError } = await supabase.storage
    .from('diary-photos')
    .upload(filePath, file)

  if (uploadError) {
    throw new Error(uploadError.message)
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from('diary-photos').getPublicUrl(filePath)

  return publicUrl
}
