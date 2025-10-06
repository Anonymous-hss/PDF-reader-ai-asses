export interface Source {
  chunkId: string
  page: number
  score: number
  text: string
}

export interface ChatMessage {
  id: string
  role: "user" | "assistant" | "system"
  text: string
  createdAt: Date
  sources?: Source[]
  audioUrl?: string
}
