import React from 'react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useActions } from '@/store/cms-store'
import { ImageUpload } from './image-upload'
import { ArrayField } from './array-field'
import { ObjectField } from './object-field'
import { Plus, Trash2 } from 'lucide-react'

interface DynamicFormFieldProps {
  fieldKey: string
  value: any
  path: string
  onShowToast: (message: string, type?: 'success' | 'error') => void
}

export const DynamicFormField: React.FC<DynamicFormFieldProps> = ({
  fieldKey,
  value,
  path,
  onShowToast
}) => {
  const { updateContentValue } = useActions()

  const formatLabel = (str: string) => {
    if (!str) return ''
    return str
      .replace(/([A-Z])/g, ' $1')
      .replace(/[-_]/g, ' ')
      .replace(/^./, (char) => char.toUpperCase())
  }

  const isImageUrl = (key: string, val: any) => {
    if (typeof val !== 'string') return false
    const imageKeys = ['image', 'thumbnail', 'logo', 'backgroundImage', 'imageAlt']
    if (imageKeys.some(imgKey => key.toLowerCase().includes(imgKey))) return true
    return /\.(jpe?g|png|gif|webp)$/i.test(val)
  }

  const handleChange = (newValue: any) => {
    updateContentValue(path, newValue)
  }

  const renderField = () => {
    // Handle different field types
    if (isImageUrl(fieldKey, value)) {
      return (
        <ImageUpload
          value={value}
          onChange={handleChange}
          onShowToast={onShowToast}
        />
      )
    }

    if (Array.isArray(value)) {
      return (
        <ArrayField
          value={value}
          onChange={handleChange}
          path={path}
          onShowToast={onShowToast}
        />
      )
    }

    if (typeof value === 'object' && value !== null) {
      return (
        <ObjectField
          value={value}
          onChange={handleChange}
          path={path}
          onShowToast={onShowToast}
        />
      )
    }

    if (typeof value === 'boolean') {
      return (
        <div className="flex items-center space-x-2">
          <Switch
            checked={value}
            onCheckedChange={handleChange}
            id={path}
          />
          <Label htmlFor={path} className="text-sm text-brown-700">
            {value ? 'Enabled' : 'Disabled'}
          </Label>
        </div>
      )
    }

    if (typeof value === 'string') {
      const isLongText = value.length > 80 || value.includes('\n')
      
      if (isLongText) {
        return (
          <Textarea
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            rows={5}
            className="resize-vertical"
          />
        )
      }
      
      return (
        <Input
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          type="text"
        />
      )
    }

    if (typeof value === 'number') {
      return (
        <Input
          value={value}
          onChange={(e) => handleChange(parseFloat(e.target.value) || 0)}
          type="number"
        />
      )
    }

    // Fallback for other types
    return (
      <Input
        value={String(value)}
        onChange={(e) => handleChange(e.target.value)}
        type="text"
      />
    )
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={path} className="text-base font-semibold text-brown-900">
        {formatLabel(fieldKey)}
      </Label>
      {renderField()}
    </div>
  )
} 