"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface WalletState {
  address: string | null
  isConnected: boolean
  isConnecting: boolean
}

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

interface TopNavProps {
  walletState: WalletState
  savedViews: SavedView[]
  filters: FilterState
  onConnectWallet: () => void
  onDisconnectWallet: () => void
  onFiltersChange: (filters: FilterState) => void
  onSaveView: () => void
  onLoadView: (view: SavedView) => void
  onDeleteSavedView: (viewId: string) => void
  onRefreshClusters: () => void
}
export function TopNav({
  walletState,
  savedViews,
  filters,
  onConnectWallet,
  onDisconnectWallet,
  onFiltersChange,
  onSaveView,
  onLoadView,
  onDeleteSavedView,
  onRefreshClusters,
}: TopNavProps) {
  const [isFiltersOpen, setIsFiltersOpen] = React.useState(false)
  const [isSavedViewsOpen, setIsSavedViewsOpen] = React.useState(false)
  const [activeMarketView, setActiveMarketView] = React.useState("collections")

  const primaryNavItems = ["Collections", "Portfolio", "Activity", "Airdrop"]
  const marketViewTabs = ["Collections", "Trending", "Favorites", "High Liquidity", "New"]

  const handleSourceToggle = (source: string) => {
    const newSources = filters.sources.includes(source)
      ? filters.sources.filter(s => s !== source)
      : [...filters.sources, source]
    
    onFiltersChange({
      ...filters,
      sources: newSources,
    })
  }

  const handleLiquidityChange = (value: string) => {
    const threshold = value === '' ? null : parseFloat(value)
    onFiltersChange({
      ...filters,
      liquidityThreshold: threshold,
    })
  }

  const handleExpiryChange = (field: 'from' | 'to', value: string) => {
    onFiltersChange({
      ...filters,
      expiryRange: {
        ...filters.expiryRange,
        [field]: value || undefined,
      },
    })
  }

  const formatDateForInput = (dateString?: string) => {
    if (!dateString) return ''
    return new Date(dateString).toISOString().slice(0, 16) // YYYY-MM-DDTHH:MM
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Primary top bar */}
      <div className="border-b border-border/60 bg-background/95">
        <div className="flex flex-wrap items-center gap-4 py-3">
          <div className="flex flex-wrap items-center gap-3 lg:gap-4">
            <div className="h-10 w-10 rounded bg-gradient-to-r from-blue-500 to-purple-600" />
            <div>
              <p className="text-sm font-semibold leading-tight text-foreground">SignalCast</p>
              <p className="text-xs text-muted-foreground">Prediction Intelligence</p>
            </div>
            <nav className="hidden md:flex items-center gap-3 text-[11px] uppercase text-muted-foreground">
              {primaryNavItems.map((item) => (
                <button
                  key={item}
                  className="rounded-full px-3 py-1 transition hover:text-foreground"
                >
                  {item}
                </button>
              ))}
            </nav>
          </div>

          <div className="hidden flex-1 lg:flex justify-center">
            <div className="relative w-full max-w-xl">
              <input
                type="text"
                placeholder="Search clusters, wallets, or ENS"
                className="w-full rounded-md border border-border/60 bg-background/80 px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground">
                ⌘K
              </span>
            </div>
          </div>

          <div className="ml-auto flex w-full items-center justify-end gap-3 md:w-auto">
            <Badge variant="secondary" className="text-[10px] uppercase">
              Live
            </Badge>
            <div className="flex items-center gap-2 rounded-md border border-border/60 bg-background px-3 py-1.5">
              {walletState.isConnected && walletState.address ? (
                <>
                  <div className="text-left">
                    <p className="text-xs font-medium text-foreground">Wallet</p>
                    <p className="text-xs font-mono text-muted-foreground">
                      {walletState.address.slice(0, 6)}...{walletState.address.slice(-4)}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={onDisconnectWallet}>
                    Disconnect
                  </Button>
                </>
              ) : (
                <Button
                  onClick={onConnectWallet}
                  disabled={walletState.isConnecting}
                  size="sm"
                >
                  {walletState.isConnecting ? "Connecting..." : "Connect Wallet"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Secondary nav + quick actions */}
      <div className="border-b border-border/50 bg-muted/40">
        <div className="container flex flex-wrap items-center gap-2 py-2 text-[11px] uppercase">
          <div className="flex flex-wrap items-center gap-2">
            {marketViewTabs.map((tab) => {
              const value = tab.toLowerCase().replace(/\s+/g, "-")
              const isActive = activeMarketView === value
              return (
                <button
                  key={tab}
                  onClick={() => setActiveMarketView(value)}
                  className={cn(
                    "rounded-full px-3 py-1 font-semibold transition",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab}
                </button>
              )
            })}
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-2 normal-case text-xs">
            <div className="hidden sm:flex items-center gap-4 text-muted-foreground">
              <span>Liquidity ≥ {filters.liquidityThreshold || "any"}</span>
              <span>
                Expiry:{" "}
                {filters.expiryRange?.from
                  ? new Date(filters.expiryRange.from).toLocaleDateString()
                  : "any"}
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsFiltersOpen(!isFiltersOpen)}
            >
              {isFiltersOpen ? "Hide Filters" : "Show Filters"}
            </Button>
            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsSavedViewsOpen(!isSavedViewsOpen)}
              >
                Saved Views {savedViews.length > 0 && `(${savedViews.length})`}
              </Button>
              {isSavedViewsOpen && savedViews.length > 0 && (
                <Card className="absolute right-0 top-full mt-2 w-80 max-h-96 overflow-y-auto z-50">
                  <CardHeader>
                    <CardTitle className="text-lg">Saved Views</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex items-center justify-between border-b pb-2">
                      <span className="text-sm font-medium">Your saved filter presets</span>
                      <Button variant="outline" size="sm" onClick={onSaveView}>
                        Save Current
                      </Button>
                    </div>
                    {savedViews.map((view) => (
                      <div
                        key={view.id}
                        className="flex items-center justify-between rounded p-2 hover:bg-muted/50 cursor-pointer"
                      >
                        <div
                          className="flex-1"
                          onClick={() => {
                            onLoadView(view)
                            setIsSavedViewsOpen(false)
                          }}
                        >
                          <div className="text-sm font-medium text-foreground">{view.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {view.filters.sources?.length || 0} sources | Min liquidity:{" "}
                            {view.filters.liquidityThreshold || "any"}
                          </div>
                        </div>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            onDeleteSavedView(view.id)
                          }}
                        >
                          Delete
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>
            <Button variant="outline" size="sm" onClick={onRefreshClusters}>
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* Source toggles */}
      <div className="border-b border-border/40 bg-background">
        <div className="container flex flex-wrap items-center gap-3 py-2">
          <span className="text-xs font-semibold uppercase text-muted-foreground">
            Sources
          </span>
          <div className="flex flex-wrap gap-2 flex-1">
            {["polymarket", "kalshi", "augur", "predictit", "smarkets", "other"].map((source) => (
              <Button
                key={source}
                variant={filters.sources.includes(source) ? "default" : "outline"}
                size="sm"
                onClick={() => handleSourceToggle(source)}
                className="text-xs uppercase"
              >
                {source}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Filters summary */}
      <div className="border-b bg-muted/15">
        <div className="container flex flex-wrap items-center justify-between gap-3 py-2 text-xs text-muted-foreground">
          <div className="flex flex-wrap items-center gap-4">
            <span>
              Sources: {filters.sources.length > 0 ? `${filters.sources.length} selected` : "All"}
            </span>
            <span>
              Liquidity: {filters.liquidityThreshold ? `$${filters.liquidityThreshold}` : "Any"}
            </span>
            <span>
              Expiry:{" "}
              {filters.expiryRange?.from
                ? new Date(filters.expiryRange.from).toLocaleDateString()
                : "Flexible"}
            </span>
          </div>
          <Badge variant="secondary" className="text-[10px] uppercase">
            Live data active
          </Badge>
        </div>
      </div>

      {/* Left Sidebar Filters Panel */}
      {isFiltersOpen && (
        <div className="fixed left-0 top-0 h-full w-80 bg-background border-r shadow-lg z-40 overflow-y-auto">
          <div className="p-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-foreground">Filters</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsFiltersOpen(false)}
              >
                ×
              </Button>
            </div>

            {/* Liquidity Threshold */}
            <div className="mb-6">
              <label className="text-sm font-medium text-foreground mb-2 block">Min Liquidity</label>
              <input
                type="number"
                placeholder="0"
                value={filters.liquidityThreshold || ''}
                onChange={(e) => handleLiquidityChange(e.target.value)}
                className="w-full px-3 py-2 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-ring bg-background text-foreground"
              />
            </div>

            {/* Expiry Range */}
            <div className="mb-6">
              <label className="text-sm font-medium text-foreground mb-2 block">Expiry Range</label>
              <div className="space-y-2">
                <input
                  type="datetime-local"
                  placeholder="From"
                  value={formatDateForInput(filters.expiryRange?.from)}
                  onChange={(e) => handleExpiryChange('from', e.target.value)}
                  className="w-full px-3 py-2 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-ring bg-background text-foreground"
                />
                <input
                  type="datetime-local"
                  placeholder="To"
                  value={formatDateForInput(filters.expiryRange?.to)}
                  onChange={(e) => handleExpiryChange('to', e.target.value)}
                  className="w-full px-3 py-2 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-ring bg-background text-foreground"
                />
              </div>
            </div>

            {/* Tags Filter */}
            <div className="mb-6">
              <label className="text-sm font-medium text-foreground mb-2 block">Tags</label>
              <input
                type="text"
                placeholder="Enter tags separated by commas"
                className="w-full px-3 py-2 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-ring bg-background text-foreground"
                // TODO: Implement tag filtering logic
              />
            </div>

            {/* Status */}
            <div className="mb-6">
              <label className="text-sm font-medium text-foreground mb-2 block">Status</label>
              <select className="w-full px-3 py-2 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-ring bg-background text-foreground">
                <option value="">All Status</option>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            {/* Category */}
            <div className="mb-6">
              <label className="text-sm font-medium text-foreground mb-2 block">Category</label>
              <select className="w-full px-3 py-2 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-ring bg-background text-foreground">
                <option value="">All Categories</option>
                <option value="politics">Politics</option>
                <option value="sports">Sports</option>
                <option value="finance">Finance</option>
                <option value="technology">Technology</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* Actions */}
            <div className="space-y-2">
              <Button variant="outline" className="w-full" onClick={() => {
                // Reset filters
                onFiltersChange({
                  sources: [],
                  expiryRange: {},
                  liquidityThreshold: null,
                  tags: [],
                })
              }}>
                Reset Filters
              </Button>
              <Button className="w-full" onClick={() => setIsFiltersOpen(false)}>
                Apply Filters
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Overlay when filters are open */}
      {isFiltersOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-30"
          onClick={() => setIsFiltersOpen(false)}
        />
      )}
    </header>
  )
}
