"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { X, ExternalLink, TrendingUp, TrendingDown, DollarSign } from "lucide-react"
import { cn } from "@/lib/utils"

interface Contract {
  outcome: "YES" | "NO" | null
  price: number
  bestBid: number | null
  bestAsk: number | null
  lastTradePrice: number | null
  liquidity: number | null
  openInterest: number | null
}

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
  contracts: Contract[]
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

interface ClusterDrawerProps {
  cluster: Cluster | null
  isOpen: boolean
  onClose: () => void
}

export function ClusterDrawer({ cluster, isOpen, onClose }: ClusterDrawerProps) {
  if (!cluster) return null

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price)
  }

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(1)}%`
  }

  const formatLiquidity = (score: number | null) => {
    if (!score) return "N/A"
    return score.toLocaleString()
  }

  const getSpread = (bid: number | null, ask: number | null) => {
    if (!bid || !ask) return null
    return ((ask - bid) / ask) * 100
  }

  const getPriceChange = (current: number, previous: number | null) => {
    if (!previous) return null
    const change = ((current - previous) / previous) * 100
    return change
  }

  const getSourceColor = (source: string) => {
    switch (source.toLowerCase()) {
      case 'polymarket': return 'bg-blue-500'
      case 'kalshi': return 'bg-green-500'
      case 'augur': return 'bg-purple-500'
      default: return 'bg-gray-500'
    }
  }

  const getMarketUrl = (source: string, slug: string) => {
    switch (source.toLowerCase()) {
      case 'polymarket': return `https://polymarket.com/event/${slug}`
      case 'kalshi': return `https://kalshi.com/markets/${slug}`
      case 'augur': return `https://www.augur.com/markets/${slug}`
      default: return '#'
    }
  }

  return (
    <div className={cn(
      "fixed inset-y-0 right-0 z-50 w-full max-w-2xl bg-background shadow-xl transform transition-transform duration-300 ease-in-out",
      isOpen ? "translate-x-0" : "translate-x-full"
    )}>
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <h2 className="text-lg font-semibold">{cluster.representativeTitle}</h2>
            <p className="text-sm text-muted-foreground">Cluster Analysis</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Cluster Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">
                      {formatPercentage(cluster.aggregatedProbability)}
                    </div>
                    <div className="text-sm text-muted-foreground">Aggregated Probability</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {cluster.memberCount}
                    </div>
                    <div className="text-sm text-muted-foreground">Markets in Cluster</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {formatLiquidity(cluster.liquidityScore)}
                    </div>
                    <div className="text-sm text-muted-foreground">Total Liquidity Score</div>
                  </div>
                </div>

                {/* Sources */}
                <div className="mt-4">
                  <div className="text-sm font-medium mb-2">Data Sources</div>
                  <div className="flex flex-wrap gap-2">
                    {cluster.sources.map((source) => (
                      <Badge key={source} variant="secondary" className="flex items-center gap-1">
                        <div className={cn("w-2 h-2 rounded-full", getSourceColor(source))} />
                        {source}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Disagreement Score */}
                {cluster.disagreementScore && (
                  <div className="mt-4">
                    <div className="text-sm font-medium mb-2">Market Disagreement</div>
                    <div className="flex items-center space-x-2">
                      <div className={cn(
                        "w-3 h-3 rounded-full",
                        cluster.disagreementScore > 0.1 ? "bg-red-500" : "bg-yellow-500"
                      )} />
                      <span className="text-sm">
                        {cluster.disagreementScore > 0.1 ? "High disagreement" : "Moderate disagreement"} 
                        ({formatPercentage(cluster.disagreementScore)})
                      </span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Markets Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Markets in Cluster</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Per-source odds and pricing details
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {cluster.members.map((member) => (
                    <div key={member.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2 flex-1">
                          <div className={cn("w-3 h-3 rounded-full", getSourceColor(member.source))} />
                          <div>
                            <div className="font-medium">{member.source}</div>
                            <div className="text-sm text-muted-foreground">{member.category}</div>
                          </div>
                        </div>
                        <a
                          href={getMarketUrl(member.source, member.slug)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-500 hover:text-blue-600"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </div>

                      <div className="text-sm mb-3">
                        <p className="font-medium mb-1">{member.question}</p>
                        {member.endTime && (
                          <p className="text-muted-foreground">
                            Ends: {new Date(member.endTime).toLocaleDateString()}
                          </p>
                        )}
                      </div>

                      {/* Contracts */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {member.contracts.map((contract) => (
                          <div key={contract.outcome || 'unknown'} className="border rounded p-3">
                            <div className="flex items-center justify-between mb-2">
                              <div className="font-medium">
                                {contract.outcome || 'Unknown Outcome'}
                              </div>
                              <div className="text-2xl font-bold">
                                {formatPercentage(contract.price)}
                              </div>
                            </div>

                            {/* Price Info */}
                            <div className="space-y-1 text-xs text-muted-foreground">
                              <div className="flex justify-between">
                                <span>Best Bid:</span>
                                <span>{contract.bestBid ? formatPrice(contract.bestBid) : 'N/A'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Best Ask:</span>
                                <span>{contract.bestAsk ? formatPrice(contract.bestAsk) : 'N/A'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Last Trade:</span>
                                <span>{contract.lastTradePrice ? formatPrice(contract.lastTradePrice) : 'N/A'}</span>
                              </div>
                              {contract.bestBid && contract.bestAsk && (
                                <div className="flex justify-between font-medium">
                                  <span>Spread:</span>
                                  <span>{getSpread(contract.bestBid, contract.bestAsk)?.toFixed(2)}%</span>
                                </div>
                              )}
                            </div>

                            {/* Liquidity Info */}
                            {contract.liquidity && (
                              <div className="mt-2 pt-2 border-t">
                                <div className="flex items-center space-x-2 text-xs">
                                  <DollarSign className="h-3 w-3" />
                                  <span>Liquidity: {formatLiquidity(contract.liquidity)}</span>
                                </div>
                              </div>
                            )}

                            {/* Price Change Indicator */}
                            {contract.lastTradePrice && (
                              <div className="mt-2 pt-2 border-t">
                                <div className="flex items-center space-x-2 text-xs">
                                  {getPriceChange(contract.price, contract.lastTradePrice) !== null && (
                                    <>
                                      {getPriceChange(contract.price, contract.lastTradePrice)! > 0 ? (
                                        <TrendingUp className="h-3 w-3 text-green-500" />
                                      ) : (
                                        <TrendingDown className="h-3 w-3 text-red-500" />
                                      )}
                                      <span>
                                        {Math.abs(getPriceChange(contract.price, contract.lastTradePrice)!).toFixed(2)}%
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Market Stats */}
                      <div className="mt-3 pt-3 border-t text-xs text-muted-foreground grid grid-cols-2 gap-2">
                        <div>
                          <span>Volume 24h:</span>
                          <span className="font-medium">
                            {member.volume24h ? formatLiquidity(member.volume24h) : 'N/A'}
                          </span>
                        </div>
                        <div>
                          <span>Open Interest:</span>
                          <span className="font-medium">
                            {member.openInterest ? formatLiquidity(member.openInterest) : 'N/A'}
                          </span>
                        </div>
                        <div>
                          <span>Liquidity Score:</span>
                          <span className="font-medium">
                            {formatLiquidity(member.liquidityScore)}
                          </span>
                        </div>
                        <div>
                          <span>Updated:</span>
                          <span className="font-medium">
                            {new Date(member.updatedAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t p-4">
          <div className="flex justify-between items-center">
            <div className="text-sm text-muted-foreground">
              Last updated: {new Date(cluster.updatedAt).toLocaleString()}
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm">
                Share Cluster
              </Button>
              <Button size="sm">
                Create Alert
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
