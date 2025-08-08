import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { ImageUpload } from './image-upload'
import { Plus, Trash2, Edit, Eye, EyeOff } from 'lucide-react'
import { useCMSStore } from '@/store/cms-store'

interface BlogPost {
  id: string
  title: string
  excerpt: string
  content: string
  category: string
  date: string
  author: string
  image: string
  readTime: string
  featured: boolean
  icon: string
}

interface BlogFieldProps {
  value: BlogPost[]
  path: string
  onShowToast: (message: string, type?: 'success' | 'error') => void
}

export const BlogField: React.FC<BlogFieldProps> = ({
  value,
  path,
  onShowToast
}) => {
  const { contentData, actions } = useCMSStore()
  const [posts, setPosts] = useState<BlogPost[]>(value || [])
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [expandedPosts, setExpandedPosts] = useState<Set<number>>(new Set())

  // Update local state when value prop changes
  useEffect(() => {
    setPosts(value || [])
  }, [value])

  // Update global content data when posts change
  const updateGlobalContent = (newPosts: BlogPost[]) => {
    const updatedContentData = { ...contentData }
    if (!updatedContentData.blog) {
      updatedContentData.blog = {}
    }
    updatedContentData.blog.posts = newPosts
    actions.setContentData(updatedContentData)
  }

  const addNewPost = () => {
    const newPost: BlogPost = {
      id: `blog-${Date.now()}`,
      title: '',
      excerpt: '',
      content: '',
      category: 'Blog',
      date: new Date().toLocaleDateString('en-US', { 
        day: 'numeric', 
        month: 'long' 
      }),
      author: '',
      image: '',
      readTime: '3 minute reading',
      featured: false,
      icon: '☕'
    }
    
    const updatedPosts = [...posts, newPost]
    setPosts(updatedPosts)
    updateGlobalContent(updatedPosts)
    setEditingIndex(posts.length)
    setExpandedPosts(new Set([posts.length]))
    onShowToast('New blog post added!')
  }

  const updatePost = (index: number, field: keyof BlogPost, value: any) => {
    const updatedPosts = [...posts]
    updatedPosts[index] = { ...updatedPosts[index], [field]: value }
    setPosts(updatedPosts)
    updateGlobalContent(updatedPosts)
  }

  const deletePost = (index: number) => {
    const updatedPosts = posts.filter((_, i) => i !== index)
    setPosts(updatedPosts)
    updateGlobalContent(updatedPosts)
    setEditingIndex(null)
    onShowToast('Blog post deleted!')
  }

  const toggleExpanded = (index: number) => {
    const newExpanded = new Set(expandedPosts)
    if (newExpanded.has(index)) {
      newExpanded.delete(index)
    } else {
      newExpanded.add(index)
    }
    setExpandedPosts(newExpanded)
  }

  const startEditing = (index: number) => {
    setEditingIndex(index)
    setExpandedPosts(new Set([index]))
  }

  const saveChanges = () => {
    // Changes are already saved to global state
    onShowToast('Blog posts updated successfully!')
    setEditingIndex(null)
  }

  const formatLabel = (str: string) => {
    return str
      .replace(/([A-Z])/g, ' $1')
      .replace(/[-_]/g, ' ')
      .replace(/^./, (char) => char.toUpperCase())
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-brown-900">Blog Posts</h3>
          <p className="text-sm text-brown-600">
            Manage your blog posts. Add, edit, or remove posts as needed.
          </p>
        </div>
        <Button onClick={addNewPost} className="bg-coffee-600 hover:bg-coffee-700">
          <Plus className="h-4 w-4 mr-2" />
          Add Blog Post
        </Button>
      </div>

      {posts.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-brown-600">No blog posts yet. Add your first post!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {posts.map((post, index) => (
            <Card key={post.id} className="border-2 border-coffee-100">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg">{post.icon}</span>
                      <h4 className="font-semibold text-brown-900">
                        {post.title || 'Untitled Blog Post'}
                      </h4>
                      {post.featured && (
                        <span className="px-2 py-1 text-xs bg-amber-100 text-amber-800 rounded-full">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-brown-600">
                      {post.excerpt || 'No excerpt available'}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-brown-500">
                      <span>{post.date}</span>
                      <span>•</span>
                      <span>{post.author}</span>
                      <span>•</span>
                      <span>{post.readTime}</span>
                      <span>•</span>
                      <span>{post.category}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleExpanded(index)}
                    >
                      {expandedPosts.has(index) ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => startEditing(index)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deletePost(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              {expandedPosts.has(index) && (
                <CardContent className="pt-0">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left Column - Basic Info */}
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor={`title-${index}`}>Title</Label>
                        <Input
                          id={`title-${index}`}
                          value={post.title}
                          onChange={(e) => updatePost(index, 'title', e.target.value)}
                          placeholder="Enter blog post title"
                          className="mt-1"
                        />
                      </div>

                      <div>
                        <Label htmlFor={`excerpt-${index}`}>Excerpt</Label>
                        <Textarea
                          id={`excerpt-${index}`}
                          value={post.excerpt}
                          onChange={(e) => updatePost(index, 'excerpt', e.target.value)}
                          placeholder="Enter a brief excerpt"
                          className="mt-1"
                          rows={3}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor={`author-${index}`}>Author</Label>
                          <Input
                            id={`author-${index}`}
                            value={post.author}
                            onChange={(e) => updatePost(index, 'author', e.target.value)}
                            placeholder="Author name"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor={`category-${index}`}>Category</Label>
                          <Input
                            id={`category-${index}`}
                            value={post.category}
                            onChange={(e) => updatePost(index, 'category', e.target.value)}
                            placeholder="Category"
                            className="mt-1"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor={`date-${index}`}>Date</Label>
                          <Input
                            id={`date-${index}`}
                            value={post.date}
                            onChange={(e) => updatePost(index, 'date', e.target.value)}
                            placeholder="e.g., 28. May"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor={`readTime-${index}`}>Read Time</Label>
                          <Input
                            id={`readTime-${index}`}
                            value={post.readTime}
                            onChange={(e) => updatePost(index, 'readTime', e.target.value)}
                            placeholder="e.g., 3 minute reading"
                            className="mt-1"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor={`icon-${index}`}>Icon</Label>
                          <Input
                            id={`icon-${index}`}
                            value={post.icon}
                            onChange={(e) => updatePost(index, 'icon', e.target.value)}
                            placeholder="e.g., ☕"
                            className="mt-1"
                          />
                        </div>
                        <div className="flex items-center space-x-2 pt-6">
                          <Switch
                            id={`featured-${index}`}
                            checked={post.featured}
                            onCheckedChange={(checked) => updatePost(index, 'featured', checked)}
                          />
                          <Label htmlFor={`featured-${index}`}>Featured Post</Label>
                        </div>
                      </div>
                    </div>

                    {/* Right Column - Content and Image */}
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor={`content-${index}`}>Content</Label>
                        <Textarea
                          id={`content-${index}`}
                          value={post.content}
                          onChange={(e) => updatePost(index, 'content', e.target.value)}
                          placeholder="Enter the full blog post content..."
                          className="mt-1"
                          rows={12}
                        />
                      </div>

                      <div>
                        <Label>Featured Image</Label>
                        <ImageUpload
                          value={post.image}
                          onChange={(url) => updatePost(index, 'image', url)}
                          onShowToast={onShowToast}
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}

      {editingIndex !== null && (
        <div className="flex justify-end gap-2 pt-4 border-t border-coffee-200">
          <Button
            variant="outline"
            onClick={() => setEditingIndex(null)}
          >
            Cancel
          </Button>
          <Button
            onClick={saveChanges}
            className="bg-coffee-600 hover:bg-coffee-700"
          >
            Save Changes
          </Button>
        </div>
      )}
    </div>
  )
} 