import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  vector,
} from "drizzle-orm/pg-core";

export const outcomeEnum = pgEnum("outcome", ["YES", "NO"]);

export const marketSources = pgTable(
  "market_source",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    apiBase: text("api_base"),
    status: text("status").notNull().default("active"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .default(sql`now()`)
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .default(sql`now()`)
      .notNull(),
  },
  (table) => ({
    nameIdx: uniqueIndex("market_source_name_idx").on(table.name),
  }),
);

export const markets = pgTable(
  "market",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sourceId: uuid("source_id")
      .notNull()
      .references(() => marketSources.id, { onDelete: "cascade" }),
    sourceMarketId: text("source_market_id").notNull(),
    slug: text("slug"),
    title: text("title").notNull(),
    question: text("question"),
    description: text("description"),
    category: text("category"),
    status: text("status").notNull().default("open"),
    endTime: timestamp("end_time", { withTimezone: true }),
    liquidityScore: numeric("liquidity_score", { precision: 20, scale: 6 }),
    volume24h: numeric("volume_24h", { precision: 20, scale: 6 }),
    openInterest: numeric("open_interest", { precision: 20, scale: 6 }),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
    rawPayload: jsonb("raw_payload").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .default(sql`now()`)
      .notNull(),
  },
  (table) => ({
    sourceUnique: uniqueIndex("market_source_market_id_idx").on(
      table.sourceId,
      table.sourceMarketId,
    ),
    statusIdx: index("market_status_idx").on(table.status),
  }),
);

export const contracts = pgTable(
  "contract",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    marketId: uuid("market_id")
      .notNull()
      .references(() => markets.id, { onDelete: "cascade" }),
    outcome: outcomeEnum("outcome").notNull(),
    price: numeric("price", { precision: 8, scale: 4 }).notNull(),
    bestBid: numeric("best_bid", { precision: 8, scale: 4 }),
    bestAsk: numeric("best_ask", { precision: 8, scale: 4 }),
    lastTradePrice: numeric("last_trade_price", { precision: 8, scale: 4 }),
    liquidity: numeric("liquidity", { precision: 20, scale: 6 }),
    openInterest: numeric("open_interest", { precision: 20, scale: 6 }),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
    rawPayload: jsonb("raw_payload").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .default(sql`now()`)
      .notNull(),
  },
  (table) => ({
    uniqOutcome: uniqueIndex("contract_market_outcome_idx").on(
      table.marketId,
      table.outcome,
    ),
  }),
);

export const priceSnapshots = pgTable(
  "price_snapshot",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    contractId: uuid("contract_id")
      .notNull()
      .references(() => contracts.id, { onDelete: "cascade" }),
    midPrice: numeric("mid_price", { precision: 8, scale: 4 }),
    bestBid: numeric("best_bid", { precision: 8, scale: 4 }),
    bestAsk: numeric("best_ask", { precision: 8, scale: 4 }),
    volume24h: numeric("volume_24h", { precision: 20, scale: 6 }),
    collectedAt: timestamp("collected_at", { withTimezone: true })
      .default(sql`now()`)
      .notNull(),
  },
  (table) => ({
    contractIdx: index("price_snapshot_contract_idx").on(table.contractId),
  }),
);

export const vectorEmbeddings = pgTable("vector_embedding", {
  marketId: uuid("market_id")
    .primaryKey()
    .references(() => markets.id),
  embedding: vector("embedding", { dimensions: 1536 }).notNull(),
  modelName: text("model_name").notNull(),
  embeddedAt: timestamp("embedded_at", { withTimezone: true })
    .default(sql`now()`)
    .notNull(),
});

export const clusters = pgTable(
  "cluster",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    representativeTitle: text("representative_title").notNull(),
    aggregatedProbability: numeric("aggregated_probability", {
      precision: 8,
      scale: 4,
    }).notNull(),
    liquidityScore: numeric("liquidity_score", { precision: 20, scale: 6 }),
    disagreementScore: numeric("disagreement_score", { precision: 8, scale: 4 }),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .default(sql`now()`)
      .notNull(),
  },
  (table) => ({
    slugIdx: uniqueIndex("cluster_slug_idx").on(table.slug),
  }),
);

export const clusterMembers = pgTable(
  "cluster_member",
  {
    clusterId: uuid("cluster_id")
      .notNull()
      .references(() => clusters.id, { onDelete: "cascade" }),
    marketId: uuid("market_id")
      .notNull()
      .references(() => markets.id, { onDelete: "cascade" }),
    similarityScore: numeric("similarity_score", { precision: 8, scale: 4 }),
    weight: numeric("weight", { precision: 8, scale: 4 }),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.clusterId, table.marketId], name: "cluster_member_pk" }),
  }),
);

export const userProfiles = pgTable("user_profile", {
  walletAddress: text("wallet_address").primaryKey(),
  displayName: text("display_name"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`now()`)
    .notNull(),
});

export const walletSessions = pgTable("wallet_session", {
  id: uuid("id").primaryKey().defaultRandom(),
  walletAddress: text("wallet_address")
    .notNull()
    .references(() => userProfiles.walletAddress),
  nonce: text("nonce").notNull(),
  nonceExpiresAt: timestamp("nonce_expires_at", { withTimezone: true }).notNull(),
  sessionToken: text("session_token"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`now()`)
    .notNull(),
});

export const savedViews = pgTable("saved_view", {
  id: uuid("id").primaryKey().defaultRandom(),
  walletAddress: text("wallet_address")
    .notNull()
    .references(() => userProfiles.walletAddress),
  title: text("title").notNull(),
  filters: jsonb("filters").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`now()`)
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .default(sql`now()`)
    .notNull(),
});

export const sentimentSnapshots = pgTable("sentiment_snapshot", {
  id: uuid("id").primaryKey().defaultRandom(),
  clusterId: uuid("cluster_id")
    .notNull()
    .references(() => clusters.id),
  newsScore: numeric("news_score", { precision: 8, scale: 4 }),
  twitterScore: numeric("twitter_score", { precision: 8, scale: 4 }),
  collectedAt: timestamp("collected_at", { withTimezone: true })
    .default(sql`now()`)
    .notNull(),
});

export const alertSubscriptions = pgTable("alert_subscription", {
  id: uuid("id").primaryKey().defaultRandom(),
  walletAddress: text("wallet_address")
    .notNull()
    .references(() => userProfiles.walletAddress),
  clusterId: uuid("cluster_id")
    .notNull()
    .references(() => clusters.id),
  thresholdConfig: jsonb("threshold_config").notNull(),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .default(sql`now()`)
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .default(sql`now()`)
    .notNull(),
});
