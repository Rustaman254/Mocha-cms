import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { DynamicFormField } from './dynamic-form-field'
import { ChevronDown, ChevronRight } from 'lucide-react'

interface ObjectFieldProps {
  value: Record<string, any>
  onChange: (value: Record<string, any>) => void
  path: string
  onShowToast: (message: string, type?: 'success' | 'error') => void
}

export const ObjectField: React.FC<ObjectFieldProps> = ({
  value,
  onChange,
  path,
  onShowToast
}) => {
  const [isExpanded, setIsExpanded] = useState(true)

  const formatLabel = (str: string) => {
    if (!str) return ''
    return str
      .replace(/([A-Z])/g, ' $1')
      .replace(/[-_]/g, ' ')
      .replace(/^./, (char) => char.toUpperCase())
  }

  const handleFieldChange = (fieldKey: string, newValue: any) => {
    const updatedValue = {
      ...value,
      [fieldKey]: newValue
    }
    onChange(updatedValue)
  }

  const getObjectTitle = () => {
    const pathParts = path.split('.')
    const fieldName = pathParts[pathParts.length - 1]
    return formatLabel(fieldName)
  }

  return (
    <Card className="border-cream-300 bg-cream-50">
      <CardHeader className="pb-3 p-3 sm:p-6 sm:pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <CardTitle className="text-base sm:text-lg font-semibold text-brown-900 flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="h-auto p-0 hover:bg-transparent flex-shrink-0"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 sm:h-5 w-4 sm:w-5 text-brown-600" />
              ) : (
                <ChevronRight className="h-4 sm:h-5 w-4 sm:w-5 text-brown-600" />
              )}
            </Button>
            <span className="truncate">{getObjectTitle()}</span>
          </CardTitle>
          <span className="text-xs sm:text-sm text-brown-600 self-start sm:self-auto">
            {Object.keys(value).length} {Object.keys(value).length === 1 ? 'field' : 'fields'}
          </span>
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="pt-0 p-3 sm:p-6 sm:pt-0">
          <div className="space-y-3 sm:space-y-4">
            {Object.entries(value).map(([key, val]) => (
              <DynamicFormField
                key={key}
                fieldKey={key}
                value={val}
                path={`${path}.${key}`}
                onShowToast={onShowToast}
                onChange={(newValue) => handleFieldChange(key, newValue)}
              />
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  )
} 