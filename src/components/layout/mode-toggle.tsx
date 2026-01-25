"use client"

import * as React from "react"
import { Check, Moon, Sun, Monitor, Languages, Palette } from "lucide-react"
import { useTheme } from "next-themes"
import { useLanguage } from "@/contexts"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"

// Reduced to requested 4 colors + Default (Zinc) for reset
const themes = [
  { name: "Default", value: "zinc", color: "bg-zinc-500" },
  { name: "Red", value: "red", color: "bg-red-500" },
  { name: "Green", value: "green", color: "bg-green-500" },
  { name: "Blue", value: "blue", color: "bg-blue-500" },
  { name: "Violet", value: "violet", color: "bg-violet-500" },
]

export function ModeToggle() {
  const { theme, setTheme } = useTheme()
  const { language, setLanguage, t } = useLanguage()
  const [mounted, setMounted] = React.useState(false)
  const [activeColor, setActiveColor] = React.useState('zinc')

  // Avoid hydration mismatch
  React.useEffect(() => {
    setMounted(true)
    const savedColor = localStorage.getItem('color-theme') || 'zinc'
    setActiveColor(savedColor)
    document.documentElement.setAttribute('data-theme', savedColor)
  }, [])

  const handleColorChange = (colorValue: string) => {
    document.documentElement.setAttribute('data-theme', colorValue)
    localStorage.setItem('color-theme', colorValue)
    setActiveColor(colorValue)
  }

  if (!mounted) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-9 w-9">
          <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>{t('mode')}</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => setTheme("light")}>
          <Sun className="mr-2 h-4 w-4" /> {t('light')}
          {theme === 'light' && <Check className="ml-auto h-4 w-4" />}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          <Moon className="mr-2 h-4 w-4" /> {t('dark')}
          {theme === 'dark' && <Check className="ml-auto h-4 w-4" />}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>
          <Monitor className="mr-2 h-4 w-4" /> {t('system')}
          {theme === 'system' && <Check className="ml-auto h-4 w-4" />}
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuLabel>{t('language')}</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => setLanguage('en')}>
          <Languages className="mr-2 h-4 w-4" /> {t('english')}
          {language === 'en' && <Check className="ml-auto h-4 w-4" />}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLanguage('id')}>
          <Languages className="mr-2 h-4 w-4" /> {t('indonesian')}
          {language === 'id' && <Check className="ml-auto h-4 w-4" />}
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuLabel>{t('color')}</DropdownMenuLabel>
        <div className="grid grid-cols-5 gap-1 p-2">
          {themes.map((tItem) => (
            <Button
              key={tItem.value}
              variant={"outline"}
              size="icon"
              className={`h-8 w-8 rounded-full ${activeColor === tItem.value ? 'ring-2 ring-primary ring-offset-2' : ''}`}
              onClick={() => handleColorChange(tItem.value)}
              title={tItem.name}
            >
              <div className={`h-4 w-4 rounded-full ${tItem.color}`} />
              <span className="sr-only">{tItem.name}</span>
            </Button>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}