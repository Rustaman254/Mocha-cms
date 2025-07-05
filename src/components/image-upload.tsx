import React, { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useCMSStore } from '@/store/cms-store'
import { Upload, Image as ImageIcon, Settings } from 'lucide-react'

interface ImageUploadProps {
  value: string
  onChange: (value: string) => void
  onShowToast: (message: string, type?: 'success' | 'error') => void
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  value,
  onChange,
  onShowToast
}) => {
  const { cloudinaryConfig } = useCMSStore()
  const [isUploading, setIsUploading] = useState(false)

  const generateSignature = async (params: Record<string, any>, apiSecret: string) => {
    // Remove api_key from params for signature generation
    const signatureParams = { ...params }
    delete signatureParams.api_key
    
    // Sort parameters and create query string
    const sortedParams = Object.keys(signatureParams)
      .sort()
      .map(key => `${key}=${signatureParams[key]}`)
      .join('&')
    
    // The string to sign should NOT include the api_secret at the end
    const stringToSign = sortedParams + apiSecret
    
    console.log('String to sign:', stringToSign)
    
    // Use Web Crypto API to generate SHA-1 hash
    const encoder = new TextEncoder()
    const data = encoder.encode(stringToSign)
    const hashBuffer = await crypto.subtle.digest('SHA-1', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
    
    console.log('Generated signature:', hashHex)
    return hashHex
  }

  const isConfigured = () => {
    return cloudinaryConfig.cloudName && cloudinaryConfig.apiKey && cloudinaryConfig.apiSecret
  }

  const uploadToCloudinary = async (file: File) => {
    if (!isConfigured()) {
      console.log('Cloudinary config check failed:', {
        cloudName: cloudinaryConfig.cloudName ? '✓' : '✗',
        apiKey: cloudinaryConfig.apiKey ? '✓' : '✗',
        apiSecret: cloudinaryConfig.apiSecret ? '✓' : '✗'
      })
      onShowToast('Please configure Cloudinary settings first. Click the settings icon in the top right corner.', 'error')
      return
    }

    setIsUploading(true)
    try {
      // Generate timestamp
      const timestamp = Math.round(Date.now() / 1000)
      console.log('Upload timestamp:', timestamp)
      
      // Create parameters for signature (excluding file and api_key)
      const signatureParams: Record<string, string | number> = {
        timestamp: timestamp,
        // Add any other parameters you want to include in the upload
        // folder: 'uploads', // uncomment if you want to specify a folder
      }

      // Generate signature
      const signature = await generateSignature(signatureParams, cloudinaryConfig.apiSecret)

      // Create FormData for Cloudinary upload
      const formData = new FormData()
      formData.append('file', file)
      formData.append('api_key', cloudinaryConfig.apiKey)
      formData.append('timestamp', timestamp.toString())
      formData.append('signature', signature)
      
      // Add any additional parameters that were used in signature generation
      Object.keys(signatureParams).forEach(key => {
        if (key !== 'timestamp') { // timestamp already added
          formData.append(key, String(signatureParams[key]))
        }
      })

      console.log('Uploading to Cloudinary with params:', {
        cloudName: cloudinaryConfig.cloudName,
        apiKey: cloudinaryConfig.apiKey,
        timestamp,
        signature
      })

      // Upload to Cloudinary
      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/image/upload`, {
        method: 'POST',
        body: formData
      })

      const responseText = await response.text()
      console.log('Cloudinary response:', responseText)

      if (!response.ok) {
        console.error('Cloudinary upload failed:', responseText)
        throw new Error(`Upload failed: ${response.status} ${response.statusText}`)
      }

      const result = JSON.parse(responseText)
      onChange(result.secure_url)
      onShowToast('Image uploaded successfully!')
      
    } catch (error) {
      console.error('Cloudinary upload error:', error)
      onShowToast(`Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error')
    } finally {
      setIsUploading(false)
    }
  }

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      uploadToCloudinary(acceptedFiles[0])
    }
  }, [cloudinaryConfig])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
    },
    maxFiles: 1
  })

  return (
    <div className="space-y-4">
      {/* Configuration Warning */}
      {!isConfigured() && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="flex items-center gap-2 text-yellow-800">
            <Settings className="h-4 w-4" />
            <span className="text-sm font-medium">
              Cloudinary not configured. Click the settings icon to configure image uploads.
            </span>
          </div>
        </div>
      )}

      {/* Image Preview */}
      <div className="relative w-full max-w-md mx-auto">
        <div className="aspect-video bg-cream-100 rounded-lg overflow-hidden border-2 border-dashed border-cream-300">
          {value ? (
            <img
              src={value}
              alt="Preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://placehold.co/600x400/F5F0E5/3E2B28?text=Invalid+Image`
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-brown-400">
              <div className="text-center">
                <ImageIcon className="h-12 w-12 mx-auto mb-2" />
                <p className="text-sm">No image selected</p>
              </div>
            </div>
          )}
        </div>
        
        {/* Upload Overlay */}
        <div
          {...getRootProps()}
          className={`absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 hover:bg-opacity-50 transition-all duration-300 cursor-pointer rounded-lg ${
            isDragActive ? 'bg-opacity-50' : ''
          } ${!isConfigured() ? 'cursor-not-allowed' : ''}`}
        >
          <input {...getInputProps()} disabled={!isConfigured()} />
          <div className={`text-center text-white ${isDragActive || isUploading ? 'opacity-100' : 'opacity-0 hover:opacity-100'} transition-opacity duration-300`}>
            {isUploading ? (
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
            ) : (
              <Upload className="h-8 w-8 mx-auto mb-2" />
            )}
            <p className="text-sm font-medium">
              {isUploading ? 'Uploading...' : 
               !isConfigured() ? 'Configure Cloudinary first' :
               isDragActive ? 'Drop image here' : 'Click to upload'}
            </p>
          </div>
        </div>
      </div>

      {/* URL Input */}
      <div className="space-y-2">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Or paste image URL here"
          className="text-sm bg-cream-100"
        />
        <div className="text-xs text-brown-600">
          You can either upload an image or paste a URL directly
        </div>
      </div>
    </div>
  )
} 