"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useWebSocket } from "@/lib/useWebSocket"
import { 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  AlertCircle, 
  Clock,
  TrendingUp,
  Activity,
  X
} from "lucide-react"

interface LiveFeedItem {
  id: string
  type: "market_update" | "price_change" | "new_market" | "status"
  clusterId: string
  clusterTitle: string
  message: string
  timestamp: string
  details?: {
    oldPrice?: number
    newPrice?: number
    changePercent?: number
    source?: string
    liquidity?: number
  }
}

interface MarketUpdateMessageData {
  clusterId: string
  title?: string | null
  aggregatedProbability?: number
  sources?: string[]
}

interface StatusMessageData {
  tokenExpiry?: string
  message?: string
}

function isMarketUpdateData(data: unknown): data is MarketUpdateMessageData {
  if (!data || typeof data !== "object") {
    return false
  }
  return typeof (data as { clusterId?: unknown }).clusterId === "string"
}

function isStatusData(data: unknown): data is StatusMessageData {
  if (!data || typeof data !== "object") {
    return false
  }
  const statusData = data as { tokenExpiry?: unknown; message?: unknown }
  return typeof statusData.tokenExpiry === "string" || typeof statusData.message === "string"
}

interface LiveFeedPanelProps {
  wsUrl: string
  token: string | null
  onTokenRefresh: () => Promise<string | null>
  isMinimized?: boolean
  onMinimizeToggle?: () => void
}

