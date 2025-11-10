// Mock WebSocket implementation for development when VPS backend is not available
// This simulates WebSocket behavior with mock data

import { generateMockWebSocketMessage } from './mockData'

type WebSocketEventType = "open" | "message" | "close" | "error"
type EventListener = (event?: unknown) => void

export class MockWebSocket {
  private static instance: MockWebSocket | null = null
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectTimeout: NodeJS.Timeout | null = null
  private messageInterval: NodeJS.Timeout | null = null
  private listeners: Record<WebSocketEventType, EventListener[]> = {} as Record<WebSocketEventType, EventListener[]>

  // WebSocket interface properties
  public onopen: ((event: Event) => void) | null = null
  public onmessage: ((event: MessageEvent) => void) | null = null
  public onclose: ((event: CloseEvent) => void) | null = null
  public onerror: ((event: Event) => void) | null = null
  
  // WebSocket interface properties (mock implementations)
  public readonly CONNECTING = 0
  public readonly OPEN = 1
  public readonly CLOSING = 2
  public readonly CLOSED = 3
  
  public binaryType: BinaryType = 'blob'
  public bufferedAmount: number = 0
  public extensions: string = ''
  public protocol: string = ''
  public _readyState: number = this.CONNECTING
  public url: string = ''

  public get readyState(): number {
    return this._readyState
  }

  public set readyState(value: number) {
    this._readyState = value
  }

  static getInstance() {
    if (!MockWebSocket.instance) {
      MockWebSocket.instance = new MockWebSocket()
    }
    return MockWebSocket.instance
  }

  private constructor() {
    // Start sending mock messages periodically
    this.startMockMessageStream()
  }

  private startMockMessageStream() {
    // Send initial connection message
    setTimeout(() => {
      this.emit('open')
      this.emit('message', {
        type: 'status',
        data: {
          message: 'Connected to mock WebSocket',
          level: 'info'
        }
      })
    }, 100)

    // Send mock messages every 3-8 seconds to simulate real-time updates
    const sendMockMessage = () => {
      const message = generateMockWebSocketMessage()
      this.emit('message', message)
      
      // Schedule next message
      const nextDelay = Math.random() * 5000 + 3000 // 3-8 seconds
      this.messageInterval = setTimeout(sendMockMessage, nextDelay)
    }

    // Start the message stream
    this.messageInterval = setTimeout(sendMockMessage, 2000)
  }

  public connect(url: string) {
    console.log('MockWebSocket: Connecting to', url)
    
    // Simulate connection delay
    setTimeout(() => {
      this.reconnectAttempts = 0
      this.startMockMessageStream()
    }, Math.random() * 1000 + 500) // 0.5-1.5 second delay
  }

  public close(code?: number, reason?: string) {
    console.log('MockWebSocket: Closing connection', code, reason)
    
    if (this.messageInterval) {
      clearTimeout(this.messageInterval)
      this.messageInterval = null
    }
    
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout)
      this.reconnectTimeout = null
    }

    this.emit('close', { code, reason })
  }

  public send(data: string | Blob | ArrayBufferLike | ArrayBufferView) {
    // Handle different data types
    if (typeof data === 'string') {
      console.log('MockWebSocket: Sending string data', data)
      setTimeout(() => {
        this.emit('message', {
          type: 'status',
          data: {
            message: 'Message received',
            level: 'info'
          }
        })
      }, 100)
    } else {
      console.log('MockWebSocket: Sending binary data', data)
    }
  }

  public addEventListener(event: WebSocketEventType, listener: EventListener) {
    if (!this.listeners[event]) {
      this.listeners[event] = []
    }
    this.listeners[event].push(listener)
  }

  public removeEventListener(event: WebSocketEventType, listener: EventListener) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(l => l !== listener)
    }
  }

  private emit(event: WebSocketEventType, data?: unknown) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(listener => {
        try {
          listener(data)
        } catch (error) {
          console.error('MockWebSocket: Error in event listener', error)
        }
      })
    }
  }

  public reconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      this.emit('error', new Error('Maximum reconnection attempts reached'))
      return
    }

    this.reconnectAttempts++
    console.log(`MockWebSocket: Reconnection attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`)

    this.reconnectTimeout = setTimeout(() => {
      this.emit('open')
      this.startMockMessageStream()
    }, Math.random() * 2000 + 1000) // 1-3 second delay
  }

  // Additional WebSocket interface methods
  public dispatchEvent(event: Event): boolean {
    console.log('MockWebSocket: Dispatching event', event)
    return true
  }

  // Cleanup method
  public destroy() {
    this.close()
    this.listeners = {
      open: [],
      message: [],
      close: [],
      error: []
    }
    MockWebSocket.instance = null
  }
}

// Factory function to create WebSocket or MockWebSocket based on environment
export function createWebSocket(url: string): WebSocket | MockWebSocket {
  const USE_MOCK_WEBSOCKET = process.env.NODE_ENV === 'development' && !process.env.LIVE_FEED_URL
  
  if (USE_MOCK_WEBSOCKET) {
    console.log('Using mock WebSocket for development')
    return MockWebSocket.getInstance()
  } else {
    // Return real WebSocket
    return new WebSocket(url)
  }
}
