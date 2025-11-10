// Mock data for development when VPS backend is not available
// This provides realistic sample data for testing frontend

import { clusters, markets, contracts } from '@/db/schema'

// Type definitions for mock data
type MockCluster = typeof clusters.$inferSelect
type MockMarket = typeof markets.$inferSelect
type MockContract = typeof contracts.$inferSelect

// Mock markets from different sources
export const mockMarkets: MockMarket[] = [
  {
    id: 'market-1',
    sourceId: 'source-poly',
    sourceMarketId: 'poly-1',
    slug: 'will-trump-win-2024',
    title: 'Will Donald Trump win the 2024 US Presidential Election?',
    question: 'Will Donald Trump win the 2024 US Presidential Election?',
    description: 'This market predicts whether Donald Trump will win the 2024 US Presidential Election',
    category: 'politics',
    status: 'open',
    endTime: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    liquidityScore: "150000",
    volume24h: "2500000",
    openInterest: "5000000",
    createdAt: new Date(),
    updatedAt: new Date(),
    rawPayload: { source: 'polymarket' }
  },
  {
    id: 'market-2',
    sourceId: 'source-kalshi',
    sourceMarketId: 'kalshi-1',
    slug: 'trump-2024-election',
    title: 'Will Donald Trump win the 2024 Presidential Election?',
    question: 'Will Donald Trump win the 2024 Presidential Election?',
    description: 'Kalshi prediction market for 2024 Presidential Election winner',
    category: 'politics',
    status: 'open',
    endTime: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    liquidityScore: "120000",
    volume24h: "1800000",
    openInterest: "3500000",
    createdAt: new Date(),
    updatedAt: new Date(),
    rawPayload: { source: 'kalshi' }
  },
  {
    id: 'market-3',
    sourceId: 'source-poly',
    sourceMarketId: 'poly-2',
    slug: 'bitcoin-100k-eoy',
    title: 'Will Bitcoin reach $100,000 by end of 2024?',
    question: 'Will Bitcoin reach $100,000 by end of 2024?',
    description: 'Bitcoin price prediction market for end of year 2024',
    category: 'cryptocurrency',
    status: 'open',
    endTime: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days
    liquidityScore: "80000",
    volume24h: "1200000",
    openInterest: "2000000",
    createdAt: new Date(),
    updatedAt: new Date(),
    rawPayload: { source: 'polymarket' }
  },
  {
    id: 'market-4',
    sourceId: 'source-kalshi',
    sourceMarketId: 'kalshi-2',
    slug: 'btc-100k-2024',
    title: 'Will BTC exceed $100,000 in 2024?',
    question: 'Will BTC exceed $100,000 in 2024?',
    description: 'Kalshi Bitcoin price prediction for 2024',
    category: 'cryptocurrency',
    status: 'open',
    endTime: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
    liquidityScore: "75000",
    volume24h: "900000",
    openInterest: "1800000",
    createdAt: new Date(),
    updatedAt: new Date(),
    rawPayload: { source: 'kalshi' }
  },
  {
    id: 'market-5',
    sourceId: 'source-poly',
    sourceMarketId: 'poly-3',
    slug: 'fed-rate-cut-september',
    title: 'Will Fed cut rates in September 2024 meeting?',
    question: 'Will the Federal Reserve cut interest rates in the September 2024 meeting?',
    description: 'Federal Reserve interest rate decision prediction',
    category: 'economics',
    status: 'open',
    endTime: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days
    liquidityScore: "200000",
    volume24h: "3000000",
    openInterest: "6000000",
    createdAt: new Date(),
    updatedAt: new Date(),
    rawPayload: { source: 'polymarket' }
  }
]

