"use client"

import { useEffect, useRef, useState } from "react"
import { Volume2, VolumeX } from "lucide-react"

const STORAGE_KEY = "teju-bgm-enabled"

export default function BackgroundMusic({ src = "/audio/teju_audio.mp3" }) {
  const audioRef = useRef(null)
  const [enabled, setEnabled] = useState(true)
  const [initialized, setInitialized] = useState(false)
  const [needsInteraction, setNeedsInteraction] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored !== null) {
      setEnabled(stored === "true")
    }
    setInitialized(true)
  }, [])

  useEffect(() => {
    if (!initialized) return
    localStorage.setItem(STORAGE_KEY, String(enabled))
    const audio = audioRef.current
    if (!audio) return
    if (enabled) {
      audio.volume = 0.5
      const playPromise = audio.play()
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.then(() => setNeedsInteraction(false)).catch(() => setNeedsInteraction(true))
      }
    } else {
      audio.pause()
    }
  }, [enabled, initialized])

  useEffect(() => {
    if (!enabled) return
    const handleUserGesture = () => {
      if (audioRef.current) {
        audioRef.current.play().then(() => setNeedsInteraction(false)).catch(() => setNeedsInteraction(true))
      }
    }
    window.addEventListener("pointerdown", handleUserGesture, { once: true })
    return () => {
      window.removeEventListener("pointerdown", handleUserGesture)
    }
  }, [enabled])

  const toggle = () => setEnabled((prev) => !prev)

  return (
    <>
      <audio
        ref={audioRef}
        src={src}
        loop
        playsInline
        className="hidden"
      />
      <div className="fixed bottom-6 right-6 flex flex-col items-end gap-2 z-50">
        {needsInteraction && (
          <span className="text-xs text-rose-100/80 bg-rose-500/20 border border-rose-400/40 px-3 py-1 rounded-full backdrop-blur">
            Tap anywhere to enable sound
          </span>
        )}
        <button
          type="button"
          onClick={toggle}
          className="flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/20 text-rose-50 px-4 py-2 text-sm border border-white/20 shadow-lg backdrop-blur transition"
        >
          {enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          {enabled ? "Sound on" : "Sound off"}
        </button>
      </div>
    </>
  )
}

