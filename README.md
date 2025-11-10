# SignalCast

A prediction market aggregation platform that clusters equivalent markets from multiple sources.

## Getting Started

1. Install dependencies:
```bash
pnpm install
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Run database migrations:
```bash
pnpm run db:push
```

4. Start development server:
```bash
pnpm run dev
```

## Project Structure

- `app/` - Next.js App Router pages and API routes
- `components/` - React components
- `lib/` - Utility functions and shared logic
- `db/` - Database schema and configuration
- `__tests__/` - Unit and integration tests
- `e2e/` - End-to-end Playwright tests
- `AI files/` - Planning documents and task tracking

## Key Features

- Wallet-based authentication with session management
- Real-time market data aggregation
- Clustered market views across multiple prediction platforms
- Saved filter presets
- Live WebSocket feed
- Responsive dark-themed UI

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS, shadcn/ui
- **Database**: PostgreSQL with Neon, Drizzle ORM
- **Authentication**: JWT-based wallet auth
- **Real-time**: WebSocket connections
- **Testing**: Jest, React Testing Library, Playwright

## Development Commands

```bash
# Development
pnpm run dev          # Start development server
pnpm run build        # Build for production
pnpm run start        # Start production server

# Database
pnpm run db:push      # Push schema changes
pnpm run db:studio    # Open Drizzle Studio
pnpm run db:generate   # Generate migrations

# Testing
pnpm run test         # Run unit tests
pnpm run test:watch   # Run tests in watch mode
pnpm run test:e2e     # Run E2E tests
pnpm run lint         # Run ESLint
pnpm run type-check   # Run TypeScript checks
```

## Testing

### Unit Tests
```bash
# Run all tests
pnpm run test

# Run tests for specific file
pnpm run test __tests__/auth.test.ts

# Run tests in watch mode
pnpm run test:watch
```

### End-to-End Tests
```bash
# Install Playwright browsers (first time only)
npx playwright install

# Run E2E tests
pnpm run test:e2e

# Run specific test file
npx playwright test e2e/dashboard.spec.ts
```

## API Routes

### Authentication
- `POST /api/auth/nonce` - Generate nonce for wallet signing
- `POST /api/auth/verify` - Verify signature and create session
- `POST /api/auth/refresh` - Refresh WebSocket token

### Data
- `GET /api/clusters` - Fetch market clusters with filtering
- `GET /api/saved-views` - Get user's saved views
- `POST /api/saved-views` - Create new saved view
- `PUT /api/saved-views/[id]` - Update saved view
- `DELETE /api/saved-views/[id]` - Delete saved view

## Database Schema

The application uses the following key tables:

- `market` - Raw market data from sources
- `cluster` - Aggregated market clusters
- `cluster_member` - Relationships between clusters and markets
- `user_profile` - User wallet information
- `wallet_session` - Authentication sessions
- `saved_view` - User filter presets

See `db/schema.ts` for complete schema definition.

## Environment Variables

Required variables (see `.env.example`):

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/signalcast"

# Authentication
JWT_SIGNING_KEY="your-jwt-signing-key"
NEXTAUTH_SECRET="your-nextauth-secret"

# Live Feed
NEXT_PUBLIC_LIVE_FEED_URL="ws://localhost:8000/live"

# Session Settings
WALLET_SESSION_TTL_MINUTES="60"

# Development/Production
NODE_ENV="development"
```

## Component Architecture

### Core Components
- `Dashboard` - Main application shell
- `TopNav` - Navigation and wallet connection
- `ClusterGrid` - Market cluster display
- `ClusterDrawer` - Detailed cluster information
- `SavedViewsModal` - Filter preset management
- `LiveFeedPanel` - Real-time updates

### Hooks
- `useWebSocket` - WebSocket connection management
- Custom hooks for data fetching and state management

### UI Components
- Built with shadcn/ui components
- Consistent dark theme
- Fully responsive design
- Loading states and error handling

## Deployment

### Vercel (Recommended)
1. Connect your repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main

### Manual Deployment
1. Build the application: `pnpm run build`
2. Set environment variables
3. Start production server: `pnpm run start`

## Contributing

1. Check `AI files/TASKLIST.md` for current tasks
2. Follow the existing code patterns
3. Add tests for new features
4. Run linting and type checking before commits

## License

MIT License - see LICENSE file for details.
