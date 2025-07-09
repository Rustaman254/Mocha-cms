import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ObjectField } from './object-field'
import { Plus, Trash2, GripVertical } from 'lucide-react'
import { useActions, useCMSStore } from '@/store/cms-store'

interface ProjectsFieldProps {
  value: Record<string, any>
  path: string
  onShowToast: (message: string, type?: 'success' | 'error') => void
}

export const ProjectsField: React.FC<ProjectsFieldProps> = ({
  value,
  path,
  onShowToast
}) => {
  const { updateContentValue } = useActions()
  const { contentData } = useCMSStore() // Get current store state
  const [expandedProjects, setExpandedProjects] = useState<string[]>([])

  // Helper function to get current projects from store
  const getCurrentProjects = () => {
    const pathParts = path.split('.')
    let current = contentData
    for (const part of pathParts) {
      if (current && typeof current === 'object') {
        current = current[part]
      } else {
        return {}
      }
    }
    return current || {}
  }

  // Generate incremental project keys based on current count
  const generateProjectKey = (projects: Record<string, any>) => {
    const count = Object.keys(projects).length + 1
    return `project-${count}`
  }

  // Generate incremental project ID based on position
  const generateProjectId = (projects: Record<string, any>) => {
    const count = Object.keys(projects).length + 1
    return `project-${count}`
  }

  // Reorder and rename all projects to maintain incremental sequence
  const reorderProjects = (projects: Record<string, any>) => {
    const projectsArray = Object.values(projects)
    const reorderedProjects: Record<string, any> = {}
    
    projectsArray.forEach((project: any, index: number) => {
      const newKey = `project-${index + 1}`
      const newId = `project-${index + 1}`
      reorderedProjects[newKey] = {
        ...project,
        id: newId
      }
    })
    
    return reorderedProjects
  }

  const addProject = () => {
    try {
      const currentProjects = getCurrentProjects()
      const newProjectKey = generateProjectKey(currentProjects)
      const newProjectId = generateProjectId(currentProjects)
      
      // Create new project with template structure
      const newProject = {
        id: newProjectId,
        title: `New Coffee Project ${Object.keys(currentProjects).length + 1}`,
        location: "Embu County, Central Kenya",
        region: "Kenya's premier coffee highlands",
        status: "Available now",
        statusColor: "bg-brown-800",
        fundName: "The Coffee Highland Project",
        pricePerTree: "200€",
        roi: "11% - 22%",
        investmentCycle: "2024-25",
        totalTrees: 25200,
        treesSold: 0,
        treesAvailable: 25200,
        altitude: "1,650m",
        plotSize: "865,400m²",
        sunnyDays: 195,
        description: "A sustainable investment rooted in the heart of Kenya's fertile highlands, designed for long-term growth and premium Arabica yields.",
        timelineStages: [
          {
            stage: "Land In Progress",
            title: "Highland Land Preparation", 
            description: "We are happy to announce that we are currently finishing all necessary administrative steps to start preparing the highland land.",
            status: "completed",
            image: "https://images.pexels.com/photos/1172675/pexels-photo-1172675.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop"
          }
        ],
        stats: [
          {
            number: "200€",
            label: "Per tree"
          },
          {
            number: "11% - 22%",
            label: "Annual ROI"
          }
        ],
        investmentDescription: "Each tree represents a stake in Kenya's premier coffee highlands, with returns generated through premium Arabica sales.",
        returnsDescription: "Annual returns from coffee sales, typically 11-22% based on market prices and harvest yields.",
        images: [
          "https://images.pexels.com/photos/1172675/pexels-photo-1172675.jpeg?auto=compress&cs=tinysrgb&w=800"
        ]
      }

      const updatedProjects = {
        ...currentProjects,
        [newProjectKey]: newProject
      }

      // Reorder to maintain incremental sequence
      const reorderedProjects = reorderProjects(updatedProjects)
      
      updateContentValue(path, reorderedProjects)
      onShowToast(`Project ${Object.keys(reorderedProjects).length} added successfully!`)

      // Auto-expand the new project
      const newProjectKeys = Object.keys(reorderedProjects)
      const lastProjectKey = newProjectKeys[newProjectKeys.length - 1]
      setExpandedProjects(prev => [...prev, lastProjectKey])
      
    } catch (error) {
      console.error('Error adding project:', error)
      onShowToast('Failed to add project', 'error')
    }
  }

  const removeProject = (projectKey: string) => {
    try {
      const currentProjects = getCurrentProjects()
      const updatedProjects = { ...currentProjects }
      delete updatedProjects[projectKey]

      // Reorder remaining projects to maintain incremental sequence
      const reorderedProjects = reorderProjects(updatedProjects)
      
      updateContentValue(path, reorderedProjects)
      onShowToast('Project removed and others renumbered successfully!')

      // Remove from expanded list
      setExpandedProjects(prev => prev.filter(key => key !== projectKey))
      
    } catch (error) {
      console.error('Error removing project:', error)
      onShowToast('Failed to remove project', 'error')
    }
  }

  const toggleProject = (projectKey: string) => {
    setExpandedProjects(prev => 
      prev.includes(projectKey) 
        ? prev.filter(key => key !== projectKey)
        : [...prev, projectKey]
    )
  }

  const projectEntries = Object.entries(value || {})

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-coffee-800">
            Projects ({projectEntries.length})
          </h3>
          <p className="text-sm text-coffee-600">
            Manage your coffee plantation investment projects
          </p>
        </div>
        <Button
          onClick={addProject}
          className="flex items-center gap-2 bg-coffee-600 hover:bg-coffee-700 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add Project
        </Button>
      </div>

      {/* Projects List */}
      <div className="space-y-4">
        {projectEntries.map(([projectKey, project], index) => {
          const isExpanded = expandedProjects.includes(projectKey)
          const projectNumber = index + 1
          
          return (
            <Card key={projectKey} className="border-coffee-200">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <GripVertical className="h-4 w-4 text-coffee-400" />
                    <div>
                      <CardTitle className="text-base font-semibold text-coffee-800">
                        Project {projectNumber}: {project.title || 'Untitled Project'}
                      </CardTitle>
                      <p className="text-sm text-coffee-600 mt-1">
                        {project.location || 'No location specified'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleProject(projectKey)}
                      className="text-coffee-600 hover:text-coffee-800"
                    >
                      {isExpanded ? 'Collapse' : 'Expand'}
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => removeProject(projectKey)}
                      className="h-8 w-8 p-0"
                      title={`Remove Project ${projectNumber}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              {isExpanded && (
                <CardContent className="pt-0">
                  <ObjectField
                    value={project}
                    onChange={(newValue) => {
                      // Get current projects from store to avoid stale closure
                      const currentProjects = getCurrentProjects()
                      const updatedProjects = {
                        ...currentProjects,
                        [projectKey]: {
                          ...newValue,
                          id: projectKey // Ensure ID matches the key
                        }
                      }
                      updateContentValue(path, updatedProjects)
                    }}
                    path={`${path}.${projectKey}`}
                    onShowToast={onShowToast}
                  />
                </CardContent>
              )}
            </Card>
          )
        })}
      </div>

      {projectEntries.length === 0 && (
        <Card className="border-dashed border-2 border-coffee-200">
          <CardContent className="py-8 px-6">
            <div className="text-center text-coffee-500">
              <p className="text-sm mb-3">No projects yet</p>
              <Button
                onClick={addProject}
                variant="ghost"
                className="text-coffee-600 hover:text-coffee-800"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add your first project
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
} 