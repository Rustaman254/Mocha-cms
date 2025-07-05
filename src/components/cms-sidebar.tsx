import React from 'react'
import { Button } from '@/components/ui/button'
import { ChevronRight } from 'lucide-react'

interface CMSSidebarProps {
  sections: string[]
  currentSection: string | null
  onSectionChange: (section: string) => void
  formatLabel: (str: string) => string
}

export const CMSSidebar: React.FC<CMSSidebarProps> = ({
  sections,
  currentSection,
  onSectionChange,
  formatLabel
}) => {
  return (
    <nav className="p-6 space-y-2 pb-8">
      {sections.map((section) => (
        <Button
          key={section}
          variant={currentSection === section ? "default" : "ghost"}
          className={`
            w-full justify-start text-left font-serif font-medium
            ${currentSection === section 
              ? 'bg-coffee-600 text-white shadow-inner' 
              : 'text-cream-200 hover:bg-coffee-700 hover:text-white'
            }
          `}
          onClick={() => onSectionChange(section)}
        >
          <span className="flex-1">{formatLabel(section)}</span>
          {currentSection === section && (
            <ChevronRight className="h-4 w-4 ml-2" />
          )}
        </Button>
      ))}
      
      {sections.length === 0 && (
        <div className="text-center text-cream-400 py-8">
          <p>No content sections available</p>
        </div>
      )}
    </nav>
  )
} 