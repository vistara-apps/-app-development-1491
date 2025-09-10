import React, { useState } from 'react'
import { useApp } from '../context/AppContext'
import { BookOpen, Plus, Copy, Trash2, Tag, Search, CheckCircle } from 'lucide-react'

const SnippetLibrary = () => {
  const { snippets, addSnippet, deleteSnippet } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    text: '',
    tags: ''
  })
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedTag, setSelectedTag] = useState('')
  const [copiedId, setCopiedId] = useState(null)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.title.trim() || !formData.text.trim()) return

    const snippet = {
      title: formData.title.trim(),
      text: formData.text.trim(),
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(Boolean)
    }

    addSnippet(snippet)
    setFormData({ title: '', text: '', tags: '' })
    setShowForm(false)
  }

  const copyToClipboard = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  // Get all unique tags
  const allTags = [...new Set(snippets.flatMap(s => s.tags || []))]

  // Filter snippets
  const filteredSnippets = snippets.filter(snippet => {
    const matchesSearch = !searchTerm || 
      snippet.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      snippet.text.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesTag = !selectedTag || 
      (snippet.tags && snippet.tags.includes(selectedTag))

    return matchesSearch && matchesTag
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-dark-text mb-2">Snippet Library</h1>
          <p className="text-dark-muted">Save and organize your best DM templates</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Snippet
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-dark-muted" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search snippets..."
                className="w-full pl-10 input"
              />
            </div>
          </div>
          <div className="sm:w-48">
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="w-full input"
            >
              <option value="">All Tags</option>
              {allTags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Add Snippet Form */}
      {showForm && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-dark-text">Add New Snippet</h3>
            <button
              onClick={() => setShowForm(false)}
              className="text-dark-muted hover:text-dark-text"
            >
              ×
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-text mb-2">
                Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Networking - Tech Professional"
                className="w-full input"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-text mb-2">
                DM Text
              </label>
              <textarea
                value={formData.text}
                onChange={(e) => setFormData({ ...formData, text: e.target.value })}
                placeholder="Enter your DM template..."
                rows={4}
                className="w-full input resize-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-text mb-2">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="e.g., networking, professional, tech"
                className="w-full input"
              />
            </div>
            <div className="flex gap-3">
              <button type="submit" className="btn-primary">
                Save Snippet
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Snippets Grid */}
      {filteredSnippets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSnippets.map((snippet) => (
            <div key={snippet.snippetId} className="card">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-dark-text">{snippet.title}</h3>
                <button
                  onClick={() => deleteSnippet(snippet.snippetId)}
                  className="text-dark-muted hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              <p className="text-dark-text text-sm mb-4 line-clamp-3">
                {snippet.text}
              </p>

              {snippet.tags && snippet.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-4">
                  {snippet.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-gray-700 text-dark-muted text-xs rounded"
                    >
                      <Tag className="w-3 h-3" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-xs text-dark-muted">
                  {new Date(snippet.createdAt).toLocaleDateString()}
                </span>
                <button
                  onClick={() => copyToClipboard(snippet.text, snippet.snippetId)}
                  className="btn-secondary flex items-center gap-2 text-sm"
                >
                  {copiedId === snippet.snippetId ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  {copiedId === snippet.snippetId ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <BookOpen className="w-12 h-12 text-dark-muted mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-dark-text mb-2">
            {snippets.length === 0 ? 'No snippets yet' : 'No matching snippets'}
          </h3>
          <p className="text-dark-muted mb-4">
            {snippets.length === 0 
              ? 'Start building your DM template library'
              : 'Try adjusting your search or filters'
            }
          </p>
          {snippets.length === 0 && (
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary"
            >
              Add Your First Snippet
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default SnippetLibrary