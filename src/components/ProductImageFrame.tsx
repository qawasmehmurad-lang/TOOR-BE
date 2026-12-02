import { useEffect, useState } from 'react'

type ProductImageFrameProps = {
  src: string
  alt: string
  imageClassName?: string
  isDarkProduct?: boolean
  images?: string[]
  spinVideoUrl?: string | null
}

function detectDarkProduct(image: HTMLImageElement): boolean {
  if (!image.naturalWidth || !image.naturalHeight) return false

  const canvas = document.createElement('canvas')
  const sampleSize = 64
  canvas.width = sampleSize
  canvas.height = sampleSize

  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return false

  try {
    context.drawImage(image, 0, 0, sampleSize, sampleSize)
    const pixels = context.getImageData(0, 0, sampleSize, sampleSize).data
    let visiblePixels = 0
    let darkPixels = 0
    let luminanceTotal = 0

    // Focus on the central 60% to reduce the influence of a bright photo background.
    for (let y = 13; y < 51; y += 2) {
      for (let x = 13; x < 51; x += 2) {
        const offset = (y * sampleSize + x) * 4
        const alpha = pixels[offset + 3]
        if (alpha < 32) continue

        const luminance =
          0.2126 * pixels[offset] +
          0.7152 * pixels[offset + 1] +
          0.0722 * pixels[offset + 2]

        visiblePixels += 1
        luminanceTotal += luminance
        if (luminance < 82) darkPixels += 1
      }
    }

    if (!visiblePixels) return false
    const darkRatio = darkPixels / visiblePixels
    const averageLuminance = luminanceTotal / visiblePixels
    return darkRatio >= 0.34 && averageLuminance < 112
  } catch {
    // Some remote image hosts block canvas pixel access; keep the original image unchanged.
    return false
  }
}

export default function ProductImageFrame({
  src,
  alt,
  imageClassName = '',
  isDarkProduct,
  images = [],
  spinVideoUrl,
}: ProductImageFrameProps) {
  const spinImages = Array.from(new Set(images.filter(Boolean)))
  const spinStepMs = spinImages.length >= 12 ? 240 : spinImages.length >= 6 ? 420 : 700
  const spinSignature = spinImages.join('|')
  const [spinIndex, setSpinIndex] = useState(0)
  const [detectedDark, setDetectedDark] = useState(false)

  useEffect(() => {
    if (spinVideoUrl || spinImages.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => setSpinIndex(index => (index + 1) % spinImages.length), spinStepMs)
    return () => window.clearInterval(timer)
  }, [spinVideoUrl, spinSignature, spinStepMs])

  useEffect(() => {
    let cancelled = false
    if (!src) {
      setDetectedDark(false)
      return
    }
    if (typeof isDarkProduct === 'boolean') {
      setDetectedDark(isDarkProduct)
      return
    }

    setDetectedDark(false)
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.decoding = 'async'
    image.onload = () => {
      if (!cancelled) setDetectedDark(detectDarkProduct(image))
    }
    image.onerror = () => {
      if (!cancelled) setDetectedDark(false)
    }
    image.src = src

    return () => {
      cancelled = true
      image.onload = null
      image.onerror = null
    }
  }, [src, isDarkProduct])

  return (
    <div className={`toor-product-image-box${detectedDark ? ' is-dark-product' : ''}`}>
      {spinVideoUrl ? (
        <video
          className={`toor-product-img toor-product-spin-video ${imageClassName}`.trim()}
          src={spinVideoUrl}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={`عرض 360 درجة للمنتج: ${alt}`}
        />
      ) : spinImages.length > 1 ? (
        <img
          key={spinImages[spinIndex]}
          className={`toor-product-img toor-product-spin-frame ${imageClassName}`.trim()}
          src={spinImages[spinIndex] || src}
          alt={alt}
          loading="lazy"
          decoding="async"
          style={{ transform: `perspective(900px) rotateY(${spinIndex % 2 === 0 ? '-7deg' : '7deg'}) scale(1.025)` }}
        />
      ) : src ? (
        <img
          className={`toor-product-img ${imageClassName}`.trim()}
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
        />
      ) : (
        <div className="toor-product-image-placeholder" aria-hidden="true">
          <span>TOOR BE</span>
        </div>
      )}
    </div>
  )
}
