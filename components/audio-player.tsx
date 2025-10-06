"use client"

import { useState, useRef, useEffect } from "react"
import { Volume2, VolumeX, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { textToSpeech } from "@/lib/api"

interface AudioPlayerProps {
  text: string
  autoPlay?: boolean
}

export function AudioPlayer({ text, autoPlay = false }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const audioUrlRef = useRef<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    return () => {
      // Cleanup audio URL on unmount
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current)
      }
    }
  }, [])

  const handlePlay = async () => {
    if (isPlaying) {
      // Stop current playback
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      }
      setIsPlaying(false)
      return
    }

    setIsLoading(true)

    try {
      // Generate audio if not already cached
      if (!audioUrlRef.current) {
        const audioBlob = await textToSpeech(text)
        audioUrlRef.current = URL.createObjectURL(audioBlob)
      }

      // Create and play audio
      const audio = new Audio(audioUrlRef.current)
      audioRef.current = audio

      audio.onended = () => {
        setIsPlaying(false)
      }

      audio.onerror = () => {
        setIsPlaying(false)
        toast({
          title: "Playback error",
          description: "Could not play audio",
          variant: "destructive",
        })
      }

      await audio.play()
      setIsPlaying(true)
    } catch (error) {
      toast({
        title: "Audio generation failed",
        description: "Could not generate speech. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (autoPlay && text) {
      handlePlay()
    }
  }, [autoPlay, text])

  return (
    <Button
      size="sm"
      variant="ghost"
      onClick={handlePlay}
      disabled={isLoading}
      className="h-6 px-2"
      title={isPlaying ? "Stop audio" : "Play audio"}
    >
      {isLoading ? (
        <Loader2 className="h-3 w-3 animate-spin" />
      ) : isPlaying ? (
        <VolumeX className="h-3 w-3" />
      ) : (
        <Volume2 className="h-3 w-3" />
      )}
    </Button>
  )
}
