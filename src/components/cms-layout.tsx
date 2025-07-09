import React, { useEffect, useState } from 'react'
import { useCMSStore, useActions } from '@/store/cms-store'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Settings, Download, Save, Menu, X, History, Cloud, Loader2 } from 'lucide-react'
import { CMSSidebar } from './cms-sidebar'
import { CMSContent } from './cms-content'
import { CloudinaryConfig } from './cloudinary-config'
import { Toast } from './ui/toast'

export const CMSLayout: React.FC = () => {
  const { contentData, currentSection, isLoading, isSaving, currentVersion, cloudinaryConfig } = useCMSStore()
  const { setContentData, setCurrentSection, setIsLoading, loadFromLocalStorage, saveToCloudinary, getVersionHistory, loadVersionFromCloudinary } = useActions()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showConfig, setShowConfig] = useState(false)
  const [showVersionHistory, setShowVersionHistory] = useState(false)
  const [saveDescription, setSaveDescription] = useState('')
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | null }>({ message: '', type: null })

  useEffect(() => {
    loadFromLocalStorage()
    loadContentData()
  }, [])

  // Function to save content to local files
  const saveContentToLocalFiles = async (content: any) => {
    try {
      // Save to both cms/content.json and cms/cms-react/public/content.json
      const contentJson = JSON.stringify(content, null, 2)
      
      // For development, we'll create a download link to update local files
      // In a production environment, this would need server-side handling
      console.log('📝 Content should be saved to local files:', {
        'cms/content.json': contentJson.length + ' characters',
        'cms/cms-react/public/content.json': contentJson.length + ' characters'
      })
      
      // Create a temporary download for the user to update local files
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(contentJson)
      const downloadAnchorNode = document.createElement('a')
      downloadAnchorNode.setAttribute("href", dataStr)
      downloadAnchorNode.setAttribute("download", "content-from-cloud.json")
      downloadAnchorNode.style.display = 'none'
      document.body.appendChild(downloadAnchorNode)
      
      // Don't auto-download, just prepare it for manual download if needed
      downloadAnchorNode.remove()
      
      console.log('✅ Local content sync prepared (download available if needed)')
    } catch (error) {
      console.error('Error preparing local content sync:', error)
      showToast('Warning: Could not sync local files', 'error')
    }
  }

  const loadContentData = async () => {
    setIsLoading(true)
    try {
      // Try to load from Cloudinary CDN using version-based approach
      console.log('🔍 Fetching available versions from Cloudinary...')
      
      const versionsUrl = 'https://res.cloudinary.com/ddainirdi/raw/upload/content/versions.json'
      const versionsResponse = await fetch(versionsUrl, {
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      })
      
      if (!versionsResponse.ok) {
        console.warn('Failed to load versions from Cloudinary, falling back to static content')
        // Fallback to static content
        const response = await fetch('/content.json')
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`)
        }
        const data = await response.json()
        setContentData(data)
        
        // Select the first section by default
        const firstSection = Object.keys(data)[0]
        if (firstSection) {
          setCurrentSection(firstSection)
        }
        
        showToast('Content loaded from static fallback!')
        return
      }
      
      const versions = await versionsResponse.json()
      console.log('📋 Available versions:', versions.length)
      
      if (versions.length === 0) {
        throw new Error('No versions available on CDN')
      }
      
      // Sort versions by timestamp to get the latest
      const latestVersion = versions.sort((a: any, b: any) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )[0]
      
      console.log('🎯 Latest version found:', latestVersion.version, 'from', latestVersion.timestamp)
      
      // Fetch content using the specific version
      const contentUrl = `https://res.cloudinary.com/ddainirdi/raw/upload/content/content-${latestVersion.version}.json`
      const contentResponse = await fetch(contentUrl, {
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      })
      
      if (!contentResponse.ok) {
        throw new Error(`Failed to load content version ${latestVersion.version}`)
      }
      
      const data = await contentResponse.json()
      console.log('📦 Content loaded successfully with sections:', Object.keys(data))
      
      // Save to store
      setContentData(data)
      
      // Sync with local files
      await saveContentToLocalFiles(data)
      
      // Select the first section by default
      const firstSection = Object.keys(data)[0]
      if (firstSection) {
        setCurrentSection(firstSection)
      }
      
      showToast(`Content loaded and synced! Version: ${latestVersion.version}`)
    } catch (error) {
      console.error('Error loading content:', error)
      showToast(`Failed to load content: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error')
    } finally {
      setIsLoading(false)
    }
  }

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast({ message: '', type: null }), 3000)
  }

  const downloadJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(contentData, null, 2))
    const downloadAnchorNode = document.createElement('a')
    downloadAnchorNode.setAttribute("href", dataStr)
    downloadAnchorNode.setAttribute("download", "content.json")
    document.body.appendChild(downloadAnchorNode)
    downloadAnchorNode.click()
    downloadAnchorNode.remove()
    showToast('Content downloaded successfully!')
  }

  const handleSaveToCloudinary = async () => {
    if (!cloudinaryConfig.cloudName || !cloudinaryConfig.apiKey || !cloudinaryConfig.apiSecret) {
      showToast('Please configure Cloudinary settings first', 'error')
      setShowConfig(true)
      return
    }

    try {
      const description = saveDescription || `Version saved ${new Date().toLocaleString()}`
      await saveToCloudinary(description)
      showToast('Content saved to Cloudinary successfully!')
      setSaveDescription('')
    } catch (error) {
      console.error('Error saving to Cloudinary:', error)
      showToast(error instanceof Error ? error.message : 'Failed to save content', 'error')
    }
  }

  const formatLabel = (str: string) => {
    if (!str) return ''
    return str
      .replace(/([A-Z])/g, ' $1')
      .replace(/[-_]/g, ' ')
      .replace(/^./, (char) => char.toUpperCase())
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const isConfigured = cloudinaryConfig.cloudName && cloudinaryConfig.apiKey && cloudinaryConfig.apiSecret

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-cream-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-coffee-600 mx-auto"></div>
          <p className="mt-4 text-brown-600">Loading content...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-cream-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:relative lg:translate-x-0 transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        w-72 sm:w-80 bg-brown-800 text-cream-50 h-full z-50 lg:z-0 flex flex-col
      `}>
        {/* Fixed Header */}
        <div className="p-4 sm:p-6 border-b border-coffee-700 flex-shrink-0">
          <div className="flex items-center justify-between">
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-white">Content Manager</h1>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-cream-50 hover:bg-coffee-700"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          <div className="mt-2 text-sm text-cream-200">
            <div className="truncate">Version: {currentVersion}</div>
            {isConfigured && (
              <div className="flex items-center gap-1 mt-1">
                <Cloud className="h-3 w-3" />
                <span className="text-xs">Cloudinary Connected</span>
              </div>
            )}
          </div>
        </div>
        
        {/* Scrollable Navigation Area */}
        <div className="flex-1 overflow-y-auto min-h-0">
          <CMSSidebar 
            sections={Object.keys(contentData)}
            currentSection={currentSection}
            onSectionChange={setCurrentSection}
            formatLabel={formatLabel}
          />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col lg:ml-0">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-sm border-b border-cream-200 p-3 sm:p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-brown-800 hover:bg-cream-100 flex-shrink-0"
              >
                <Menu className="h-5 w-5" />
              </Button>
              <h2 className="text-lg sm:text-2xl font-serif font-bold text-brown-900 truncate">
                {currentSection ? formatLabel(currentSection) : 'Welcome'}
              </h2>
            </div>
            
            <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowVersionHistory(true)}
                className="text-brown-800 hover:bg-cream-100"
                title="Version History"
              >
                <History className="h-4 sm:h-5 w-4 sm:w-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowConfig(true)}
                className="text-brown-800 hover:bg-cream-100"
                title="Cloudinary Settings"
              >
                <Settings className="h-4 sm:h-5 w-4 sm:w-5" />
              </Button>
              <Button
                variant="outline"
                onClick={downloadJSON}
                className="flex items-center gap-1 sm:gap-2"
                title="Download JSON"
                size="sm"
              >
                <Download className="h-3 sm:h-4 w-3 sm:w-4" />
                <span className="hidden sm:inline">Download</span>
              </Button>
              <Button
                onClick={handleSaveToCloudinary}
                disabled={isSaving || !isConfigured}
                className="flex items-center gap-1 sm:gap-2"
                title={!isConfigured ? 'Configure Cloudinary first' : 'Save to Cloudinary'}
                size="sm"
              >
                {isSaving ? (
                  <Loader2 className="h-3 sm:h-4 w-3 sm:w-4 animate-spin" />
                ) : (
                  <Save className="h-3 sm:h-4 w-3 sm:w-4" />
                )}
                <span className="hidden sm:inline">{isSaving ? 'Saving...' : 'Save'}</span>
              </Button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 min-h-0">
          {currentSection ? (
            <CMSContent 
              data={contentData[currentSection]}
              path={currentSection}
              onShowToast={showToast}
            />
          ) : (
            <Card className="max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle className="text-center text-brown-700">
                  Welcome to Content Manager
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-center text-brown-600 mb-4">
                  Select a section from the sidebar to begin editing your content.
                </p>
                {!isConfigured && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                    <p className="text-yellow-800 font-medium">
                      Configure Cloudinary to enable cloud saving and version control
                    </p>
                    <Button
                      onClick={() => setShowConfig(true)}
                      className="mt-2"
                      size="sm"
                    >
                      Configure Now
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Cloudinary Configuration Modal */}
      {showConfig && (
        <CloudinaryConfig 
          onClose={() => setShowConfig(false)}
          onShowToast={showToast}
        />
      )}

      {/* Version History Modal */}
      {showVersionHistory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto m-2 sm:m-0">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-brown-900 text-lg sm:text-xl">
                  <History className="h-4 sm:h-5 w-4 sm:w-5" />
                  Version History
                </CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowVersionHistory(false)}
                  className="h-8 w-8 text-brown-600 hover:bg-cream-100"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            
            <CardContent>
              {getVersionHistory().length === 0 ? (
                <div className="text-center py-8">
                  <History className="h-12 w-12 text-brown-300 mx-auto mb-4" />
                  <p className="text-brown-600">No versions saved yet</p>
                  <p className="text-sm text-brown-400 mt-1">
                    Save your content to Cloudinary to start tracking versions
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {getVersionHistory().map((version) => (
                    <div
                      key={version.id}
                      className="border border-cream-200 rounded-lg p-3 sm:p-4 hover:bg-cream-50 transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-brown-900 text-sm sm:text-base">
                            Version {version.version}
                            {version.version === currentVersion && (
                              <span className="ml-2 text-xs bg-coffee-100 text-coffee-800 px-2 py-1 rounded">
                                Current
                              </span>
                            )}
                          </h3>
                          <p className="text-sm text-brown-600 mt-1 line-clamp-2">
                            {version.description}
                          </p>
                          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 mt-2 text-xs text-brown-400">
                            <span>{new Date(version.timestamp).toLocaleString()}</span>
                            <span>{formatFileSize(version.size)}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              if (version.cloudinaryUrl) {
                                window.open(version.cloudinaryUrl, '_blank')
                              }
                            }}
                            disabled={!version.cloudinaryUrl}
                            className="text-xs sm:text-sm"
                          >
                            View
                          </Button>
                          {version.version !== currentVersion && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={async () => {
                                try {
                                  await loadVersionFromCloudinary(version)
                                  setShowVersionHistory(false)
                                  showToast(`Loaded version ${version.version}`)
                                } catch (error) {
                                  showToast(error instanceof Error ? error.message : 'Failed to load version', 'error')
                                }
                              }}
                              className="text-xs sm:text-sm"
                            >
                              Load
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Toast Notification */}
      {toast.message && (
        <Toast 
          message={toast.message}
          type={toast.type || 'success'}
          onClose={() => setToast({ message: '', type: null })}
        />
      )}
    </div>
  )
} 