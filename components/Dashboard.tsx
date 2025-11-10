"use client"

import * as React from "react"
import {
  ArrowDownWideNarrow,
  Bell,
  Globe,
  LayoutGrid,
  List,
  Search,
  Sparkles,
  Star,
  Wallet,
  Copy,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import {
  marketMockData,
  heroStats,
  quickFilters,
  type MarketRow,
  type QuickFilter,
} from "@/lib/mock-data"

const primaryNavItems = ["Markets", "Portfolio", "Activity", "Airdrop"]
const viewTabs = ["Markets", "Trending", "Favorites", "Points"]

type SortKey =
  | "yesPrice"
  | "noPrice"
  | "sentimentScore"
  | "change1d"
  | "change7d"
  | "volume1d"
  | "volume7d"
  | "openInterest"
  | "liquidityScore"

const columnConfig: Array<{
  id: string
  label: string
  sortable?: boolean
  key?: SortKey
}> = [
  { id: "market", label: "MARKET" },
  { id: "yesPrice", label: "YES %", sortable: true, key: "yesPrice" },
  { id: "noPrice", label: "NO %", sortable: true, key: "noPrice" },
  { id: "sentiment", label: "SENTIMENT", sortable: true, key: "sentimentScore" },
  { id: "change1d", label: "1D CHANGE", sortable: true, key: "change1d" },
  { id: "change7d", label: "7D CHANGE", sortable: true, key: "change7d" },
  { id: "volume1d", label: "1D VOLUME", sortable: true, key: "volume1d" },
  { id: "volume7d", label: "7D VOLUME", sortable: true, key: "volume7d" },
  { id: "openInterest", label: "OPEN INTEREST", sortable: true, key: "openInterest" },
  { id: "liquidityScore", label: "LIQUIDITY", sortable: true, key: "liquidityScore" },
]

const quickFilterLogic: Record<QuickFilter, (row: MarketRow) => boolean> = {
  "us-politics": (row) => row.category === "US Politics",
  macro: (row) => row.category === "Macro",
  crypto: (row) => row.category === "Crypto",
  sports: (row) => row.category === "Sports",
  volatility: (row) => Math.abs(row.change1d) >= 2,
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" })

const formatNotional = (value?: number | null) => {
  if (value === null || value === undefined) return "-"
  return currencyFormatter.format(value)
}

const formatExpiry = (value: string) => {
  try {
    return dateFormatter.format(new Date(value))
  } catch {
    return value
  }
}

const ProbabilityCell = ({ value }: { value: number }) => (
  <span className="font-mono text-sm text-white">{(value * 100).toFixed(1)}%</span>
)

const sentimentStyles: Record<string, string> = {
  Bullish: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
  Bearish: "bg-red-500/15 text-red-300 border border-red-500/30",
  Neutral: "bg-zinc-700/40 text-zinc-200 border border-zinc-600/60",
}

const SentimentBadge = ({ sentiment }: { sentiment: string }) => (
  <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", sentimentStyles[sentiment] || sentimentStyles.Neutral)}>
    {sentiment}
  </span>
)

const ChangeCell = ({ value }: { value: number }) => (
  <span
    className={cn(
      "font-mono text-sm",
      value > 0 ? "text-emerald-400" : value < 0 ? "text-red-400" : "text-zinc-400",
    )}
  >
    {value > 0 ? "+" : ""}
    {value.toFixed(2)}%
  </span>
)

const TableHeaderButton = ({
  label,
  sortable,
  active,
  direction,
  onClick,
}: {
  label: string
  sortable?: boolean
  active?: boolean
  direction?: "asc" | "desc"
  onClick?: () => void
}) => {
  if (!sortable) {
    return (
      <span className="text-[11px] font-semibold uppercase text-zinc-500">
        {label}
      </span>
    )
  }

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-1 text-[11px] font-semibold uppercase",
        active ? "text-white" : "text-zinc-500 hover:text-zinc-300",
      )}
    >
      {label}
      <ArrowDownWideNarrow
        className={cn(
          "h-3.5 w-3.5 transition",
          active ? "opacity-100" : "opacity-30",
          direction === "asc" ? "rotate-180" : "rotate-0",
        )}
      />
    </button>
  )
}

