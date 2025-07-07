import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DynamicFormField } from './dynamic-form-field'
import { ImageUpload } from './image-upload'
import { Plus, Trash2, GripVertical } from 'lucide-react'

interface ArrayFieldProps {
  value: any[]
  onChange: (value: any[]) => void
  path: string
  onShowToast: (message: string, type?: 'success' | 'error') => void
}

export const ArrayField: React.FC<ArrayFieldProps> = ({
  value,
  onChange,
  path,
  onShowToast
}) => {
  // Check if this is an array of images
  const isImageArray = () => {
    const pathParts = path.split('.')
    const fieldName = pathParts[pathParts.length - 1]
    return fieldName.toLowerCase().includes('image') || 
           (Array.isArray(value) && value.some(item => 
             typeof item === 'string' && /\.(jpe?g|png|gif|webp)$/i.test(item)
           ))
  }

  const addItem = () => {
    const firstItem = value[0]
    let newItem: any
    
    if (isImageArray()) {
      // For image arrays, add an empty string that will be handled by ImageUpload
      newItem = ''
    } else if (typeof firstItem === 'object' && firstItem !== null) {
      // Deep clone the first item and reset values
      newItem = JSON.parse(JSON.stringify(firstItem, (_, v) => {
        if (typeof v === 'boolean') return false
        if (typeof v === 'number') return 0
        if (typeof v === 'string') return ''
        return v
      }))
    } else {
      newItem = ''
    }
    
    onChange([...value, newItem])
  }

  const removeItem = (index: number) => {
    const newValue = value.filter((_, i) => i !== index)
    onChange(newValue)
  }

  const updateItem = (index: number, newValue: any) => {
    const updatedArray = [...value]
    updatedArray[index] = newValue
    onChange(updatedArray)
  }

  const formatLabel = (str: string) => {
    if (!str) return ''
    return str
      .replace(/([A-Z])/g, ' $1')
      .replace(/[-_]/g, ' ')
      .replace(/^./, (char) => char.toUpperCase())
  }

  const getItemLabel = (index: number) => {
    const pathParts = path.split('.')
    const fieldName = pathParts[pathParts.length - 1]
    const singularName = fieldName.endsWith('s') ? fieldName.slice(0, -1) : fieldName
    return `${formatLabel(singularName)} ${index + 1}`
  }

  const isImageArrayType = isImageArray()

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h3 className="text-base sm:text-lg font-semibold text-brown-900">
          {formatLabel(path.split('.').pop() || '')} ({value.length})
        </h3>
        <Button
          onClick={addItem}
          size="sm"
          className="flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="h-3 sm:h-4 w-3 sm:w-4" />
          <span className="text-xs sm:text-sm">Add Item</span>
        </Button>
      </div>

      <div className="space-y-3 sm:space-y-4">
        {value.map((item, index) => (
          <Card key={index} className="relative">
            <CardHeader className="pb-3 p-3 sm:p-6 sm:pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <CardTitle className="text-sm font-medium text-brown-700 flex items-center gap-2">
                  <GripVertical className="h-3 sm:h-4 w-3 sm:w-4 text-brown-400 flex-shrink-0" />
                  <span className="truncate">{getItemLabel(index)}</span>
                </CardTitle>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => removeItem(index)}
                  className="h-7 w-7 sm:h-8 sm:w-8 p-0 self-start sm:self-auto"
                  title="Remove item"
                >
                  <Trash2 className="h-3 sm:h-4 w-3 sm:w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0 p-3 sm:p-6 sm:pt-0">
              {isImageArrayType && typeof item === 'string' ? (
                <ImageUpload
                  value={item}
                  onChange={(newValue) => updateItem(index, newValue)}
                  onShowToast={onShowToast}
                />
              ) : typeof item === 'object' && item !== null ? (
                <div className="space-y-3 sm:space-y-4">
                  {Object.entries(item).map(([key, val]) => (
                    <DynamicFormField
                      key={key}
                      fieldKey={key}
                      value={val}
                      path={`${path}[${index}].${key}`}
                      onShowToast={onShowToast}
                    />
                  ))}
                </div>
              ) : (
                <DynamicFormField
                  fieldKey={`item-${index}`}
                  value={item}
                  path={`${path}[${index}]`}
                  onShowToast={onShowToast}
                />
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {value.length === 0 && (
        <Card className="border-dashed border-2 border-cream-300">
          <CardContent className="py-6 sm:py-8 px-3 sm:px-6">
            <div className="text-center text-brown-500">
              <p className="text-sm">No items yet</p>
              <Button
                onClick={addItem}
                variant="ghost"
                className="mt-2"
                size="sm"
              >
                <Plus className="h-3 sm:h-4 w-3 sm:w-4 mr-2" />
                <span className="text-xs sm:text-sm">Add first item</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
} 