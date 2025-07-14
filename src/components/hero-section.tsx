import React from 'react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ImageUpload } from './image-upload'
import { VideoUpload } from './video-upload'
import { ArrayField } from './array-field'
import { ObjectField } from './object-field'
import { useActions } from '@/store/cms-store'
import { Image, Video, Monitor } from 'lucide-react'

interface HeroSectionProps {
  heroData: any
  onShowToast: (message: string, type?: 'success' | 'error') => void
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  heroData,
  onShowToast
}) => {
  const { updateContentValue } = useActions()

  const handleFieldChange = (fieldPath: string, value: any) => {
    updateContentValue(`hero.${fieldPath}`, value)
  }

  const handleBackgroundTypeChange = (type: 'image' | 'video') => {
    handleFieldChange('backgroundType', type)
  }

  const formatLabel = (str: string) => {
    if (!str) return ''
    return str
      .replace(/([A-Z])/g, ' $1')
      .replace(/[-_]/g, ' ')
      .replace(/^./, (char) => char.toUpperCase())
  }

  const renderField = (fieldKey: string, value: any, path: string) => {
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

    if (Array.isArray(value)) {
      return (
        <ArrayField
          value={value}
          onChange={(newValue) => handleFieldChange(path, newValue)}
          path={`hero.${path}`}
          onShowToast={onShowToast}
        />
      )
    }

    if (typeof value === 'object' && value !== null) {
      return (
        <ObjectField
          value={value}
          onChange={(newValue) => handleFieldChange(path, newValue)}
          path={`hero.${path}`}
          onShowToast={onShowToast}
        />
      )
    }

    if (typeof value === 'string') {
      const isLongText = value.length > 80 || value.includes('\n')
      
      if (isLongText) {
        return (
          <textarea
            value={value}
            onChange={(e) => handleFieldChange(path, e.target.value)}
            rows={4}
            className="w-full p-3 border border-cream-300 rounded-lg resize-vertical bg-cream-50 focus:outline-none focus:ring-2 focus:ring-coffee-300"
          />
        )
      }
      
      return (
        <Input
          value={value}
          onChange={(e) => handleFieldChange(path, e.target.value)}
          type="text"
          className="bg-cream-50"
        />
      )
    }

    return (
      <Input
        value={String(value)}
        onChange={(e) => handleFieldChange(path, e.target.value)}
        type="text"
        className="bg-cream-50"
      />
    )
  }

  return (
    <div className="space-y-8">
      {/* Hero Background Media Section */}
      <Card className="p-6 bg-gradient-to-br from-coffee-50 to-cream-100 border-coffee-200">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Monitor className="h-5 w-5 text-coffee-600" />
            <h3 className="text-xl font-bold text-coffee-800">Background Media</h3>
          </div>
          
          {/* Background Type Toggle */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-coffee-700">Background Type</Label>
            <div className="flex gap-3">
              <Button
                variant={heroData.backgroundType === 'image' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleBackgroundTypeChange('image')}
                className={`flex items-center gap-2 ${
                  heroData.backgroundType === 'image' 
                    ? 'bg-coffee-600 text-white' 
                    : 'border-coffee-300 text-coffee-600 hover:bg-coffee-50'
                }`}
              >
                <Image className="h-4 w-4" />
                Image
              </Button>
              <Button
                variant={heroData.backgroundType === 'video' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleBackgroundTypeChange('video')}
                className={`flex items-center gap-2 ${
                  heroData.backgroundType === 'video' 
                    ? 'bg-coffee-600 text-white' 
                    : 'border-coffee-300 text-coffee-600 hover:bg-coffee-50'
                }`}
              >
                <Video className="h-4 w-4" />
                Animated Media
              </Button>
            </div>
          </div>

          {/* Background Image Upload */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-coffee-700">
              Background Image
              {heroData.backgroundType === 'video' && (
                <span className="text-xs text-coffee-500 ml-2">(fallback for animated media)</span>
              )}
            </Label>
            <ImageUpload
              value={heroData.backgroundImage || ''}
              onChange={(value) => handleFieldChange('backgroundImage', value)}
              onShowToast={onShowToast}
            />
          </div>

          {/* Background Video Upload */}
          {heroData.backgroundType === 'video' && (
            <div className="space-y-3">
              <Label className="text-sm font-semibold text-coffee-700">Background Animated Media</Label>
              <VideoUpload
                value={heroData.backgroundVideo || ''}
                onChange={(value) => handleFieldChange('backgroundVideo', value)}
                onShowToast={onShowToast}
              />
              <div className="text-xs text-coffee-600 bg-coffee-50 p-3 rounded-lg">
                <strong>Animated Media Tips:</strong>
                <ul className="mt-1 space-y-1">
                  <li>• Videos are automatically converted to optimized animated images</li>
                  <li>• Uses smart format selection: AVIF → WebP → GIF for best browser support</li>
                  <li>• Keep videos under 30 seconds for optimal animation quality</li>
                  <li>• Use subtle, non-distracting motion for better user experience</li>
                  <li>• Ensure good contrast with text overlay for readability</li>
                  <li>• File sizes are reduced by up to 90% compared to original videos</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Other Hero Fields */}
      <Card className="p-6">
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-coffee-800 mb-4">Hero Content</h3>
          
          {Object.entries(heroData).map(([key, value]) => {
            // Skip the background fields since we handle them above
            if (key === 'backgroundType' || key === 'backgroundImage' || key === 'backgroundVideo') {
              return null
            }
            
            const fieldContent = renderField(key, value, key)
            
            // Don't render the entire field container if content is null
            if (fieldContent === null) {
              return null
            }
            
            return (
              <div key={key} className="space-y-2">
                <Label className="text-sm font-semibold text-coffee-700">
                  {formatLabel(key)}
                </Label>
                {fieldContent}
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
} 