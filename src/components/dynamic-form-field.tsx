import React from 'react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'

import { useActions } from '@/store/cms-store'
import { ImageUpload } from './image-upload'
import { VideoUpload } from './video-upload'
import { ArrayField } from './array-field'
import { ObjectField } from './object-field'


interface DynamicFormFieldProps {
  fieldKey: string
  value: any
  path: string
  onShowToast: (message: string, type?: 'success' | 'error') => void
  onChange?: (newValue: any) => void
}

export const DynamicFormField: React.FC<DynamicFormFieldProps> = ({
  fieldKey,
  value,
  path,
  onShowToast,
  onChange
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

  const isVideoUrl = (key: string, val: any) => {
    if (typeof val !== 'string') return false
    const videoKeys = ['video', 'backgroundVideo', 'heroVideo', 'promotional']
    if (videoKeys.some(vidKey => key.toLowerCase().includes(vidKey))) return true
    return /\.(mp4|webm|ogg|avi|mov|wmv|flv|mkv)$/i.test(val)
  }

  const handleChange = (newValue: any) => {
    if (onChange) {
      onChange(newValue)
    } else {
      updateContentValue(path, newValue)
    }
  }

  const renderField = () => {
    // Skip button type, color, and action fields as they are fixed - don't render them at all
    if (fieldKey === 'type' || fieldKey === 'buttonType' || fieldKey === 'buttonColor' || fieldKey === 'color' || fieldKey === 'action') {
      // Check if this is likely a button-related field by examining the path and value
      const isButtonRelated = path.toLowerCase().includes('button') || 
                              path.toLowerCase().includes('btn') ||
                              (typeof value === 'string' && (value === 'primary' || value === 'secondary')) ||
                              (path.toLowerCase().includes('cta') && fieldKey === 'type') || // Call-to-action buttons
                              (fieldKey === 'action' && typeof value === 'string' && (value.includes('scroll') || value === 'external')) // Button actions
      
      if (isButtonRelated) {
        return null // Don't render anything for button-related fields
      }
    }

    // Handle different field types
    if (isVideoUrl(fieldKey, value)) {
      return (
        <VideoUpload
          value={value}
          onChange={handleChange}
          onShowToast={onShowToast}
        />
      )
    }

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

  const fieldContent = renderField()
  
  // Don't render the entire field container if content is null
  if (fieldContent === null) {
    return null
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={path} className="text-sm sm:text-base font-semibold text-brown-900 break-words">
        {formatLabel(fieldKey)}
      </Label>
      {fieldContent}
    </div>
  )
} 