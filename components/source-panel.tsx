"use client"

import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { Source } from "@/lib/types"

interface SourcePanelProps {
  source: Source
  onClose: () => void
}

export function SourcePanel({ source, onClose }: SourcePanelProps) {
  return (
    <Card className="w-96 flex flex-col">
      <div className="p-4 border-b flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Source</h3>
          <p className="text-sm text-muted-foreground">
            Page {source.page} • {(source.score * 100).toFixed(0)}% match
          </p>
        </div>
        <Button size="icon" variant="ghost" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium mb-2">Excerpt</h4>
            <p className="text-sm leading-relaxed text-muted-foreground">{source.text}</p>
          </div>
        </div>
      </ScrollArea>
    </Card>
  )
}
