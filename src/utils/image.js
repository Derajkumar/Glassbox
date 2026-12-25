const MAX_INPUT_BYTES = 15 * 1024 * 1024

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read the selected image.'))
    reader.readAsDataURL(file)
  })
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('The selected file could not be decoded as an image.'))
    img.src = src
  })
}

/**
 * Compresses an uploaded image into a Firestore-safe JPEG data URL.
 * Keeps output strictly under `maxChars` so documents stay comfortably below 1 MiB.
 */
export async function compressImageForFirestore(
  file,
  { maxDimension = 1080, maxChars = 480000, initialQuality = 0.82 } = {},
) {
  if (!file) throw new Error('No file selected.')
  if (!file.type || !file.type.startsWith('image/')) {
    throw new Error('Please choose a PNG, JPG, or WebP image file.')
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('Image is too large. Please pick a photo smaller than 15 MB.')
  }

  const rawDataUrl = await readFileAsDataURL(file)
  const img = await loadImage(rawDataUrl)

  let width = img.naturalWidth || img.width
  let height = img.naturalHeight || img.height
  const scale = Math.min(1, maxDimension / Math.max(width, height))
  width = Math.max(1, Math.round(width * scale))
  height = Math.max(1, Math.round(height * scale))

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas image processing is unavailable in this browser.')

  let quality = initialQuality
  let dataUrl = ''

  for (let attempt = 0; attempt < 6; attempt += 1) {
    canvas.width = width
    canvas.height = height
    ctx.fillStyle = '#FFFDF9'
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(img, 0, 0, width, height)

    dataUrl = canvas.toDataURL('image/jpeg', quality)
    if (dataUrl.length <= maxChars) return dataUrl

    if (quality > 0.45) {
      quality = Number((quality - 0.12).toFixed(2))
    } else {
      width = Math.max(240, Math.round(width * 0.78))
      height = Math.max(240, Math.round(height * 0.78))
    }
  }

  if (dataUrl.length > maxChars) {
    throw new Error('Could not compress this image small enough. Please choose a simpler photo.')
  }
  return dataUrl
}
