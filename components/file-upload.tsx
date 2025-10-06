"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Upload, FileText, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast"
import { uploadPDF, ingestDocument } from "@/lib/api"

export function FileUpload() {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [ingesting, setIngesting] = useState(false)
  const [progress, setProgress] = useState(0)
  const router = useRouter()
  const { toast } = useToast()

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const droppedFile = e.dataTransfer.files[0]
      if (droppedFile?.type === "application/pdf") {
        setFile(droppedFile)
      } else {
        toast({
          title: "Invalid file type",
          description: "Please upload a PDF file",
          variant: "destructive",
        })
      }
    },
    [toast],
  )

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
    }
  }

  const handleUpload = async () => {
    if (!file) return

    try {
      setUploading(true)
      setProgress(30)

      // Upload PDF
      const uploadResult = await uploadPDF(file)
      setProgress(60)

      // Ingest document
      setIngesting(true)
      await ingestDocument(uploadResult.docId)
      setProgress(100)

      toast({
        title: "Success!",
        description: `${uploadResult.title} is ready for questions`,
      })

      // Navigate to chat
      setTimeout(() => {
        router.push(`/chat/${uploadResult.docId}`)
      }, 500)
    } catch (error) {
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      })
      setProgress(0)
    } finally {
      setUploading(false)
      setIngesting(false)
    }
  }

  return (
    <Card className="p-8">
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className="border-2 border-dashed rounded-lg p-12 text-center space-y-4 hover:border-primary/50 transition-colors"
      >
        {!file ? (
          <>
            <div className="flex justify-center">
              <Upload className="h-12 w-12 text-muted-foreground" />
            </div>
            <div className="space-y-2">
              <p className="text-lg font-medium">Drop your PDF here</p>
              <p className="text-sm text-muted-foreground">or click to browse (max 25MB)</p>
            </div>
            <input type="file" accept=".pdf" onChange={handleFileChange} className="hidden" id="file-input" />
            <Button asChild variant="outline">
              <label htmlFor="file-input" className="cursor-pointer">
                Browse Files
              </label>
            </Button>
          </>
        ) : (
          <>
            <div className="flex justify-center">
              <FileText className="h-12 w-12 text-primary" />
            </div>
            <div className="space-y-2">
              <p className="font-medium">{file.name}</p>
              <p className="text-sm text-muted-foreground">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
            </div>

            {(uploading || ingesting) && (
              <div className="space-y-2">
                <Progress value={progress} />
                <p className="text-sm text-muted-foreground">{ingesting ? "Processing document..." : "Uploading..."}</p>
              </div>
            )}

            <div className="flex gap-2 justify-center">
              <Button onClick={handleUpload} disabled={uploading || ingesting}>
                {uploading || ingesting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing
                  </>
                ) : (
                  "Upload & Process"
                )}
              </Button>
              <Button variant="outline" onClick={() => setFile(null)} disabled={uploading || ingesting}>
                Cancel
              </Button>
            </div>
          </>
        )}
      </div>
    </Card>
  )
}