export function LiveFeedPanel({
  wsUrl,
  token,
  onTokenRefresh,
  isMinimized = false,
  onMinimizeToggle,
}: LiveFeedPanelProps) {
  const [feedItems, setFeedItems] = React.useState<LiveFeedItem[]>([])
  const [isExpanded, setIsExpanded] = React.useState(false)
  const [tokenExpiry, setTokenExpiry] = React.useState<Date | null>(null)
  const feedEndRef = React.useRef<HTMLDivElement>(null)

  const ws = useWebSocket({
    url: wsUrl,
    token,
    reconnectAttempts: 5,
    reconnectDelay: 2000,
    heartbeatInterval: 30000,
  })

  // Process WebSocket messages
  React.useEffect(() => {
    if (ws.lastMessage) {
      const message = ws.lastMessage

      switch (message.type) {
        case "market_update":
          if (!isMarketUpdateData(message.data)) {
            console.warn("Received malformed market update", message.data)
            break
          }
          const updateData = message.data
          const feedItem: LiveFeedItem = {
            id: `update-${updateData.clusterId}-${Date.now()}`,
            type: "market_update",
            clusterId: updateData.clusterId,
            clusterTitle: updateData.title || "Unknown Market",
            message: "Market data updated",
            timestamp: message.timestamp || new Date().toISOString(),
            details: {
              newPrice: updateData.aggregatedProbability,
              source: updateData.sources?.[0],
            },
          }
          setFeedItems(prev => [feedItem, ...prev].slice(0, 50)) // Keep last 50 items
          break

        case "status":
          if (isStatusData(message.data)) {
            if (message.data.tokenExpiry) {
              setTokenExpiry(new Date(message.data.tokenExpiry))
            }
          }
          break

        case "error":
          const errorItem: LiveFeedItem = {
            id: `error-${Date.now()}`,
            type: "status",
            clusterId: "system",
            clusterTitle: "System",
            message: isStatusData(message.data) ? message.data.message || "Connection error" : "Connection error",
            timestamp: new Date().toISOString(),
          }
          setFeedItems(prev => [errorItem, ...prev].slice(0, 50))
          break
      }
    }
  }, [ws.lastMessage])

  // Auto-scroll to bottom when new items arrive
  React.useEffect(() => {
    if (feedEndRef.current) {
      feedEndRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }, [feedItems])

  // Handle token refresh
  const handleTokenRefresh = React.useCallback(async () => {
    try {
      const newToken = await onTokenRefresh()
      if (newToken) {
        // WebSocket hook will automatically reconnect with new token
        console.log("Token refreshed successfully")
      }
    } catch (error) {
      console.error("Failed to refresh token:", error)
    }
  }, [onTokenRefresh])

  // Format timestamp
  const formatTime = React.useCallback((timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)

    if (diffMins < 1) return "Just now"
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`
    return `${Math.floor(diffMins / 1440)}d ago`
  }, [])

  // Get icon for feed item type
  const getItemIcon = React.useCallback((type: LiveFeedItem["type"]) => {
    switch (type) {
      case "market_update":
        return <TrendingUp className="h-4 w-4 text-green-500" />
      case "price_change":
        return <Activity className="h-4 w-4 text-blue-500" />
      case "new_market":
        return <TrendingUp className="h-4 w-4 text-purple-500" />
      case "status":
        return <AlertCircle className="h-4 w-4 text-orange-500" />
      default:
        return <Activity className="h-4 w-4 text-gray-500" />
    }
  }, [])

  // Calculate token expiry status
  const getTokenExpiryStatus = React.useCallback(() => {
    if (!tokenExpiry) return { status: "unknown", text: "No expiry info" }
    
    const now = new Date()
    const diffMs = tokenExpiry.getTime() - now.getTime()
    const diffMins = Math.floor(diffMs / 60000)

    if (diffMs < 0) return { status: "expired", text: "Expired" }
    if (diffMs < 5 * 60) return { status: "warning", text: `${diffMins}m` }
    return { status: "good", text: `${diffMins}m` }
  }, [tokenExpiry])

  const tokenStatus = getTokenExpiryStatus()

  // Don't render if completely minimized
  if (isMinimized && !isExpanded) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={() => setIsExpanded(true)}
          size="sm"
          className="rounded-full shadow-lg"
        >
          <Wifi className="h-4 w-4" />
        </Button>
      </div>
    )
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-96 max-h-96">
      <Card className="shadow-lg border">
        {/* Header */}
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CardTitle className="text-sm">Live Feed</CardTitle>
              <Badge variant={ws.isConnected ? "success" : "destructive"} className="text-xs">
                {ws.isConnected ? "Connected" : "Disconnected"}
              </Badge>
            </div>
            <div className="flex items-center space-x-1">
              {/* Token expiry indicator */}
              {token && (
                <div className={`flex items-center space-x-1 px-2 py-1 rounded text-xs ${
                  tokenStatus.status === "expired" 
                    ? "bg-red-100 text-red-800" 
                    : tokenStatus.status === "warning"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-green-100 text-green-800"
                }`}>
                  <Clock className="h-3 w-3" />
                  <span>{tokenStatus.text}</span>
                </div>
              )}
              
              {/* Minimize button */}
              {onMinimizeToggle && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onMinimizeToggle()}
                  className="h-6 w-6 p-0"
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        {/* Connection Status */}
        {!ws.isConnected && (
          <div className="px-4 pb-2">
            <div className="flex items-center justify-between p-2 bg-red-50 border border-red-200 rounded">
              <div className="flex items-center space-x-2">
                <WifiOff className="h-4 w-4 text-red-500" />
                <span className="text-sm text-red-700">
                  {ws.error || "Connection lost"}
                </span>
              </div>
              <div className="flex space-x-1">
                {token && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleTokenRefresh}
                    className="text-xs"
                  >
                    Refresh Token
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={ws.manualReconnect}
                  className="text-xs"
                >
                  <RefreshCw className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Feed Items */}
        <CardContent className="p-0">
          <div className="max-h-64 overflow-y-auto">
            {feedItems.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">
                <Wifi className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Waiting for live updates...</p>
              </div>
            ) : (
              <div className="space-y-1 p-2">
                {feedItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start space-x-2 p-2 rounded hover:bg-muted/50 transition-colors"
                  >
                    <div className="mt-0.5">{getItemIcon(item.type)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium truncate">
                          {item.clusterTitle}
                        </p>
                        <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                          {formatTime(item.timestamp)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {item.message}
                        {item.details?.source && (
                          <span> • {item.details.source}</span>
                        )}
                      </p>
                      {item.details?.newPrice !== undefined && (
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-xs font-mono">
                            {(item.details.newPrice * 100).toFixed(1)}%
                          </span>
                          {item.details?.changePercent && (
                            <Badge 
                              variant={item.details.changePercent > 0 ? "success" : "destructive"}
                              className="text-xs"
                            >
                              {item.details.changePercent > 0 ? "+" : ""}
                              {item.details.changePercent.toFixed(1)}%
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={feedEndRef} />
              </div>
            )}
          </div>
        </CardContent>

        {/* Footer */}
        {ws.isConnected && (
          <div className="px-4 py-2 border-t bg-muted/50">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {feedItems.length} recent updates
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setFeedItems([])}
                className="text-xs"
              >
                Clear
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
