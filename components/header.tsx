import Link from "next/link"
import { FileText } from "lucide-react"

export function Header() {
  return (
    <header className="border-b">
      <div className="container mx-auto px-4 py-4">
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <FileText className="h-6 w-6" />
          <span className="font-semibold text-lg">PDF Q&A</span>
        </Link>
      </div>
    </header>
  )
}
