import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ChevronRight, ChevronDown, Home, User, TrendingUp, FolderOpen, FileText } from 'lucide-react'

interface CMSSidebarProps {
  sections: string[]
  currentSection: string | null
  onSectionChange: (section: string) => void
  formatLabel: (str: string) => string
}

// Define page groups with their sections
const PAGE_GROUPS = {
  'Home Page': {
    icon: Home,
    sections: ['hero', 'whyJoin', 'availableOpportunities', 'howItWorks', 'investmentPlans', 'testimonials', 'transparentReports', 'referralProgram', 'riskMitigation'],
    color: 'text-blue-600'
  },
  'About Us': {
    icon: User,
    sections: ['aboutUs'],
    color: 'text-green-600'
  },
  'Investing': {
    icon: TrendingUp,
    sections: ['investing'],
    color: 'text-purple-600'
  },
  'Projects': {
    icon: FolderOpen,
    sections: ['projects', 'projectsPage', 'projectDetailPage'],
    color: 'text-orange-600'
  },
  'Blog': {
    icon: FileText,
    sections: ['blog', 'blogPage', 'blogArticlePage'],
    color: 'text-pink-600'
  }
}

export const CMSSidebar: React.FC<CMSSidebarProps> = ({
  sections,
  currentSection,
  onSectionChange,
  formatLabel
}) => {
  const [expandedGroups, setExpandedGroups] = useState<string[]>(() => {
    // Auto-expand the group containing the current section
    if (currentSection) {
      for (const [groupName, group] of Object.entries(PAGE_GROUPS)) {
        if (group.sections.includes(currentSection)) {
          return [groupName]
        }
      }
    }
    return ['Home Page'] // Default to Home Page expanded
  })

  const toggleGroup = (groupName: string) => {
    setExpandedGroups(prev => 
      prev.includes(groupName) 
        ? prev.filter(g => g !== groupName)
        : [...prev, groupName]
    )
  }

  // Group sections by their pages
  const groupedSections = Object.entries(PAGE_GROUPS).map(([groupName, group]) => ({
    groupName,
    ...group,
    availableSections: group.sections.filter(section => sections.includes(section))
  }))

  // Find ungrouped sections (in case there are new sections not yet categorized)
  const ungroupedSections = sections.filter(section => 
    !Object.values(PAGE_GROUPS).some(group => group.sections.includes(section))
  )

  return (
    <nav className="p-4 space-y-2 pb-8">
      {groupedSections.map(({ groupName, icon: Icon, availableSections, color }) => (
        availableSections.length > 0 && (
          <div key={groupName} className="space-y-1">
            {/* Group Header */}
            <Button
              variant="ghost"
              className="w-full justify-start text-left font-medium p-2 text-cream-200 hover:bg-coffee-700 hover:text-white"
              onClick={() => toggleGroup(groupName)}
            >
              <Icon className={`h-4 w-4 mr-2 ${color}`} />
              <span className="flex-1">{groupName}</span>
              {expandedGroups.includes(groupName) ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>

            {/* Group Sections */}
            {expandedGroups.includes(groupName) && (
              <div className="ml-6 space-y-1">
                {availableSections.map((section) => (
                  <Button
                    key={section}
                    variant={currentSection === section ? "default" : "ghost"}
                    className={`
                      w-full justify-start text-left font-serif text-sm
                      ${currentSection === section 
                        ? 'bg-coffee-600 text-white shadow-inner' 
                        : 'text-cream-200 hover:bg-coffee-700 hover:text-white'
                      }
                    `}
                    onClick={() => onSectionChange(section)}
                  >
                    <span className="flex-1">{formatLabel(section)}</span>
                    {currentSection === section && (
                      <ChevronRight className="h-3 w-3 ml-2" />
                    )}
                  </Button>
                ))}
              </div>
            )}
          </div>
        )
      ))}

      {/* Ungrouped Sections */}
      {ungroupedSections.length > 0 && (
        <div className="space-y-1 mt-4 pt-4 border-t border-coffee-700">
          <div className="text-xs text-cream-400 px-2 mb-2">Other Sections</div>
          {ungroupedSections.map((section) => (
            <Button
              key={section}
              variant={currentSection === section ? "default" : "ghost"}
              className={`
                w-full justify-start text-left font-serif text-sm
                ${currentSection === section 
                  ? 'bg-coffee-600 text-white shadow-inner' 
                  : 'text-cream-200 hover:bg-coffee-700 hover:text-white'
                }
              `}
              onClick={() => onSectionChange(section)}
            >
              <span className="flex-1">{formatLabel(section)}</span>
              {currentSection === section && (
                <ChevronRight className="h-3 w-3 ml-2" />
              )}
            </Button>
          ))}
        </div>
      )}
      
      {sections.length === 0 && (
        <div className="text-center text-cream-400 py-8">
          <p>No content sections available</p>
        </div>
      )}
    </nav>
  )
} 