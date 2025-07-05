import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useCMSStore, useActions } from '@/store/cms-store'
import { X, Settings, AlertTriangle } from 'lucide-react'

interface CloudinaryConfigProps {
  onClose: () => void
  onShowToast: (message: string, type?: 'success' | 'error') => void
}

export const CloudinaryConfig: React.FC<CloudinaryConfigProps> = ({
  onClose,
  onShowToast
}) => {
  const { cloudinaryConfig } = useCMSStore()
  const { setCloudinaryConfig } = useActions()
  
  const [formData, setFormData] = useState({
    cloudName: cloudinaryConfig.cloudName,
    apiKey: cloudinaryConfig.apiKey,
    apiSecret: cloudinaryConfig.apiSecret
  })

  const handleSave = () => {
    if (!formData.cloudName || !formData.apiKey || !formData.apiSecret) {
      onShowToast('Please fill in all required fields', 'error')
      return
    }

    setCloudinaryConfig(formData)
    onShowToast('Cloudinary configuration saved successfully!')
    onClose()
  }

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-brown-900">
              <Settings className="h-5 w-5" />
              Cloudinary Configuration
            </CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8 text-brown-600 hover:bg-cream-100"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="cloudName" className="text-brown-900 font-semibold">
                Cloud Name *
              </Label>
              <Input
                id="cloudName"
                value={formData.cloudName}
                onChange={(e) => handleChange('cloudName', e.target.value)}
                placeholder="your-cloud-name"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="apiKey" className="text-brown-900 font-semibold">
                API Key *
              </Label>
              <Input
                id="apiKey"
                value={formData.apiKey}
                onChange={(e) => handleChange('apiKey', e.target.value)}
                placeholder="your-api-key"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="apiSecret" className="text-brown-900 font-semibold">
                API Secret *
              </Label>
              <Input
                id="apiSecret"
                type="password"
                value={formData.apiSecret}
                onChange={(e) => handleChange('apiSecret', e.target.value)}
                placeholder="your-api-secret"
                className="mt-1"
              />
            </div>
          </div>

          <div className="bg-cream-100 p-4 rounded-lg border border-cream-200">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-5 w-5 text-coffee-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-brown-700">
                <p className="font-semibold mb-1">Security Note:</p>
                <p>
                  API credentials are stored locally in your browser. For production use, 
                  consider using upload presets with unsigned uploads instead of API secrets.
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={handleSave}
              className="flex-1"
              disabled={!formData.cloudName || !formData.apiKey || !formData.apiSecret}
            >
              Save Configuration
            </Button>
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 