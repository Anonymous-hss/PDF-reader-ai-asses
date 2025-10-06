"use client"

import { useParams } from "next/navigation"
import { ChatWindow } from "@/components/chat-window"
import { Header } from "@/components/header"

export default function ChatPage() {
  const params = useParams()
  const threadId = params.threadId as string

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-6">
        <ChatWindow threadId={threadId} />
      </main>
    </div>
  )
}