export function Dashboard() {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [activePrimaryNav, setActivePrimaryNav] = React.useState("Markets")
  const [activeTab, setActiveTab] = React.useState("Markets")
  const [viewMode, setViewMode] = React.useState<"list" | "grid">("list")
  const [favoritesOnly, setFavoritesOnly] = React.useState(false)
  const [quickFilter, setQuickFilter] = React.useState<QuickFilter | null>(null)
  const [sortConfig, setSortConfig] = React.useState<{ key: SortKey; direction: "asc" | "desc" }>({
    key: "volume1d",
    direction: "desc",
  })
  const [favoriteIds, setFavoriteIds] = React.useState(
    () => new Set(marketMockData.filter((row) => row.isFavorite).map((row) => row.id)),
  )

  const handleSort = (key: SortKey) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return {
          key,
          direction: prev.direction === "desc" ? "asc" : "desc",
        }
      }
      return { key, direction: "desc" }
    })
  }

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const filteredMarkets = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return marketMockData.filter((row) => {
      const matchesSearch =
        query.length === 0 ||
        row.title.toLowerCase().includes(query) ||
        row.ticker.toLowerCase().includes(query) ||
        row.category.toLowerCase().includes(query)
      const matchesFavorites = !favoritesOnly || favoriteIds.has(row.id)
      const matchesQuickFilter =
        !quickFilter || (quickFilterLogic[quickFilter] && quickFilterLogic[quickFilter](row))
      return matchesSearch && matchesFavorites && matchesQuickFilter
    })
  }, [favoriteIds, favoritesOnly, quickFilter, searchQuery])

  const sortedMarkets = React.useMemo(() => {
    const sorted = [...filteredMarkets].sort((a, b) => {
      const valueA = a[sortConfig.key] ?? 0
      const valueB = b[sortConfig.key] ?? 0
      if (valueA === valueB) return 0
      return sortConfig.direction === "desc" ? valueB - valueA : valueA - valueB
    })
    return sorted
  }, [filteredMarkets, sortConfig])

  return (
    <div className="min-h-screen bg-[#050404] text-white">
      {/* Top navigation */}
      <header className="sticky top-0 z-40 border-b border-[#1a1a1a] bg-[#050404]/90 backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded bg-gradient-to-br from-yellow-400 to-orange-500 shadow-lg shadow-orange-500/30" />
            <div>
              <p className="text-sm font-semibold uppercase text-zinc-200">SIGNALCAST</p>
            </div>
          </div>

          <nav className="hidden flex-1 justify-center gap-6 text-xs uppercase text-zinc-500 md:flex">
            {primaryNavItems.map((item) => (
              <button
                key={item}
                onClick={() => setActivePrimaryNav(item)}
                className={cn(
                  "rounded-full px-3 py-1 transition",
                  activePrimaryNav === item ? "bg-zinc-800 text-white" : "hover:text-zinc-200",
                )}
              >
                {item}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button className="rounded border border-zinc-800 px-3 py-2 text-xs uppercase text-zinc-400 hover:border-zinc-600">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                <span>EN</span>
              </div>
            </button>
            <button className="rounded border border-zinc-800 p-2 text-zinc-400 hover:text-white">
              <Bell className="h-4 w-4" />
            </button>
            <Button
              className="bg-gradient-to-r from-yellow-400 to-orange-500 text-sm font-semibold uppercase text-black shadow-lg shadow-orange-500/40"
            >
              <Wallet className="mr-2 h-4 w-4" />
              Connect Wallet
            </Button>
          </div>
        </div>

        <div className="border-t border-[#1a1a1a] px-6 py-3">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative flex-1 min-w-[260px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Markets, wallets, or ENS"
                className="w-full rounded-md border border-[#1a1a1a] bg-black/60 py-2 pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 focus:border-orange-400 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                onClick={() => setViewMode("list")}
                className={cn(
                  "h-9 w-9 rounded border border-transparent p-0 text-zinc-400",
                  viewMode === "list" && "border-zinc-700 bg-zinc-900 text-white",
                )}
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                onClick={() => setViewMode("grid")}
                className={cn(
                  "h-9 w-9 rounded border border-transparent p-0 text-zinc-400",
                  viewMode === "grid" && "border-zinc-700 bg-zinc-900 text-white",
                )}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="space-y-6 px-6 pb-10 pt-6">
        {/* Secondary tabs */}
        <div className="flex flex-wrap items-center gap-4 border-b border-[#1a1a1a] pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-orange-400" />
            <span className="text-sm font-semibold uppercase text-zinc-300">
              Markets
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {viewTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab)
                  if (tab === "Favorites") {
                    setFavoritesOnly(true)
                  } else {
                    setFavoritesOnly(false)
                  }
                }}
                className={cn(
                  "rounded-full px-3 py-1 text-xs uppercase",
                  activeTab === tab
                    ? "bg-orange-400/20 text-orange-200"
                    : "text-zinc-500 hover:text-zinc-200",
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-3 text-xs uppercase text-zinc-500">
            <span className="flex items-center gap-1">
              Live <span className="h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span className="hidden md:inline-flex items-center gap-1">
              Top Offers
              <ArrowDownWideNarrow className="h-3 w-3 text-zinc-600" />
            </span>
          </div>
        </div>

        {/* Hero stats */}
        <div className="grid gap-4 md:grid-cols-3">
          {heroStats.map((stat) => (
            <Card key={stat.label} className="border border-[#1a1a1a] bg-[#0b0a0a] text-white">
              <CardContent className="space-y-1 p-4">
                <p className="text-[11px] uppercase text-zinc-500">{stat.label}</p>
                <p className="text-2xl font-semibold">{stat.value}</p>
                <p className="text-xs text-zinc-500">{stat.helper}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick filters */}
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#1a1a1a] bg-[#090808] p-4">
          <Badge variant="secondary" className="bg-zinc-900 text-[10px] uppercase">
            Quick filters
          </Badge>

          {quickFilters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setQuickFilter((prev) => (prev === filter.value ? null : filter.value))}
              className={cn(
                "rounded-full border border-transparent px-3 py-1 text-xs uppercase",
                quickFilter === filter.value
                  ? "border-orange-400 bg-orange-500/20 text-orange-200"
                  : "border-[#1a1a1a] text-zinc-500 hover:text-zinc-200",
              )}
            >
              {filter.label}
            </button>
          ))}

          <div className="ml-auto flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setFavoritesOnly((prev) => !prev)}
              className={cn(
                "h-8 gap-2 rounded-full border border-transparent px-3 text-xs uppercase text-zinc-400",
                favoritesOnly && "border-orange-400 bg-orange-500/20 text-orange-100",
              )}
            >
              <Star className={cn("h-3.5 w-3.5", favoritesOnly ? "fill-orange-300 text-orange-300" : "")} />
              Favorites
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 gap-2 rounded-full border border-[#1a1a1a] px-3 text-xs uppercase text-zinc-400"
            >
              <Copy className="h-3.5 w-3.5" />
              Save view
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-2xl border border-[#1a1a1a] bg-[#050505] shadow-2xl shadow-black/50">
          <div className="grid grid-cols-[2.4fr_repeat(9,minmax(110px,1fr))] gap-4 border-b border-[#1a1a1a] px-4 py-3 text-xs">
            {columnConfig.map((column) => {
              const sortKey = column.key
              return (
                <div key={column.id} className="flex items-center">
                  <TableHeaderButton
                    label={column.label}
                    sortable={column.sortable}
                    active={sortConfig.key === sortKey}
                    direction={sortConfig.direction}
                    onClick={sortKey ? () => handleSort(sortKey) : undefined}
                  />
                </div>
              )
            })}
          </div>

          <div className="divide-y divide-[#0f0f0f]">
            {sortedMarkets.map((row) => {
              const isFavorite = favoriteIds.has(row.id)
              return (
                <div
                  key={row.id}
                  className="grid grid-cols-[2.4fr_repeat(9,minmax(110px,1fr))] items-center gap-4 bg-gradient-to-r from-transparent via-[#090808] to-transparent px-4 py-4 text-sm transition hover:bg-[#0b0a0a]"
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => toggleFavorite(row.id)}
                      className={cn(
                        "rounded-full p-1 text-zinc-600 transition hover:text-white",
                        isFavorite && "text-orange-300",
                      )}
                    >
                      <Star className={cn("h-4 w-4", isFavorite && "fill-orange-300")} />
                    </button>
                    <div>
                      <p className="font-semibold">{row.title}</p>
                      <p className="text-xs text-zinc-500">
                        {row.source} • {row.category}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-zinc-500">
                        <span>Ends {formatExpiry(row.endTime)}</span>
                        <span>•</span>
                        <span className={row.status === "open" ? "text-emerald-300" : "text-zinc-400"}>
                          {row.status.toUpperCase()}
                        </span>
                        {row.tags?.map((tag) => (
                          <Badge key={`${row.id}-${tag}`} className="bg-zinc-900 text-[10px] text-zinc-300">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <ProbabilityCell value={row.yesPrice} />
                  <ProbabilityCell value={row.noPrice} />
                  <SentimentBadge sentiment={row.sentiment} />
                  <ChangeCell value={row.change1d} />
                  <ChangeCell value={row.change7d} />
                  <span className="font-mono text-sm text-white">{formatNotional(row.volume1d)}</span>
                  <span className="font-mono text-sm text-white">{formatNotional(row.volume7d)}</span>
                  <span className="font-mono text-sm text-white">{formatNotional(row.openInterest)}</span>
                  <span className="font-mono text-sm text-white">{(row.liquidityScore * 100).toFixed(0)}%</span>
                </div>
              )
            })}
          </div>
        </div>
      </main>

      {/* Footer status bar */}
      <footer className="sticky bottom-0 mt-8 border-t border-[#1a1a1a] bg-[#050404]/95">
        <div className="flex flex-wrap items-center gap-4 px-6 py-3 text-xs uppercase text-zinc-500">
          <Badge className="bg-emerald-500/20 text-emerald-300">Live data active</Badge>
          <div className="flex items-center gap-2">
            <span className="text-zinc-400">ETH</span>
            <span className="text-white">3563.34</span>
          </div>
          <Badge variant="secondary" className="bg-zinc-900 text-zinc-300">
            Collect
          </Badge>
          <Badge variant="secondary" className="bg-orange-500/20 text-orange-200">
            Trade
          </Badge>
          <div className="ml-auto flex items-center gap-6 text-[11px] text-zinc-500">
            <span>Network: Ethereum</span>
            <span>© {new Date().getFullYear()} SignalCast</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

