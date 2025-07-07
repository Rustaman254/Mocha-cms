import React, { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Input } from '@/components/ui/input'
import { useCMSStore } from '@/store/cms-store'
import { Upload, Video, Settings, Play, Pause } from 'lucide-react'

interface VideoUploadProps {
  value: string
  onChange: (value: string) => void
  onShowToast: (message: string, type?: 'success' | 'error') => void
}

export const VideoUpload: React.FC<VideoUploadProps> = ({
  value,
  onChange,
  onShowToast
}) => {
  const { cloudinaryConfig } = useCMSStore()
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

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

  // Video optimization presets
  const getVideoOptimizationPresets = () => {
    return {
      // Web-optimized versions for different screen sizes
      webOptimized: [
        'c_scale,w_1280,h_720,q_auto,f_mp4',  // 720p HD
        'c_scale,w_854,h_480,q_auto,f_mp4',   // 480p SD
        'c_scale,w_640,h_360,q_auto,f_mp4'    // 360p Low
      ],
      // Mobile-first versions
      mobileOptimized: [
        'c_scale,w_854,h_480,q_auto,f_mp4',   // 480p for mobile
        'c_scale,w_640,h_360,q_auto,f_mp4',   // 360p for slow connections
        'c_scale,w_426,h_240,q_auto,f_mp4'    // 240p for very slow connections
      ],
      // High quality versions
      highQuality: [
        'c_scale,w_1920,h_1080,q_auto,f_mp4', // 1080p Full HD
        'c_scale,w_1280,h_720,q_auto,f_mp4',  // 720p HD
        'c_scale,w_854,h_480,q_auto,f_mp4'    // 480p SD
      ]
    }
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
    setUploadProgress(0)
    
    try {
      // Generate timestamp
      const timestamp = Math.round(Date.now() / 1000)
      console.log('Upload timestamp:', timestamp)
      
      // Create parameters for signature (excluding file and api_key)
      // Adding video-specific optimization parameters
      const optimizationPresets = getVideoOptimizationPresets()
      const signatureParams: Record<string, string | number> = {
        timestamp: timestamp,
        resource_type: 'video',
        // Video optimization parameters
        quality: 'auto',
        format: 'mp4',
        // Enable adaptive bitrate streaming
        streaming_profile: 'hd',
        // Add folder organization
        folder: 'videos',
        // Enable automatic transcoding for web optimization
        eager: optimizationPresets.webOptimized.join('|')
      }

      // Generate signature
      const signature = await generateSignature(signatureParams, cloudinaryConfig.apiSecret)

      // Create FormData for Cloudinary upload
      const formData = new FormData()
      formData.append('file', file)
      formData.append('api_key', cloudinaryConfig.apiKey)
      formData.append('timestamp', timestamp.toString())
      formData.append('signature', signature)
      
      // Add video-specific parameters
      formData.append('resource_type', 'video')
      formData.append('quality', 'auto')
      formData.append('format', 'mp4')
      formData.append('streaming_profile', 'hd')
      formData.append('folder', 'videos')
      formData.append('eager', optimizationPresets.webOptimized.join('|'))

      console.log('Uploading video to Cloudinary with params:', {
        cloudName: cloudinaryConfig.cloudName,
        apiKey: cloudinaryConfig.apiKey,
        timestamp,
        signature,
        resourceType: 'video'
      })

      // Upload to Cloudinary video endpoint
      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/video/upload`, {
        method: 'POST',
        body: formData
      })

      const responseText = await response.text()
      console.log('Cloudinary video response:', responseText)

      if (!response.ok) {
        console.error('Cloudinary video upload failed:', responseText)
        throw new Error(`Upload failed: ${response.status} ${response.statusText}`)
      }

      const result = JSON.parse(responseText)
      onChange(result.secure_url)
      onShowToast('Video uploaded and optimized successfully!')
      
    } catch (error) {
      console.error('Cloudinary video upload error:', error)
      onShowToast(`Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error')
    } finally {
      setIsUploading(false)
      setUploadProgress(0)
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
      'video/*': ['.mp4', '.webm', '.ogg', '.avi', '.mov', '.wmv', '.flv', '.mkv']
    },
    maxFiles: 1,
    maxSize: 100 * 1024 * 1024, // 100MB limit
  })

  const handlePlayPause = () => {
    const video = document.getElementById('video-preview') as HTMLVideoElement
    if (video) {
      if (isPlaying) {
        video.pause()
      } else {
        video.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  return (
    <div className="space-y-4">
      {/* Configuration Warning */}
      {!isConfigured() && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="flex items-center gap-2 text-yellow-800">
            <Settings className="h-4 w-4" />
            <span className="text-sm font-medium">
              Cloudinary not configured. Click the settings icon to configure video uploads.
            </span>
          </div>
        </div>
      )}

      {/* Video Preview */}
      <div className="relative w-full max-w-md mx-auto">
        <div className="aspect-video bg-cream-100 rounded-lg overflow-hidden border-2 border-dashed border-cream-300">
          {value ? (
            <div className="relative w-full h-full">
              <video
                id="video-preview"
                src={value}
                className="w-full h-full object-cover"
                controls={false}
                loop
                muted
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onError={(e) => {
                  console.error('Video error:', e)
                  onShowToast('Error loading video', 'error')
                }}
              />
              {/* Custom Play/Pause Button */}
              <button
                onClick={handlePlayPause}
                className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 hover:bg-opacity-30 transition-all duration-300"
              >
                <div className="bg-black bg-opacity-50 rounded-full p-3">
                  {isPlaying ? (
                    <Pause className="h-8 w-8 text-white" />
                  ) : (
                    <Play className="h-8 w-8 text-white ml-1" />
                  )}
                </div>
              </button>
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-brown-400">
              <div className="text-center">
                <Video className="h-12 w-12 mx-auto mb-2" />
                <p className="text-sm">No video selected</p>
              </div>
            </div>
          )}
        </div>
        
        {/* Upload Overlay */}
        <div
          {...getRootProps()}
          className={`absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 hover:bg-opacity-50 transition-all duration-300 cursor-pointer rounded-lg ${
            isDragActive ? 'bg-opacity-50' : ''
          } ${!isConfigured() ? 'cursor-not-allowed' : ''} ${value ? 'opacity-0 hover:opacity-100' : ''}`}
        >
          <input {...getInputProps()} disabled={!isConfigured()} />
          <div className={`text-center text-white ${isDragActive || isUploading ? 'opacity-100' : 'opacity-0 hover:opacity-100'} transition-opacity duration-300`}>
            {isUploading ? (
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                <p className="text-sm font-medium">Uploading & Optimizing...</p>
                <p className="text-xs mt-1">This may take a few moments</p>
              </div>
            ) : (
              <>
                <Upload className="h-8 w-8 mx-auto mb-2" />
                <p className="text-sm font-medium">
                  {!isConfigured() ? 'Configure Cloudinary first' :
                   isDragActive ? 'Drop video here' : 'Click to upload video'}
                </p>
                <p className="text-xs mt-1">Max 100MB • MP4, WebM, MOV supported</p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* URL Input */}
      <div className="space-y-2">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Or paste video URL here"
          className="text-sm bg-cream-100"
        />
        <div className="text-xs text-brown-600">
          You can either upload a video file or paste a URL directly
        </div>
      </div>

      {/* Video Optimization Info */}
      {isConfigured() && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="text-xs text-blue-800">
            <div className="font-medium mb-1">Auto-Optimization Features:</div>
            <ul className="space-y-1 text-blue-700">
              <li>• Multiple quality variants (720p, 480p, 360p)</li>
              <li>• Adaptive bitrate streaming</li>
              <li>• Cross-browser compatibility</li>
              <li>• Automatic format conversion to MP4</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  )
} 