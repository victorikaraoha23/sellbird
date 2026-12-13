export interface Business {
  id: string;
  userId: string;
  name: string;
  tradeType: string;
  address?: string;
  phone?: string;
  email?: string;
  createdAt: string;
}

export interface Certificate {
  id: string;
  businessId: string;
  name: string;
  certificateType: string;
  certificateNumber?: string;
  issuedAt: string;
  expiresAt: string;
  issuingAuthority?: string;
  renewalCost?: number;
  notes?: string;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: string;
}

export interface Session {
  userId: string;
  email: string;
  expiresAt: string;
}

export interface Session {
  userId: string;
  email: string;
  expiresAt: string;
}