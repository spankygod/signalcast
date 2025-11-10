"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface ClusterMember {
  id: string
  title: string
  question: string
  slug: string
  source: string
  sourceMarketId: string
  category: string
  status: string
  endTime: string | null
  liquidityScore: number | null
  volume24h: number | null
  openInterest: number | null
  updatedAt: string
  contracts: {
    outcome: "YES" | "NO" | null
    price: number
    bestBid: number | null
    bestAsk: number | null
    lastTradePrice: number | null
    liquidity: number | null
    openInterest: number | null
  }[]
  similarityScore: number | null
  weight: number | null
}

interface Cluster {
  id: string
  slug: string
  representativeTitle: string
  aggregatedProbability: number
  liquidityScore: number | null
  disagreementScore: number | null
  updatedAt: string
  memberCount: number
  sources: string[]
  members: ClusterMember[]
}

interface ClusterGridProps {
  clusters: Cluster[]
  isLoading: boolean
  onClusterClick: (cluster: Cluster) => void
  selectedClusterId?: string
}

export function ClusterGrid({
  clusters,
  isLoading,
  onClusterClick,
  selectedClusterId,
}: ClusterGridProps) {
  const compactNumber = React.useMemo(
    () => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }),
    [],
  )

  const formatProbability = (prob?: number | null) => {
    if (prob === null || prob === undefined || Number.isNaN(prob)) return "—"
    return `${(prob * 100).toFixed(1)}%`
  }

  const formatCurrency = (value?: number | null) => {
    if (value === null || value === undefined || Number.isNaN(Number(value))) return "—"
    if (value === 0) return "$0"
    return `$${compactNumber.format(Number(value))}`
  }

  const sumMemberMetric = (
    cluster: Cluster,
    metric: "volume24h" | "openInterest" | "liquidityScore",
  ) =>
    cluster.members.reduce((total, member) => {
      const metricValue = member[metric]
      return total + (metricValue ? Number(metricValue) : 0)
    }, 0)

  const getTopBid = (cluster: Cluster) => {
    const bids: number[] = []
    cluster.members.forEach((member) => {
      member.contracts.forEach((contract) => {
        const candidate = contract.bestBid ?? contract.price
        if (candidate !== null && candidate !== undefined) {
          bids.push(Number(candidate))
        }
      })
    })
    if (bids.length === 0) {
      return null
    }
    return Math.max(...bids)
  }

  const getPrimaryCategory = (cluster: Cluster) =>
    cluster.members[0]?.category || cluster.members[0]?.status || "General"

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    return `${diffDays}d ago`
  }

  const getEarliestEndTime = (cluster: Cluster) => {
    const timestamps = cluster.members
      .map((member) => (member.endTime ? new Date(member.endTime).getTime() : null))
      .filter((time): time is number => Boolean(time))

    if (timestamps.length === 0) return null
    return new Date(Math.min(...timestamps)).toLocaleDateString()
  }

  const renderLoadingRows = () => (
    <div className="divide-y divide-border">
      {Array.from({ length: 8 }).map((_, idx) => (
        <div
          key={`skeleton-${idx}`}
          className="grid grid-cols-[2fr_repeat(8,minmax(120px,1fr))] items-center gap-4 px-4 py-3 text-sm"
        >
          <div className="col-span-full h-4 rounded bg-muted/40" />
        </div>
      ))}
    </div>
  )

  if (isLoading) {
    return (
      <div className="overflow-hidden rounded-xl border border-border/60 bg-card shadow-sm">
        {renderLoadingRows()}
      </div>
    )
  }

  if (clusters.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border/60 bg-muted/10 py-16 text-center">
        <p className="text-lg font-semibold text-foreground">No clusters match these filters</p>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          Adjust your liquidity threshold, change the date range, or reset filters to explore all live topics.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border/60 bg-card shadow-sm">
      <table className="min-w-full text-sm">
        <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
          <tr>
            <th className="px-4 py-3 text-left font-semibold">Topic</th>
            <th className="px-4 py-3 text-left font-semibold">Sources</th>
            <th className="px-4 py-3 text-right font-semibold">Consensus</th>
            <th className="px-4 py-3 text-right font-semibold">Top Bid</th>
            <th className="px-4 py-3 text-right font-semibold">Liquidity</th>
            <th className="px-4 py-3 text-right font-semibold">24h Volume</th>
            <th className="px-4 py-3 text-right font-semibold">Open Interest</th>
            <th className="px-4 py-3 text-center font-semibold">Markets</th>
            <th className="px-4 py-3 text-right font-semibold">Next Event</th>
          </tr>
        </thead>
        <tbody>
          {clusters.map((cluster) => {
            const rowVolume = sumMemberMetric(cluster, "volume24h")
            const rowOpenInterest = sumMemberMetric(cluster, "openInterest")
            const rowLiquidity = cluster.liquidityScore ?? sumMemberMetric(cluster, "liquidityScore")
            const topBid = getTopBid(cluster)
            const nextEvent = getEarliestEndTime(cluster)

            return (
              <tr
                key={cluster.id}
                onClick={() => onClusterClick(cluster)}
                className={cn(
                  "border-t border-border/40 transition hover:bg-muted/20",
                  selectedClusterId === cluster.id && "bg-muted/30",
                )}
              >
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-xs font-semibold text-white">
                      {cluster.memberCount}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {cluster.representativeTitle}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{getPrimaryCategory(cluster)}</span>
                        <span>&bull;</span>
                        <span className="uppercase">{cluster.slug}</span>
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="flex flex-wrap gap-1">
                    {cluster.sources.slice(0, 3).map((source) => (
                      <Badge key={source} variant="secondary" className="text-[10px] uppercase">
                        {source}
                      </Badge>
                    ))}
                    {cluster.sources.length > 3 && (
                      <Badge variant="outline" className="text-[10px] uppercase">
                        +{cluster.sources.length - 3}
                      </Badge>
                    )}
                  </div>
                </td>
                <td className="px-4 py-4 text-right font-semibold text-foreground">
                  {formatProbability(cluster.aggregatedProbability)}
                </td>
                <td className="px-4 py-4 text-right text-muted-foreground">
                  {formatProbability(topBid)}
                </td>
                <td className="px-4 py-4 text-right">
                  {formatCurrency(rowLiquidity)}
                </td>
                <td className="px-4 py-4 text-right">
                  {formatCurrency(rowVolume)}
                </td>
                <td className="px-4 py-4 text-right">
                  {formatCurrency(rowOpenInterest)}
                </td>
                <td className="px-4 py-4 text-center">
                  <Badge variant="outline" className="text-[11px]">
                    {cluster.memberCount} mkts
                  </Badge>
                  {cluster.disagreementScore && cluster.disagreementScore > 0.1 && (
                    <Badge variant="warning" className="ml-2 text-[10px]">
                      High disagreement
                    </Badge>
                  )}
                </td>
                <td className="px-4 py-4 text-right text-muted-foreground">
                  {nextEvent || formatTimeAgo(cluster.updatedAt)}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
