import { create } from 'zustand'

export interface CloudinaryConfig {
  cloudName: string
  apiKey: string
  apiSecret: string
}

export interface ContentVersion {
  id: string
  timestamp: number
  version: string
  description?: string
  cloudinaryUrl?: string
  size: number
}

export interface CMSState {
  contentData: Record<string, any>
  currentSection: string | null
  isLoading: boolean
  isSaving: boolean
  cloudinaryConfig: CloudinaryConfig
  versions: ContentVersion[]
  currentVersion: string
  actions: {
    setContentData: (data: Record<string, any>) => void
    setCurrentSection: (section: string | null) => void
    setIsLoading: (loading: boolean) => void
    setIsSaving: (saving: boolean) => void
    updateContentValue: (path: string, value: any) => void
    setCloudinaryConfig: (config: CloudinaryConfig) => void
    loadFromLocalStorage: () => void
    saveToLocalStorage: () => void
    saveToCloudinary: (description?: string) => Promise<void>
    loadVersionFromCloudinary: (version: ContentVersion) => Promise<void>
    addVersion: (version: ContentVersion) => void
    getVersionHistory: () => ContentVersion[]
  }
}

/* const getPropertyByPath = (obj: any, path: string): any => {
  return path.split(/[.\[\]]+/).filter(Boolean).reduce((acc, key) => (acc && acc[key] !== 'undefined') ? acc[key] : undefined, obj)
} */

const setPropertyByPath = (obj: any, path: string, value: any): void => {
  const keys = path.split(/[.\[\]]+/).filter(Boolean)
  const lastKey = keys.pop()
  if (!lastKey) return
  
  const lastObj = keys.reduce((acc, key) => {
    if (!acc[key]) acc[key] = {}
    return acc[key]
  }, obj)
  
  lastObj[lastKey] = value
}

// Helper function to load Cloudinary config from localStorage
const loadCloudinaryConfig = (): CloudinaryConfig => {
  try {
    const saved = localStorage.getItem('cloudinaryConfig')
    if (saved) {
      const config = JSON.parse(saved)
      console.log('Loaded Cloudinary config from localStorage:', { 
        cloudName: config.cloudName ? '✓' : '✗',
        apiKey: config.apiKey ? '✓' : '✗',
        apiSecret: config.apiSecret ? '✓' : '✗'
      })
      return config
    }
  } catch (error) {
    console.error('Error loading Cloudinary config from localStorage:', error)
  }
  
  console.log('No Cloudinary config found in localStorage')
  return {
    cloudName: '',
    apiKey: '',
    apiSecret: ''
  }
}

