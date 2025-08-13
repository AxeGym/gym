"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, Database } from "lucide-react"
import { isSupabaseConfigured } from "@/lib/supabase"

export function SetupGuide() {
  const isConfigured = isSupabaseConfigured()

  if (isConfigured) return null

  return (
    <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20 dark:border-yellow-800 mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
          <AlertCircle className="h-5 w-5" />
          Setup Required
        </CardTitle>
        <CardDescription className="text-yellow-700 dark:text-yellow-300">
          The app is currently running in offline mode using localStorage
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
          <span className="text-sm text-yellow-800 dark:text-yellow-200">
            All data is stored locally in your browser
          </span>
          <Badge
            variant="outline"
            className="bg-yellow-100 dark:bg-yellow-900/40 border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200"
          >
            Offline Mode
          </Badge>
        </div>

        <div className="text-xs text-yellow-700 dark:text-yellow-300 bg-yellow-100 dark:bg-yellow-900/40 p-3 rounded-lg">
          <p className="font-medium mb-2">To enable cloud storage with Supabase:</p>
          <ol className="list-decimal list-inside space-y-1">
            <li>Create a Supabase project at supabase.com</li>
            <li>Add these environment variables to your .env.local file:</li>
          </ol>
          <div className="mt-2 p-2 bg-yellow-200 dark:bg-yellow-800/40 rounded font-mono text-xs">
            <div>NEXT_PUBLIC_SUPABASE_URL=your_supabase_url</div>
            <div>NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
