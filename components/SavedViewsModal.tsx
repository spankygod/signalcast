"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { X, Trash2, Edit, Save, Filter } from "lucide-react"

interface SavedView {
  id: string
  title: string
  filters: {
    sources?: string[]
    expiryRange?: { from?: string; to?: string }
    liquidityThreshold?: number
    tags?: string[]
  }
  createdAt: string
  updatedAt: string
}

interface FilterState {
  sources: string[]
  expiryRange: { from?: string; to?: string }
  liquidityThreshold: number | null
  tags: string[]
}

interface SavedViewsModalProps {
  isOpen: boolean
  savedViews: SavedView[]
  currentFilters: FilterState
  onClose: () => void
  onSaveView: (title: string) => void
  onLoadView: (view: SavedView) => void
  onUpdateView: (viewId: string, title: string) => void
  onDeleteView: (viewId: string) => void
}

export function SavedViewsModal({
  isOpen,
  savedViews,
  currentFilters,
  onClose,
  onSaveView,
  onLoadView,
  onUpdateView,
  onDeleteView,
}: SavedViewsModalProps) {
  const [newViewTitle, setNewViewTitle] = React.useState("")
  const [editingViewId, setEditingViewId] = React.useState<string | null>(null)
  const [editingTitle, setEditingTitle] = React.useState("")
  const [activeTab, setActiveTab] = React.useState<"saved" | "create">("saved")

  const handleClose = () => {
    setNewViewTitle("")
    setEditingViewId(null)
    setEditingTitle("")
    setActiveTab("saved")
    onClose()
  }

  const handleSaveView = () => {
    if (newViewTitle.trim()) {
      onSaveView(newViewTitle.trim())
      setNewViewTitle("")
    }
  }

  const handleEditView = (view: SavedView) => {
    setEditingViewId(view.id)
    setEditingTitle(view.title)
  }

  const handleUpdateView = () => {
    if (editingViewId && editingTitle.trim()) {
      onUpdateView(editingViewId, editingTitle.trim())
      setEditingViewId(null)
      setEditingTitle("")
    }
  }

  const handleCancelEdit = () => {
    setEditingViewId(null)
    setEditingTitle("")
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const summarizeFilters = (filters: SavedView['filters']) => {
    const parts: string[] = []
    
    if (filters.sources && filters.sources.length > 0) {
      parts.push(`${filters.sources.length} source${filters.sources.length > 1 ? 's' : ''}`)
    }
    
    if (filters.liquidityThreshold) {
      parts.push(`Min $${filters.liquidityThreshold.toLocaleString()}`)
    }
    
    if (filters.expiryRange?.from || filters.expiryRange?.to) {
      parts.push('Date range')
    }
    
    if (filters.tags && filters.tags.length > 0) {
      parts.push(`${filters.tags.length} tag${filters.tags.length > 1 ? 's' : ''}`)
    }
    
    return parts.length > 0 ? parts.join(' • ') : 'All markets'
  }

  const getCurrentFiltersSummary = () => {
    // Convert FilterState to match SavedView['filters'] format
    const filtersForSummary = {
      sources: currentFilters.sources,
      expiryRange: currentFilters.expiryRange,
      liquidityThreshold: currentFilters.liquidityThreshold || undefined,
      tags: currentFilters.tags,
    }
    return summarizeFilters(filtersForSummary)
  }

  const isCurrentFiltersEmpty = () => {
    return !currentFilters.sources.length && 
           !currentFilters.liquidityThreshold && 
           !currentFilters.expiryRange?.from && 
           !currentFilters.expiryRange?.to && 
           !currentFilters.tags.length
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-background rounded-lg shadow-lg max-w-2xl w-full max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold">Saved Views</h2>
            <p className="text-sm text-muted-foreground">Manage your filter presets</p>
          </div>
          <Button variant="ghost" size="sm" onClick={handleClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex border-b">
          <Button
            variant={activeTab === "saved" ? "default" : "ghost"}
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
            onClick={() => setActiveTab("saved")}
          >
            <Filter className="h-4 w-4 mr-2" />
            Saved Views ({savedViews.length})
          </Button>
          <Button
            variant={activeTab === "create" ? "default" : "ghost"}
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
            onClick={() => setActiveTab("create")}
          >
            <Save className="h-4 w-4 mr-2" />
            Save Current View
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === "saved" && (
            <div className="p-6">
              {savedViews.length === 0 ? (
                <div className="text-center py-12">
                  <Filter className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No saved views yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Save your current filter settings to quickly access them later
                  </p>
                  <Button onClick={() => setActiveTab("create")}>
                    Create Your First Saved View
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {savedViews.map((view) => (
                    <Card key={view.id} className="transition-all hover:shadow-md">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            {editingViewId === view.id ? (
                              <div className="space-y-2">
                                <input
                                  type="text"
                                  value={editingTitle}
                                  onChange={(e) => setEditingTitle(e.target.value)}
                                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-ring"
                                  placeholder="View title"
                                  autoFocus
                                />
                                <div className="flex space-x-2">
                                  <Button size="sm" onClick={handleUpdateView}>
                                    Save
                                  </Button>
                                  <Button variant="outline" size="sm" onClick={handleCancelEdit}>
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <div className="flex items-center justify-between mb-2">
                                  <h3 className="font-semibold text-lg">{view.title}</h3>
                                  <div className="flex space-x-1">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleEditView(view)}
                                    >
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => onDeleteView(view.id)}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </div>
                                
                                <div className="space-y-2">
                                  <div className="flex items-center space-x-2">
                                    <Badge variant="secondary">
                                      {summarizeFilters(view.filters)}
                                    </Badge>
                                  </div>
                                  
                                  <div className="text-sm text-muted-foreground">
                                    {view.filters.sources && view.filters.sources.length > 0 && (
                                      <div className="mb-1">
                                        Sources: {view.filters.sources.join(', ')}
                                      </div>
                                    )}
                                    {view.filters.liquidityThreshold && (
                                      <div className="mb-1">
                                        Min liquidity: ${view.filters.liquidityThreshold.toLocaleString()}
                                      </div>
                                    )}
                                    {view.filters.expiryRange?.from && view.filters.expiryRange?.to && (
                                      <div className="mb-1">
                                        Date range: {formatDate(view.filters.expiryRange.from)} - {formatDate(view.filters.expiryRange.to)}
                                      </div>
                                    )}
                                  </div>
                                  
                                  <div className="text-xs text-muted-foreground">
                                    Created: {formatDate(view.createdAt)} • 
                                    Updated: {formatDate(view.updatedAt)}
                                  </div>
                                </div>

                                <div className="flex space-x-2 mt-3">
                                  <Button 
                                    size="sm" 
                                    onClick={() => {
                                      onLoadView(view)
                                      handleClose()
                                    }}
                                  >
                                    Load This View
                                  </Button>
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => {
                                      onLoadView(view)
                                    }}
                                  >
                                    Load & Keep Open
                                  </Button>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "create" && (
            <div className="p-6">
              <div className="space-y-6">
                {/* Current Filters Summary */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Current Filters</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <span className="text-sm font-medium">Summary: </span>
                        <span className="text-sm">
                          {isCurrentFiltersEmpty() ? 
                            "No active filters - showing all markets" : 
                            getCurrentFiltersSummary()
                          }
                        </span>
                      </div>
                      
                      {!isCurrentFiltersEmpty() && (
                        <div className="text-sm text-muted-foreground space-y-1">
                          {currentFilters.sources.length > 0 && (
                            <div>Sources: {currentFilters.sources.join(', ')}</div>
                          )}
                          {currentFilters.liquidityThreshold && (
                            <div>Min liquidity: ${currentFilters.liquidityThreshold.toLocaleString()}</div>
                          )}
                          {(currentFilters.expiryRange?.from || currentFilters.expiryRange?.to) && (
                            <div>
                              Date range: 
                              {currentFilters.expiryRange?.from && ` From: ${formatDate(currentFilters.expiryRange.from)}`}
                              {currentFilters.expiryRange?.to && ` To: ${formatDate(currentFilters.expiryRange.to)}`}
                            </div>
                          )}
                          {currentFilters.tags.length > 0 && (
                            <div>Tags: {currentFilters.tags.join(', ')}</div>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Save Form */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Save Current View</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Give your current filter settings a memorable name
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label htmlFor="view-title" className="block text-sm font-medium mb-2">
                        View Title
                      </label>
                      <input
                        id="view-title"
                        type="text"
                        value={newViewTitle}
                        onChange={(e) => setNewViewTitle(e.target.value)}
                        placeholder="e.g., High Liquidity Politics Markets"
                        className="w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-ring"
                        maxLength={100}
                        autoFocus
                      />
                      <div className="text-xs text-muted-foreground mt-1">
                        {newViewTitle.length}/100 characters
                      </div>
                    </div>

                    {isCurrentFiltersEmpty() && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                        <div className="text-sm text-yellow-800">
                      <strong>Note:</strong> You&rsquo;re about to save a view with no active filters. 
                      This will be equivalent to showing all markets.
                        </div>
                      </div>
                    )}

                    <div className="flex space-x-2">
                      <Button 
                        onClick={handleSaveView}
                        disabled={!newViewTitle.trim()}
                        className="flex-1"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        Save View
                      </Button>
                      <Button variant="outline" onClick={handleClose}>
                        Cancel
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {activeTab === "saved" && savedViews.length > 0 && (
          <div className="border-t p-4">
            <div className="text-sm text-muted-foreground">
              {savedViews.length} saved view{savedViews.length > 1 ? 's' : ''} • 
              Click &ldquo;Load This View&rdquo; to apply filters instantly
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

