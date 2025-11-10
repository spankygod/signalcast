"use client"

import * as React from "react"
import { createWebSocket, MockWebSocket } from "./mockWebSocket"

interface WebSocketMessage {
  type: "market_update" | "status" | "heartbeat" | "error" | "pong" | "ping"
  data?: unknown
  timestamp?: string
}

interface WebSocketState {
  isConnected: boolean
  isConnecting: boolean
  error: string | null
  lastMessage: WebSocketMessage | null
  reconnectAttempts: number
}

interface UseWebSocketOptions {
  url: string
  token: string | null
  reconnectAttempts?: number
  reconnectDelay?: number
  heartbeatInterval?: number
}

export function useWebSocket(options: UseWebSocketOptions) {
  const {
    url,
    token,
    reconnectAttempts: maxReconnectAttempts = 3,
    reconnectDelay = 2000,
    heartbeatInterval = 30000,
  } = options

  const [state, setState] = React.useState<WebSocketState>({
    isConnected: false,
    isConnecting: false,
    error: null,
    lastMessage: null,
    reconnectAttempts: 0,
  })

  const wsRef = React.useRef<WebSocket | MockWebSocket>(null)
  const reconnectTimeoutRef = React.useRef<NodeJS.Timeout | null>(null)
  const heartbeatTimeoutRef = React.useRef<NodeJS.Timeout | null>(null)
  const messageBufferRef = React.useRef<WebSocketMessage[]>([])
  const connectRef = React.useRef<(() => void) | null>(null)

  // Clear all timeouts
  const clearTimeouts = React.useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
      reconnectTimeoutRef.current = null
    }
    if (heartbeatTimeoutRef.current) {
      clearTimeout(heartbeatTimeoutRef.current)
      heartbeatTimeoutRef.current = null
    }
  }, [])

  // Create WebSocket connection
  const connect = React.useCallback(() => {
    if (!token || state.reconnectAttempts >= maxReconnectAttempts) {
      setState(prev => ({
        ...prev,
        error: token ? 'Max reconnection attempts reached' : 'No authentication token',
        isConnecting: false,
      }))
      return
    }

    clearTimeouts()
    setState(prev => ({
      ...prev,
      isConnecting: true,
      error: null,
    }))

    try {
      const wsUrl = `${url}${token ? `?token=${encodeURIComponent(token)}` : ''}`
      const ws = createWebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = () => {
        console.log('WebSocket connected')
        clearTimeouts()
        setState(prev => ({
          ...prev,
          isConnected: true,
          isConnecting: false,
          error: null,
          reconnectAttempts: 0,
        }))

        // Send buffered messages
        if (messageBufferRef.current.length > 0) {
          messageBufferRef.current.forEach(message => {
            if (ws) {
              ws.send(JSON.stringify(message))
            }
          })
          messageBufferRef.current = []
        }

        // Start heartbeat
        heartbeatTimeoutRef.current = setTimeout(() => {
          if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === ws.OPEN)) {
            ws.send(JSON.stringify({ type: 'ping' }))
          }
        }, heartbeatInterval)
      }

      ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data)
          setState(prev => ({
            ...prev,
            lastMessage: message,
            error: message.type === 'error' ? (message.data as { message?: string })?.message || 'Unknown error' : null,
          }))

          // Handle heartbeat response
          if (message.type === 'heartbeat' || message.type === 'pong') {
            heartbeatTimeoutRef.current = setTimeout(() => {
              const currentWs = wsRef.current
              if (currentWs && (currentWs.readyState === WebSocket.OPEN || currentWs.readyState === currentWs.OPEN)) {
                currentWs.send(JSON.stringify({ type: 'ping' }))
              }
            }, heartbeatInterval)
          }
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error)
          setState(prev => ({
            ...prev,
            error: 'Failed to parse server message',
          }))
        }
      }

      ws.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason)
        clearTimeouts()
        setState(prev => ({
          ...prev,
          isConnected: false,
          isConnecting: false,
          error: event.code !== 1000 ? `Connection closed: ${event.reason}` : null,
        }))

        // Attempt reconnection if not a normal closure
        if (event.code !== 1000 && token) {
          setState(prev => ({
            ...prev,
            reconnectAttempts: prev.reconnectAttempts + 1,
          }))
          reconnectTimeoutRef.current = setTimeout(() => {
            connectRef.current?.()
          }, reconnectDelay)
        }
      }

      ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        clearTimeouts()
        setState(prev => ({
          ...prev,
          isConnected: false,
          isConnecting: false,
          error: 'WebSocket connection error',
        }))
      }
    } catch (error) {
      console.error('Failed to create WebSocket:', error)
      setState(prev => ({
        ...prev,
        isConnecting: false,
        error: 'Failed to create WebSocket connection',
      }))
    }
  }, [url, token, state.reconnectAttempts, maxReconnectAttempts, reconnectDelay, heartbeatInterval, clearTimeouts])

  React.useEffect(() => {
    connectRef.current = connect
  }, [connect])

  // Disconnect WebSocket
  const disconnect = React.useCallback(() => {
    clearTimeouts()
    if (wsRef.current) {
      wsRef.current.close(1000, 'Client disconnect')
      wsRef.current = null
    }
    setState({
      isConnected: false,
      isConnecting: false,
      error: null,
      lastMessage: null,
      reconnectAttempts: 0,
    })
  }, [clearTimeouts])

  // Send message
  const sendMessage = React.useCallback((message: Omit<WebSocketMessage, 'timestamp'>) => {
    const messageWithTimestamp: WebSocketMessage = {
      ...message,
      timestamp: new Date().toISOString(),
    }

    const ws = wsRef.current
    const isOpen = ws && (ws.readyState === WebSocket.OPEN || ws.readyState === ws.OPEN)
    if (isOpen && ws) {
      ws.send(JSON.stringify(messageWithTimestamp))
    } else {
      // Buffer message for when connection is established
      messageBufferRef.current.push(messageWithTimestamp)
      if (!state.isConnecting) {
        connect()
      }
    }
  }, [connect, state.isConnecting])

  // Manual reconnect
  const manualReconnect = React.useCallback(() => {
    setState(prev => ({
      ...prev,
      reconnectAttempts: 0,
      error: null,
    }))
    disconnect()
    setTimeout(() => {
      connectRef.current?.()
    }, 100)
  }, [disconnect])

  // Initial connection
  React.useEffect(() => {
    if (token) {
      connect()
    }

    return () => {
      disconnect()
    }
  }, [token, connect, disconnect])

  return {
    ...state,
    connect,
    disconnect,
    sendMessage,
    manualReconnect,
  }
}
