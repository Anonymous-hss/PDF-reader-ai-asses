import { FileUpload } from "@/components/file-upload"
import { Header } from "@/components/header"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold tracking-tight">PDF Q&A with Voice</h1>
            <p className="text-lg text-muted-foreground">
              Upload a PDF document and ask questions about its content using text or voice
            </p>
          </div>

          <FileUpload />
        </div>
      </main>
    </div>
  )
}