// Mock contracts for each market
export const mockContracts: MockContract[] = [
  // Trump election contracts
  {
    id: 'contract-1-yes',
    marketId: 'market-1',
    outcome: 'YES',
    price: "0.58",
    bestBid: "0.57",
    bestAsk: "0.59",
    lastTradePrice: "0.58",
    liquidity: "750000",
    openInterest: "2500000",
    createdAt: new Date(),
    updatedAt: new Date(),
    rawPayload: {}
  },
  {
    id: 'contract-1-no',
    marketId: 'market-1',
    outcome: 'NO',
    price: "0.42",
    bestBid: "0.41",
    bestAsk: "0.43",
    lastTradePrice: "0.42",
    liquidity: "750000",
    openInterest: "2500000",
    createdAt: new Date(),
    updatedAt: new Date(),
    rawPayload: {}
  },
  {
    id: 'contract-2-yes',
    marketId: 'market-2',
    outcome: 'YES',
    price: "0.55",
    bestBid: "0.54",
    bestAsk: "0.56",
    lastTradePrice: "0.55",
    liquidity: "600000",
    openInterest: "1750000",
    createdAt: new Date(),
    updatedAt: new Date(),
    rawPayload: {}
  },
  {
    id: 'contract-2-no',
    marketId: 'market-2',
    outcome: 'NO',
    price: "0.45",
    bestBid: "0.44",
    bestAsk: "0.46",
    lastTradePrice: "0.45",
    liquidity: "600000",
    openInterest: "1750000",
    createdAt: new Date(),
    updatedAt: new Date(),
    rawPayload: {}
  },
  // Bitcoin contracts
  {
    id: 'contract-3-yes',
    marketId: 'market-3',
    outcome: 'YES',
    price: "0.35",
    bestBid: "0.34",
    bestAsk: "0.36",
    lastTradePrice: "0.35",
    liquidity: "400000",
    openInterest: "1000000",
    createdAt: new Date(),
    updatedAt: new Date(),
    rawPayload: {}
  },
  {
    id: 'contract-3-no',
    marketId: 'market-3',
    outcome: 'NO',
    price: "0.65",
    bestBid: "0.64",
    bestAsk: "0.66",
    lastTradePrice: "0.65",
    liquidity: "400000",
    openInterest: "1000000",
    createdAt: new Date(),
    updatedAt: new Date(),
    rawPayload: {}
  },
  {
    id: 'contract-4-yes',
    marketId: 'market-4',
    outcome: 'YES',
    price: "0.32",
    bestBid: "0.31",
    bestAsk: "0.33",
    lastTradePrice: "0.32",
    liquidity: "375000",
    openInterest: "900000",
    createdAt: new Date(),
    updatedAt: new Date(),
    rawPayload: {}
  },
  {
    id: 'contract-4-no',
    marketId: 'market-4',
    outcome: 'NO',
    price: "0.68",
    bestBid: "0.67",
    bestAsk: "0.69",
    lastTradePrice: "0.68",
    liquidity: "375000",
    openInterest: "900000",
    createdAt: new Date(),
    updatedAt: new Date(),
    rawPayload: {}
  },
  // Fed rate contracts
  {
    id: 'contract-5-yes',
    marketId: 'market-5',
    outcome: 'YES',
    price: "0.72",
    bestBid: "0.71",
    bestAsk: "0.73",
    lastTradePrice: "0.72",
    liquidity: "1000000",
    openInterest: "3000000",
    createdAt: new Date(),
    updatedAt: new Date(),
    rawPayload: {}
  },
  {
    id: 'contract-5-no',
    marketId: 'market-5',
    outcome: 'NO',
    price: "0.28",
    bestBid: "0.27",
    bestAsk: "0.29",
    lastTradePrice: "0.28",
    liquidity: "1000000",
    openInterest: "3000000",
    createdAt: new Date(),
    updatedAt: new Date(),
    rawPayload: {}
  }
]

// Mock clusters with aggregated data
export const mockClusters: MockCluster[] = [
  {
    id: 'cluster-trump-2024',
    slug: 'trump-2024-election-cluster',
    representativeTitle: 'Trump 2024 Election Winner',
    aggregatedProbability: "0.565", // Weighted average of YES prices
    liquidityScore: "270000", // Sum of liquidity scores
    disagreementScore: "0.03", // Standard deviation of prices
    updatedAt: new Date()
  },
  {
    id: 'cluster-bitcoin-100k',
    slug: 'bitcoin-100k-2024-cluster',
    representativeTitle: 'Bitcoin $100K by End of 2024',
    aggregatedProbability: "0.335", // Weighted average
    liquidityScore: "155000", // Sum of liquidity scores
    disagreementScore: "0.18", // Higher disagreement
    updatedAt: new Date()
  },
  {
    id: 'cluster-fed-rates',
    slug: 'fed-rate-cut-september-2024',
    representativeTitle: 'Fed Rate Cut September 2024',
    aggregatedProbability: "0.72",
    liquidityScore: "200000",
    disagreementScore: "0.0",
    updatedAt: new Date()
  }
]

// Mock cluster members (relationship between clusters and markets)
export const mockClusterMembers = [
  // Trump cluster members
  {
    clusterId: 'cluster-trump-2024',
    marketId: 'market-1',
    similarityScore: 0.92,
    weight: 1.0,
    createdAt: new Date()
  },
  {
    clusterId: 'cluster-trump-2024',
    marketId: 'market-2',
    similarityScore: 0.88,
    weight: 0.9,
    createdAt: new Date()
  },
  // Bitcoin cluster members
  {
    clusterId: 'cluster-bitcoin-100k',
    marketId: 'market-3',
    similarityScore: 0.95,
    weight: 1.0,
    createdAt: new Date()
  },
  {
    clusterId: 'cluster-bitcoin-100k',
    marketId: 'market-4',
    similarityScore: 0.91,
    weight: 0.85,
    createdAt: new Date()
  },
  // Fed rates cluster member
  {
    clusterId: 'cluster-fed-rates',
    marketId: 'market-5',
    similarityScore: 1.0,
    weight: 1.0,
    createdAt: new Date()
  }
]

