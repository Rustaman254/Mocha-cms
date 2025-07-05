import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DynamicFormField } from './dynamic-form-field'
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
  const addItem = () => {
    const firstItem = value[0]
    let newItem: any
    
    if (typeof firstItem === 'object' && firstItem !== null) {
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
/* 
  const updateItem = (index: number, newValue: any) => {
    const updatedArray = [...value]
    updatedArray[index] = newValue
    onChange(updatedArray)
  }
 */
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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-brown-900">
          {formatLabel(path.split('.').pop() || '')} ({value.length})
        </h3>
        <Button
          onClick={addItem}
          size="sm"
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Item
        </Button>
      </div>

      <div className="space-y-4">
        {value.map((item, index) => (
          <Card key={index} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-brown-700 flex items-center gap-2">
                  <GripVertical className="h-4 w-4 text-brown-400" />
                  {getItemLabel(index)}
                </CardTitle>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => removeItem(index)}
                  className="h-8 w-8 p-0"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {typeof item === 'object' && item !== null ? (
                <div className="space-y-4">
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
          <CardContent className="py-8">
            <div className="text-center text-brown-500">
              <p className="text-sm">No items yet</p>
              <Button
                onClick={addItem}
                variant="ghost"
                className="mt-2"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add first item
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
} 