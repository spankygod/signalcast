## SignalCast Database Schema (Drizzle + Neon)

> Canonical reference for both the Next.js app and the FastAPI worker. Use this when defining Drizzle models and writing migrations.

---

### 1. Reference Tables
#### `market_source`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid (pk) | Generated |
| `name` | text | `polymarket`, `kalshi`, etc. |
| `api_base` | text | Optional |
| `status` | text | `active`, `paused`, etc. |

---

### 2. Markets & Outcomes
#### `market`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid (pk) |
| `source_id` | uuid fk → `market_source.id` |
| `source_market_id` | text | Unique per source |
| `slug` | text | Link back to source |
| `title` / `question` / `description` | text | used for embeddings |
| `category` | text | optional |
| `status` | text | `open`, `closed`, etc. |
| `end_time` | timestamptz |
| `liquidity_score` | numeric | normalized metric |
| `volume_24h` | numeric |
| `open_interest` | numeric |
| `updated_at` | timestamptz | from source |
| `raw_payload` | jsonb |
| `created_at` | timestamptz default now |

#### `contract`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid (pk) |
| `market_id` | uuid fk → `market.id` |
| `outcome` | text | `YES` / `NO` |
| `price` | numeric | probability 0–1 |
| `best_bid` | numeric |
| `best_ask` | numeric |
| `last_trade_price` | numeric |
| `liquidity` | numeric |
| `open_interest` | numeric |
| `updated_at` | timestamptz |
| `raw_payload` | jsonb |

#### `price_snapshot`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid (pk) |
| `contract_id` | uuid fk → `contract.id` |
| `mid_price` | numeric |
| `best_bid` / `best_ask` | numeric |
| `volume_24h` | numeric |
| `collected_at` | timestamptz |

---

### 3. Embeddings & Clusters
#### `vector_embedding`
| Column | Type | Notes |
| --- | --- | --- |
| `market_id` | uuid pk/fk |
| `embedding` | vector(1536) |
| `model_name` | text |
| `embedded_at` | timestamptz |

#### `cluster`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid (pk) |
| `slug` | text unique (`topic-xxxx`) |
| `representative_title` | text |
| `aggregated_probability` | numeric |
| `liquidity_score` | numeric |
| `disagreement_score` | numeric |
| `updated_at` | timestamptz |

#### `cluster_member`
| Column | Type | Notes |
| --- | --- | --- |
| `cluster_id` | uuid fk |
| `market_id` | uuid fk |
| `similarity_score` | numeric |
| `weight` | numeric |
| PK | (`cluster_id`, `market_id`) |

---

### 4. Users & Preferences
#### `user_profile`
| Column | Type | Notes |
| --- | --- | --- |
| `wallet_address` | text pk |
| `display_name` | text nullable |
| `created_at` | timestamptz default now |

#### `wallet_session`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid pk |
| `wallet_address` | fk → `user_profile` |
| `nonce` | text |
| `nonce_expires_at` | timestamptz |
| `session_token` | text nullable |
| `created_at` | timestamptz default now |

#### `saved_view`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid pk |
| `wallet_address` | fk → `user_profile` |
| `title` | text |
| `filters` | jsonb | serialized filter state |
| `created_at` / `updated_at` | timestamptz |

---

### 5. Future Tables (placeholders)
- `sentiment_snapshot (cluster_id, news_score, twitter_score, collected_at)`
- `alert_subscription (wallet_address, cluster_id, threshold_config jsonb)`
- `orderbook_level` if deeper liquidity analysis needed.

---

Use this document when writing Drizzle schemas/migrations so both frontend and worker remain aligned.***
