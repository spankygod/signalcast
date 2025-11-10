import jwt from "jsonwebtoken";
import crypto from "crypto";
import { ethers } from "ethers";

const JWT_SECRET = process.env.JWT_SIGNING_KEY!;
const NONCE_TTL_MINUTES = parseInt(process.env.WALLET_SESSION_TTL_MINUTES || "5");
const WEBSOCKET_TOKEN_TTL_MINUTES = 60; // 1 hour as per plan

export interface NonceResponse {
  nonce: string;
  nonceId: string;
}

export interface VerifyResponse {
  websocketToken: string;
  expiresAt: Date;
}

export function generateNonce(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function generateNonceId(): string {
  return crypto.randomUUID();
}

export function hashMessage(message: string): string {
  return ethers.hashMessage(message);
}

export function verifySignature(message: string, signature: string, address: string): boolean {
  try {
    const recoveredAddress = ethers.verifyMessage(message, signature);
    return recoveredAddress.toLowerCase() === address.toLowerCase();
  } catch {
    return false;
  }
}

export function generateWebSocketToken(walletAddress: string): { token: string; expiresAt: Date } {
  const expiresAt = new Date(Date.now() + WEBSOCKET_TOKEN_TTL_MINUTES * 60 * 1000);
  
  const token = jwt.sign(
    { 
      walletAddress: walletAddress.toLowerCase(),
      type: 'websocket',
      exp: Math.floor(expiresAt.getTime() / 1000)
    },
    JWT_SECRET
  );

  return { token, expiresAt };
}

export function verifyWebSocketToken(token: string): { walletAddress: string; valid: boolean } {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { walletAddress: string; type: string };
    
    if (decoded.type !== 'websocket') {
      return { walletAddress: '', valid: false };
    }

    return { 
      walletAddress: decoded.walletAddress.toLowerCase(), 
      valid: true 
    };
  } catch {
    return { walletAddress: '', valid: false };
  }
}

export function isValidAddress(address: string): boolean {
  return ethers.isAddress(address);
}

export function getNonceExpiry(): Date {
  return new Date(Date.now() + NONCE_TTL_MINUTES * 60 * 1000);
}

export function isNonceExpired(expiresAt: Date): boolean {
  return new Date() > expiresAt;
}
