import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DynamicFormField } from './dynamic-form-field'

interface CMSContentProps {
  data: any
  path: string
  onShowToast: (message: string, type?: 'success' | 'error') => void
}

export const CMSContent: React.FC<CMSContentProps> = ({
  data,
  path,
  onShowToast
}) => {
  const formatLabel = (str: string) => {
    if (!str) return ''
    return str
      .replace(/([A-Z])/g, ' $1')
      .replace(/[-_]/g, ' ')
      .replace(/^./, (char) => char.toUpperCase())
  }

  if (!data || typeof data !== 'object') {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-center text-brown-700">
            No Content Available
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-brown-600">
            No content data available for this section.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-6xl mx-auto">
      <CardHeader>
        <CardTitle className="text-brown-900">
          {formatLabel(path)}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 max-h-none">
        {Object.entries(data).map(([key, value]) => (
          <DynamicFormField
            key={key}
            fieldKey={key}
            value={value}
            path={`${path}.${key}`}
            onShowToast={onShowToast}
          />
        ))}
      </CardContent>
    </Card>
  )
} 