// Helper function to load version history from localStorage
const loadVersionHistory = (): ContentVersion[] => {
  try {
    const saved = localStorage.getItem('contentVersions')
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (error) {
    console.error('Error loading version history from localStorage:', error)
  }
  return []
}

// Helper function to upload file to Cloudinary
const uploadFileToCloudinary = async (file: Blob, filename: string, config: CloudinaryConfig, invalidate: boolean = false): Promise<any> => {
  // Generate signature for Cloudinary upload
  const uploadTimestamp = Math.round(Date.now() / 1000)
  
  // Create parameters for signature (include folder and public_id since we're adding them to FormData)
  const publicId = filename.replace('.json', '')
  const signatureParams: Record<string, any> = {
    folder: 'content',
    public_id: publicId,
    timestamp: uploadTimestamp,
  }

  // Add invalidate to signature parameters if requested
  if (invalidate) {
    signatureParams.invalidate = 'true'
  }

  // Generate signature using the same logic as image upload
  const generateSignature = async (params: Record<string, any>, apiSecret: string) => {
    const signatureParams = { ...params }
    delete signatureParams.api_key
    
    const sortedParams = Object.keys(signatureParams)
      .sort()
      .map(key => `${key}=${signatureParams[key]}`)
      .join('&')
    
    const stringToSign = sortedParams + apiSecret
    
    const encoder = new TextEncoder()
    const data = encoder.encode(stringToSign)
    const hashBuffer = await crypto.subtle.digest('SHA-1', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
    
    return hashHex
  }
  
  const signature = await generateSignature(signatureParams, config.apiSecret)
  
  // Create FormData for Cloudinary upload
  const formData = new FormData()
  formData.append('file', file, filename)
  formData.append('api_key', config.apiKey)
  formData.append('timestamp', uploadTimestamp.toString())
  formData.append('signature', signature)
  formData.append('resource_type', 'raw')
  formData.append('folder', 'content')
  formData.append('public_id', publicId)
  
  // Add invalidate parameter if requested
  if (invalidate) {
    formData.append('invalidate', 'true')
    console.log(`🔄 Invalidating CDN cache for: ${filename}`)
  }

  const response = await fetch(`https://api.cloudinary.com/v1_1/${config.cloudName}/upload`, {
    method: 'POST',
    body: formData
  })

  if (!response.ok) {
    const errorText = await response.text()
    console.error('Cloudinary upload failed:', errorText)
    throw new Error(`Upload failed: ${response.status} ${response.statusText}`)
  }

  const result = await response.json()
  console.log(`✅ Upload successful: ${filename}${invalidate ? ' (cache invalidated)' : ''}`)
  return result
}

// Helper function to save versions.json manifest
const saveVersionsManifest = async (versions: ContentVersion[], config: CloudinaryConfig): Promise<void> => {
  const manifestContent = JSON.stringify(versions, null, 2)
  const manifestBlob = new Blob([manifestContent], { type: 'application/json' })
  // Always invalidate versions.json to ensure immediate availability
  await uploadFileToCloudinary(manifestBlob, 'versions.json', config, true)
  console.log('📋 Versions manifest updated and cache invalidated')
}

// Helper function to save content-latest.json for fallback
const saveLatestContent = async (contentData: Record<string, any>, config: CloudinaryConfig): Promise<void> => {
  const jsonContent = JSON.stringify(contentData, null, 2)
  const latestContentBlob = new Blob([jsonContent], { type: 'application/json' })
  // Invalidate content-latest.json for immediate fallback availability
  await uploadFileToCloudinary(latestContentBlob, 'content-latest.json', config, true)
  console.log('📄 Latest content updated and cache invalidated')
}

// Helper function to migrate projects to incremental naming
const migrateProjectsToIncrementalNaming = (contentData: Record<string, any>): Record<string, any> => {
  if (!contentData.projects || typeof contentData.projects !== 'object') {
    return contentData
  }

  const projects = contentData.projects
  const projectEntries = Object.entries(projects)
  
  // Check if projects already use incremental naming
  const hasIncrementalNaming = projectEntries.every(([key]) => 
    key.match(/^project-\d+$/)
  )
  
  if (hasIncrementalNaming) {
    // Already using incremental naming, just ensure IDs match keys
    const updatedProjects: Record<string, any> = {}
    projectEntries.forEach(([key, project]: [string, any]) => {
      updatedProjects[key] = {
        ...project,
        id: key
      }
    })
    
    return {
      ...contentData,
      projects: updatedProjects
    }
  }

  // Migrate to incremental naming
  const migratedProjects: Record<string, any> = {}
  projectEntries.forEach(([_, project]: [string, any], index: number) => {
    const newKey = `project-${index + 1}`
    const newId = `project-${index + 1}`
    migratedProjects[newKey] = {
      ...project,
      id: newId
    }
  })

  console.log('🔄 Migrated projects to incremental naming:', {
    from: Object.keys(projects),
    to: Object.keys(migratedProjects)
  })

  return {
    ...contentData,
    projects: migratedProjects
  }
}

export const useCMSStore = create<CMSState>((set, get) => ({
  contentData: {},
  currentSection: null,
  isLoading: false,
  isSaving: false,
  cloudinaryConfig: loadCloudinaryConfig(),
  versions: loadVersionHistory(),
  currentVersion: '1.0.0',
  actions: {
    setContentData: (data) => {
      // Apply project migration when setting content data
      const migratedData = migrateProjectsToIncrementalNaming(data)
      set({ contentData: migratedData })
    },
    
    setCurrentSection: (section) => set({ currentSection: section }),
    
    setIsLoading: (loading) => set({ isLoading: loading }),
    
    setIsSaving: (saving) => set({ isSaving: saving }),
    
    updateContentValue: (path, value) => {
      const { contentData } = get()
      const newData = { ...contentData }
      setPropertyByPath(newData, path, value)
      set({ contentData: newData })
    },
    
    setCloudinaryConfig: (config) => {
      console.log('Saving Cloudinary config:', { 
        cloudName: config.cloudName ? '✓' : '✗',
        apiKey: config.apiKey ? '✓' : '✗',
        apiSecret: config.apiSecret ? '✓' : '✗'
      })
      set({ cloudinaryConfig: config })
      try {
        localStorage.setItem('cloudinaryConfig', JSON.stringify(config))
        console.log('Cloudinary config saved to localStorage successfully')
      } catch (error) {
        console.error('Error saving Cloudinary config to localStorage:', error)
      }
    },
    
    loadFromLocalStorage: () => {
      const config = loadCloudinaryConfig()
      const versions = loadVersionHistory()
      set({ cloudinaryConfig: config, versions })
    },
    
    saveToLocalStorage: () => {
      const { cloudinaryConfig, versions } = get()
      try {
        localStorage.setItem('cloudinaryConfig', JSON.stringify(cloudinaryConfig))
        localStorage.setItem('contentVersions', JSON.stringify(versions))
        console.log('Data manually saved to localStorage')
      } catch (error) {
        console.error('Error manually saving data:', error)
      }
    },
    
    saveToCloudinary: async (description?: string) => {
      const { contentData, cloudinaryConfig,  versions } = get()
      
      if (!cloudinaryConfig.cloudName || !cloudinaryConfig.apiKey || !cloudinaryConfig.apiSecret) {
        throw new Error('Cloudinary configuration is missing')
      }
      
      set({ isSaving: true })
      
      try {
        // Generate new version with timestamp
        const timestamp = Date.now()
        const versionId = `v${timestamp}`
        const filename = `content-${versionId}.json`
        
        // Create JSON blob
        const jsonContent = JSON.stringify(contentData, null, 2)
        const jsonBlob = new Blob([jsonContent], { type: 'application/json' })
        
        // Upload content file to Cloudinary
        const contentResult = await uploadFileToCloudinary(jsonBlob, filename, cloudinaryConfig)
        
        // Create version entry
        const newVersion: ContentVersion = {
          id: contentResult.public_id,
          timestamp,
          version: versionId,
          description: description || `Auto-saved version ${versionId}`,
          cloudinaryUrl: contentResult.secure_url,
          size: contentResult.bytes
        }
        
        // Update versions array
        const updatedVersions = [...versions, newVersion]
        
        // Save versions.json manifest for website discovery (with cache invalidation)
        console.log('🔄 Updating versions manifest and invalidating cache...')
        await saveVersionsManifest(updatedVersions, cloudinaryConfig)
        
        // Also save as content-latest.json for fallback (with cache invalidation)
        console.log('🔄 Updating latest content and invalidating cache...')
        await saveLatestContent(contentData, cloudinaryConfig)
        
        // Update store
        set({ 
          currentVersion: versionId,
          versions: updatedVersions,
          isSaving: false
        })
        
        // Save to localStorage
        localStorage.setItem('contentVersions', JSON.stringify(updatedVersions))
        
        console.log('Content saved to Cloudinary successfully:', newVersion)
        
      } catch (error) {
        set({ isSaving: false })
        console.error('Error saving to Cloudinary:', error)
        throw error
      }
    },
    
    loadVersionFromCloudinary: async (version: ContentVersion) => {
      if (!version.cloudinaryUrl) {
        throw new Error('Version has no Cloudinary URL')
      }
      
      set({ isLoading: true })
      
      try {
        const response = await fetch(version.cloudinaryUrl)
        
        if (!response.ok) {
          throw new Error(`Failed to load version: ${response.status} ${response.statusText}`)
        }
        
        const data = await response.json()
        
        // Apply project migration when loading from Cloudinary
        const migratedData = migrateProjectsToIncrementalNaming(data)
        
        set({ 
          contentData: migratedData,
          currentVersion: version.version,
          isLoading: false
        })
        
        console.log('Version loaded successfully:', version.version)
        
      } catch (error) {
        set({ isLoading: false })
        console.error('Error loading version from Cloudinary:', error)
        throw error
      }
    },
    
    addVersion: (version: ContentVersion) => {
      const { versions } = get()
      const updatedVersions = [...versions, version]
      set({ versions: updatedVersions })
      localStorage.setItem('contentVersions', JSON.stringify(updatedVersions))
    },
    
    getVersionHistory: () => {
      const { versions } = get()
      return versions.sort((a, b) => b.timestamp - a.timestamp)
    }
  }
}))

export const useActions = () => useCMSStore(state => state.actions) 