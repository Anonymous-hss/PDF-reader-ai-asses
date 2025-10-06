"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Message } from "@/components/message"
import { SourcePanel } from "@/components/source-panel"
import { VoiceRecorder } from "@/components/voice-recorder"
import { useToast } from "@/hooks/use-toast"
import { sendMessage } from "@/lib/api"
import type { ChatMessage, Source } from "@/lib/types"

interface ChatWindowProps {
  threadId: string
}

export function ChatWindow({ threadId }: ChatWindowProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState("")
  const [isStreaming, setIsStreaming] = useState(false)
  const [selectedSource, setSelectedSource] = useState<Source | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || isStreaming) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      text: input,
      createdAt: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsStreaming(true)

    const assistantMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      text: "",
      createdAt: new Date(),
      sources: [],
    }

    setMessages((prev) => [...prev, assistantMessage])

    try {
      await sendMessage(
        threadId,
        input,
        (token) => {
          setMessages((prev) => {
            const updated = [...prev]
            const lastMsg = updated[updated.length - 1]
            if (lastMsg.role === "assistant") {
              lastMsg.text += token
            }
            return updated
          })
        },
        (sources) => {
          setMessages((prev) => {
            const updated = [...prev]
            const lastMsg = updated[updated.length - 1]
            if (lastMsg.role === "assistant") {
              lastMsg.sources = sources
            }
            return updated
          })
        },
      )
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      })
    } finally {
      setIsStreaming(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleVoiceTranscript = (transcript: string) => {
    setInput(transcript)
  }

  return (
    <div className="flex gap-4 h-[calc(100vh-8rem)]">
      <Card className="flex-1 flex flex-col">
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {messages.map((message) => (
              <Message key={message.id} message={message} onSourceClick={setSelectedSource} />
            ))}
            <div ref={scrollRef} />
          </div>
        </ScrollArea>

        <div className="p-4 border-t">
          <div className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about the document..."
              className="min-h-[60px] resize-none"
              disabled={isStreaming}
            />
            <div className="flex flex-col gap-2">
              <VoiceRecorder onTranscript={handleVoiceTranscript} disabled={isStreaming} />
              <Button size="icon" onClick={handleSend} disabled={!input.trim() || isStreaming}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {selectedSource && <SourcePanel source={selectedSource} onClose={() => setSelectedSource(null)} />}
    </div>
  )
}
