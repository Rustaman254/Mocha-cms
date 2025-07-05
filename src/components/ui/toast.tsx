import React, { useEffect, useState } from 'react'
import { CheckCircle, XCircle, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ToastProps {
  message: string
  type: 'success' | 'error'
  onClose: () => void
  duration?: number
}

export const Toast: React.FC<ToastProps> = ({
  message,
  type,
  onClose,
  duration = 3000
}) => {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Show toast
    const showTimer = setTimeout(() => setIsVisible(true), 100)
    
    // Auto-hide toast
    const hideTimer = setTimeout(() => {
      setIsVisible(false)
      setTimeout(onClose, 300) // Wait for fade out animation
    }, duration)

    return () => {
      clearTimeout(showTimer)
      clearTimeout(hideTimer)
    }
  }, [duration, onClose])

  const handleClose = () => {
    setIsVisible(false)
    setTimeout(onClose, 300)
  }

  return (
    <div
      className={cn(
        "fixed top-5 right-5 z-50 flex items-center gap-3 p-4 rounded-lg shadow-lg border transition-all duration-300 max-w-sm",
        "transform translate-x-0",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2",
        type === 'success' 
          ? "bg-green-50 border-green-200 text-green-800" 
          : "bg-red-50 border-red-200 text-red-800"
      )}
    >
      <div className="flex-shrink-0">
        {type === 'success' ? (
          <CheckCircle className="h-5 w-5 text-green-600" />
        ) : (
          <XCircle className="h-5 w-5 text-red-600" />
        )}
      </div>
      
      <div className="flex-1">
        <p className="text-sm font-medium">{message}</p>
      </div>
      
      <button
        onClick={handleClose}
        className={cn(
          "flex-shrink-0 p-1 rounded-full transition-colors",
          type === 'success' 
            ? "hover:bg-green-100 text-green-600" 
            : "hover:bg-red-100 text-red-600"
        )}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
} 