const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"

export interface UploadResponse {
  docId: string
  title: string
  pageCount: number
}

export interface IngestResponse {
  status: string
  chunks: number
}

export async function uploadPDF(file: File): Promise<UploadResponse> {
  const formData = new FormData()
  formData.append("file", file)

  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: "POST",
    body: formData,
  })

  if (!response.ok) {
    throw new Error("Upload failed")
  }

  return response.json()
}

export async function ingestDocument(docId: string): Promise<IngestResponse> {
  const response = await fetch(`${API_BASE_URL}/ingest/${docId}`, {
    method: "POST",
  })

  if (!response.ok) {
    throw new Error("Ingestion failed")
  }

  return response.json()
}

export async function sendMessage(
  docId: string,
  message: string,
  onToken: (token: string) => void,
  onSources: (sources: any[]) => void,
): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      docId,
      message,
      topK: 6,
      temperature: 0.7,
    }),
  })

  if (!response.ok) {
    throw new Error("Chat request failed")
  }

  const reader = response.body?.getReader()
  const decoder = new TextDecoder()

  if (!reader) {
    throw new Error("No response body")
  }

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    const chunk = decoder.decode(value)
    const lines = chunk.split("\n")

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const data = JSON.parse(line.slice(6))

        if (data.token) {
          onToken(data.token)
        } else if (data.sources) {
          onSources(data.sources)
        }
      }
    }
  }
}

export async function textToSpeech(text: string): Promise<Blob> {
  const response = await fetch(`${API_BASE_URL}/tts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text, voice: "alloy" }),
  })

  if (!response.ok) {
    throw new Error("TTS request failed")
  }

  return response.blob()
}

export async function speechToText(audioBlob: Blob): Promise<string> {
  const formData = new FormData()
  formData.append("file", audioBlob, "audio.webm")

  const response = await fetch(`${API_BASE_URL}/stt`, {
    method: "POST",
    body: formData,
  })

  if (!response.ok) {
    throw new Error("STT request failed")
  }

  const data = await response.json()
  return data.text
}
