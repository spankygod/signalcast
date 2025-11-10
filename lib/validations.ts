import { z } from "zod";

export const nonceRequestSchema = z.object({
  walletAddress: z.string().min(1, "Wallet address is required"),
});

export const verifyRequestSchema = z.object({
  walletAddress: z.string().min(1, "Wallet address is required"),
  nonce: z.string().min(1, "Nonce is required"),
  signature: z.string().min(1, "Signature is required"),
  nonceId: z.string().uuid("Invalid nonce ID"),
});

export const refreshRequestSchema = z.object({
  sessionToken: z.string().min(1, "Session token is required"),
});

export const clustersQuerySchema = z.object({
  sources: z.array(z.string()).optional(),
  expiryRange: z.object({
    from: z.string().datetime().optional(),
    to: z.string().datetime().optional(),
  }).optional(),
  liquidityThreshold: z.number().min(0).optional(),
  tags: z.array(z.string()).optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(20),
});

export const savedViewCreateSchema = z.object({
  title: z.string().min(1, "Title is required").max(100, "Title must be 100 characters or less"),
  filters: z.object({
    sources: z.array(z.string()).optional(),
    expiryRange: z.object({
      from: z.string().datetime().optional(),
      to: z.string().datetime().optional(),
    }).optional(),
    liquidityThreshold: z.number().min(0).optional(),
    tags: z.array(z.string()).optional(),
  }),
});

export const savedViewUpdateSchema = z.object({
  title: z.string().min(1, "Title is required").max(100, "Title must be 100 characters or less").optional(),
  filters: z.object({
    sources: z.array(z.string()).optional(),
    expiryRange: z.object({
      from: z.string().datetime().optional(),
      to: z.string().datetime().optional(),
    }).optional(),
    liquidityThreshold: z.number().min(0).optional(),
    tags: z.array(z.string()).optional(),
  }).optional(),
});

export type NonceRequest = z.infer<typeof nonceRequestSchema>;
export type VerifyRequest = z.infer<typeof verifyRequestSchema>;
export type RefreshRequest = z.infer<typeof refreshRequestSchema>;
export type ClustersQuery = z.infer<typeof clustersQuerySchema>;
export type SavedViewCreate = z.infer<typeof savedViewCreateSchema>;
export type SavedViewUpdate = z.infer<typeof savedViewUpdateSchema>;