// Helper function to get clusters with member details
export function getMockClusters(params?: {
  sources?: string[]
  category?: string
  liquidityThreshold?: number
  limit?: number
  offset?: number
}) {
  let clusters = [...mockClusters]
  
  // Filter by sources
  const sourceFilter = params?.sources
  if (sourceFilter?.length) {
    clusters = clusters.filter(cluster => {
      const members = mockClusterMembers.filter(m => m.clusterId === cluster.id)
      const memberMarketIds = members.map(m => m.marketId)
      const memberMarkets = mockMarkets.filter(m => memberMarketIds.includes(m.id))
      const memberSourceIds = memberMarkets.map(m => m.sourceId)
      return sourceFilter.some(source => memberSourceIds.includes(source))
    })
  }
  
  // Filter by category
  if (params?.category) {
    clusters = clusters.filter(cluster => {
      const members = mockClusterMembers.filter(m => m.clusterId === cluster.id)
      const memberMarketIds = members.map(m => m.marketId)
      const memberMarkets = mockMarkets.filter(m => memberMarketIds.includes(m.id))
      return memberMarkets.some(m => m.category === params.category)
    })
  }
  
  // Filter by liquidity threshold
  const liquidityThreshold = params?.liquidityThreshold
  if (liquidityThreshold !== undefined) {
    clusters = clusters.filter(cluster => 
      cluster.liquidityScore !== null && 
      parseFloat(cluster.liquidityScore) >= liquidityThreshold
    )
  }
  
  // Apply pagination
  const limit = params?.limit || 20
  const offset = params?.offset || 0
  const paginatedClusters = clusters.slice(offset, offset + limit)
  
  return {
    data: paginatedClusters.map(cluster => ({
      ...cluster,
      sources: getClusterSources(cluster.id),
      members: getClusterMembers(cluster.id)
    })),
    pagination: {
      currentPage: Math.floor(offset / limit) + 1,
      totalPages: Math.ceil(clusters.length / limit),
      totalCount: clusters.length,
      limit,
      hasNextPage: offset + limit < clusters.length,
      hasPreviousPage: offset > 0
    }
  }
}

// Helper function to get sources for a cluster
function getClusterSources(clusterId: string): string[] {
  const members = mockClusterMembers.filter(m => m.clusterId === clusterId)
  const memberMarketIds = members.map(m => m.marketId)
  const memberMarkets = mockMarkets.filter(m => memberMarketIds.includes(m.id))
  const sourceIds = [...new Set(memberMarkets.map(m => m.sourceId))]
  
  return sourceIds.map(sourceId => sourceId.replace('source-', '').toLowerCase())
}

// Helper function to get member details for a cluster
function getClusterMembers(clusterId: string) {
  const members = mockClusterMembers.filter(m => m.clusterId === clusterId)
  
  return members.map(member => {
    const market = mockMarkets.find(m => m.id === member.marketId)
    if (!market) {
      throw new Error(`Market not found for member: ${member.marketId}`)
    }
    const contracts = mockContracts.filter(c => c.marketId === member.marketId)
    
    return {
      ...market,
      contracts,
      similarityScore: member.similarityScore,
      weight: member.weight
    }
  })
}

// Mock WebSocket messages for live feed
export function generateMockWebSocketMessage() {
  const messages = [
    {
      type: 'market_update' as const,
      data: {
        clusterId: 'cluster-trump-2024',
        title: 'Trump 2024 Election Winner',
        sources: ['polymarket', 'kalshi'],
        yes: 0.59,
        no: 0.41,
        lastUpdated: new Date().toISOString()
      }
    },
    {
      type: 'market_update' as const,
      data: {
        clusterId: 'cluster-bitcoin-100k',
        title: 'Bitcoin $100K by End of 2024',
        sources: ['polymarket'],
        yes: 0.38,
        no: 0.62,
        lastUpdated: new Date().toISOString()
      }
    },
    {
      type: 'status' as const,
      data: {
        message: 'Market data updated successfully',
        level: 'info'
      }
    },
    {
      type: 'heartbeat' as const,
      data: {
        timestamp: new Date().toISOString()
      }
    }
  ]
  
  return messages[Math.floor(Math.random() * messages.length)]
}
