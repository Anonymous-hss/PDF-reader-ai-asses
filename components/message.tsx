"use client"

import { User, Bot } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { AudioPlayer } from "@/components/audio-player"
import type { ChatMessage, Source } from "@/lib/types"

interface MessageProps {
  message: ChatMessage
  onSourceClick: (source: Source) => void
}

export function Message({ message, onSourceClick }: MessageProps) {
  const isUser = message.role === "user"

  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
          <Bot className="h-4 w-4 text-primary" />
        </div>
      )}

      <div className={`flex-1 max-w-[80%] space-y-2 ${isUser ? "items-end" : "items-start"}`}>
        <div className={`rounded-lg px-4 py-3 ${isUser ? "bg-primary text-primary-foreground ml-auto" : "bg-muted"}`}>
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.text}</p>
        </div>

        {!isUser && message.text && message.sources && message.sources.length > 0 && (
          <div className="flex flex-wrap gap-2 items-center">
            {message.sources.map((source, idx) => (
              <Badge
                key={idx}
                variant="outline"
                className="cursor-pointer hover:bg-accent"
                onClick={() => onSourceClick(source)}
              >
                Page {source.page} ({(source.score * 100).toFixed(0)}%)
              </Badge>
            ))}
            <AudioPlayer text={message.text} />
          </div>
        )}
      </div>

      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center">
          <User className="h-4 w-4 text-primary-foreground" />
        </div>
      )}
    </div>
  )
}
