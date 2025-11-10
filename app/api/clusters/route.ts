import { NextRequest, NextResponse } from "next/server";
import { eq, and, gte, lte, inArray, desc, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { 
  clusters,
  clusterMembers,
  markets,
  contracts,
  marketSources
} from "@/db/schema";
import { clustersQuerySchema } from "@/lib/validations";
import { getMockClusters } from "@/lib/mockData";

// Use mock data when VPS backend is not available
const USE_MOCK_DATA = process.env.NODE_ENV === 'development' && !process.env.DATABASE_URL;

interface ClusterMemberData {
  id: string;
  title: string;
  question: string;
  slug: string;
  source: string;
  sourceMarketId: string;
  category: string;
  status: string;
  endTime: string | null;
  liquidityScore: number | null;
  volume24h: number | null;
  openInterest: number | null;
  updatedAt: string;
  contracts: {
    outcome: "YES" | "NO" | null;
    price: number;
    bestBid: number | null;
    bestAsk: number | null;
    lastTradePrice: number | null;
    liquidity: number | null;
    openInterest: number | null;
  }[];
  similarityScore: number | null;
  weight: number | null;
}

interface ClusterData {
  id: string;
  slug: string;
  representativeTitle: string;
  aggregatedProbability: number;
  liquidityScore: number | null;
  disagreementScore: number | null;
  updatedAt: string;
  memberCount: number;
  sources: string[];
  members: ClusterMemberData[];
}

export async function GET(request: NextRequest) {
  try {
    // Parse query parameters
    const { searchParams } = new URL(request.url);
    
    const validation = clustersQuerySchema.safeParse({
      sources: searchParams.get("sources")?.split(",").filter(Boolean),
      expiryRange: searchParams.get("expiryRange") ? {
        from: searchParams.get("expiryRange")?.split(",")[0],
        to: searchParams.get("expiryRange")?.split(",")[1],
      } : undefined,
      liquidityThreshold: searchParams.get("liquidityThreshold") ? 
        parseFloat(searchParams.get("liquidityThreshold")!) : undefined,
      tags: searchParams.get("tags")?.split(",").filter(Boolean),
      page: parseInt(searchParams.get("page") || "1"),
      limit: parseInt(searchParams.get("limit") || "20"),
    });

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid query parameters", details: validation.error.issues },
        { status: 400 }
      );
    }

    const { sources, expiryRange, liquidityThreshold, tags, page, limit } = validation.data;
    const offset = (page - 1) * limit;

    // Use mock data if VPS backend is not available
    if (USE_MOCK_DATA) {
      console.log("Using mock data for clusters API");
      return NextResponse.json(getMockClusters({
        sources,
        category: tags?.[0], // Use first tag as category for demo
        liquidityThreshold,
        limit,
        offset
      }));
    }

    // Build base query
    const whereConditions: Array<ReturnType<typeof inArray | typeof gte | typeof lte | typeof sql>> = [];

    // Source filter
    if (sources && sources.length > 0) {
      whereConditions.push(inArray(marketSources.name, sources));
    }

    // Expiry range filter
    if (expiryRange?.from) {
      whereConditions.push(gte(markets.endTime, new Date(expiryRange.from)));
    }
    if (expiryRange?.to) {
      whereConditions.push(lte(markets.endTime, new Date(expiryRange.to)));
    }

    // Liquidity threshold filter
    if (liquidityThreshold !== undefined) {
      whereConditions.push(sql`${clusters.liquidityScore} >= ${liquidityThreshold}`);
    }

    const whereClause = whereConditions.length > 0 ? and(...whereConditions) : undefined;

    // Get clusters with pagination
    const clustersQuery = db
      .select({
        id: clusters.id,
        slug: clusters.slug,
        representativeTitle: clusters.representativeTitle,
        aggregatedProbability: clusters.aggregatedProbability,
        liquidityScore: clusters.liquidityScore,
        disagreementScore: clusters.disagreementScore,
        updatedAt: clusters.updatedAt,
        memberCount: sql<number>`count(${clusterMembers.marketId})`.as('memberCount'),
      })
      .from(clusters)
      .leftJoin(clusterMembers, eq(clusters.id, clusterMembers.clusterId))
      .where(whereClause)
      .groupBy(clusters.id)
      .orderBy(desc(clusters.updatedAt))
      .limit(limit)
      .offset(offset);

    const clustersResult = await clustersQuery;

    // Get total count for pagination
    const countQuery = db
      .select({ count: sql<number>`count(*)` })
      .from(clusters)
      .where(whereClause);

    const [{ count: totalCount }] = await countQuery;

    // For each cluster, get detailed member data
    const enrichedClusters: ClusterData[] = [];

    for (const cluster of clustersResult) {
      // Get cluster members with market and contract data
      const membersQuery = db
        .select({
          marketId: markets.id,
          title: markets.title,
          question: markets.question,
          slug: markets.slug,
          source: marketSources.name,
          sourceMarketId: markets.sourceMarketId,
          category: markets.category,
          status: markets.status,
          endTime: markets.endTime,
          liquidityScore: markets.liquidityScore,
          volume24h: markets.volume24h,
          openInterest: markets.openInterest,
          updatedAt: markets.updatedAt,
          contractId: contracts.id,
          outcome: contracts.outcome,
          price: contracts.price,
          bestBid: contracts.bestBid,
          bestAsk: contracts.bestAsk,
          lastTradePrice: contracts.lastTradePrice,
          contractLiquidity: contracts.liquidity,
          contractOpenInterest: contracts.openInterest,
          similarityScore: clusterMembers.similarityScore,
          weight: clusterMembers.weight,
        })
        .from(clusterMembers)
        .innerJoin(markets, eq(clusterMembers.marketId, markets.id))
        .innerJoin(marketSources, eq(markets.sourceId, marketSources.id))
        .leftJoin(contracts, eq(markets.id, contracts.marketId))
        .where(eq(clusterMembers.clusterId, cluster.id));

      const membersRaw = await membersQuery;

      // Group contracts by market and format response
      const membersMap = new Map<string, ClusterMemberData>();

      for (const row of membersRaw) {
        const marketId = row.marketId;
        
        if (!membersMap.has(marketId)) {
          membersMap.set(marketId, {
            id: marketId,
            title: row.title,
            question: row.question || "",
            slug: row.slug || "",
            source: row.source,
            sourceMarketId: row.sourceMarketId,
            category: row.category || "",
            status: row.status,
            endTime: row.endTime?.toISOString() || null,
            liquidityScore: row.liquidityScore ? parseFloat(row.liquidityScore.toString()) : null,
            volume24h: row.volume24h ? parseFloat(row.volume24h.toString()) : null,
            openInterest: row.openInterest ? parseFloat(row.openInterest.toString()) : null,
            updatedAt: row.updatedAt?.toISOString() || "",
            contracts: [],
            similarityScore: row.similarityScore ? parseFloat(row.similarityScore.toString()) : null,
            weight: row.weight ? parseFloat(row.weight.toString()) : null,
          });
        }

        // Add contract data if exists
        if (row.contractId && row.price) {
          const member = membersMap.get(marketId)!;
          member.contracts.push({
            outcome: row.outcome,
            price: parseFloat(row.price.toString()),
            bestBid: row.bestBid ? parseFloat(row.bestBid.toString()) : null,
            bestAsk: row.bestAsk ? parseFloat(row.bestAsk.toString()) : null,
            lastTradePrice: row.lastTradePrice ? parseFloat(row.lastTradePrice.toString()) : null,
            liquidity: row.contractLiquidity ? parseFloat(row.contractLiquidity.toString()) : null,
            openInterest: row.contractOpenInterest ? parseFloat(row.contractOpenInterest.toString()) : null,
          });
        }
      }

      // Get unique sources for this cluster
      const sources = Array.from(new Map(
        Array.from(membersMap.values()).map(m => [m.source, m.source])
      ).values());

      enrichedClusters.push({
        id: cluster.id,
        slug: cluster.slug,
        representativeTitle: cluster.representativeTitle,
        aggregatedProbability: parseFloat(cluster.aggregatedProbability.toString()),
        liquidityScore: cluster.liquidityScore ? parseFloat(cluster.liquidityScore.toString()) : null,
        disagreementScore: cluster.disagreementScore ? parseFloat(cluster.disagreementScore.toString()) : null,
        updatedAt: cluster.updatedAt?.toISOString() || "",
        memberCount: cluster.memberCount || 0,
        sources,
        members: Array.from(membersMap.values()),
      });
    }

    // Return paginated response
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;

    return NextResponse.json({
      data: enrichedClusters,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        limit,
        hasNextPage,
        hasPreviousPage,
      },
    });
  } catch (error) {
    console.error("Error in /api/clusters:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
