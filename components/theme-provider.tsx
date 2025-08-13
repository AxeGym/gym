"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import type { ThemeProviderProps } from "next-themes"

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}

export function useTheme() {
  const [mounted, setMounted] = React.useState(false)
  const { theme, setTheme, resolvedTheme } = React.useContext(
    React.createContext({
      theme: "light",
      setTheme: (theme: string) => {},
      resolvedTheme: "light",
    }),
  )

  React.useEffect(() => {
    setMounted(true)
  }, [])

  // Use next-themes if available, otherwise fallback to localStorage
  const [localTheme, setLocalTheme] = React.useState("light")

  React.useEffect(() => {
    const stored = localStorage.getItem("theme")
    if (stored) {
      setLocalTheme(stored)
      document.documentElement.classList.toggle("dark", stored === "dark")
    }
  }, [])

  const handleSetTheme = (newTheme: string) => {
    setLocalTheme(newTheme)
    localStorage.setItem("theme", newTheme)
    document.documentElement.classList.toggle("dark", newTheme === "dark")
  }

  if (!mounted) {
    return { theme: "light", setTheme: () => {} }
  }

  return {
    theme: localTheme,
    setTheme: handleSetTheme,
  }
}
