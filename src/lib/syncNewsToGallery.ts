import { supabase } from '@/lib/supabase'

/**
 * Automatically sync a news post image to the gallery
 * Creates a "News Posts" album if it doesn't exist
 */
export async function syncNewsImageToGallery(
  imageUrl: string,
  title: string,
  eventDate: string
) {
  try {
    if (!imageUrl) return // Skip if no image

    // 1. Find or create "News Posts" album
    const { data: existingAlbum } = await supabase
      .from('albums')
      .select('id')
      .eq('title', 'News Posts')
      .eq('category', 'News')
      .single()

    let albumId: string

    if (existingAlbum) {
      albumId = existingAlbum.id
    } else {
      // Create the album
      const { data: newAlbum, error: createError } = await supabase
        .from('albums')
        .insert([{
          title: 'News Posts',
          category: 'News',
          event_date: eventDate,
        }])
        .select('id')
        .single()

      if (createError) throw createError
      albumId = newAlbum.id
    }

    // 2. Add the image to gallery
    const { error: photoError } = await supabase
      .from('gallery')
      .insert([{
        album_id: albumId,
        url: imageUrl,
        caption: title,
        created_at: new Date().toISOString(),
      }])

    if (photoError) throw photoError

    return { success: true, albumId }
  } catch (error) {
    console.error('Failed to sync news image to gallery:', error)
    // Don't throw - this is a secondary operation
    return { success: false }
  }
}
