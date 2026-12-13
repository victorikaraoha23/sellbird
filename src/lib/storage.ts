import { type Business, type Certificate, type User } from "@/types";

export interface Storage {
  getUserByEmail(email: string): Promise<User | null>;
  createUser(user: Omit<User, "id">): Promise<User>;
  getUser(id: string): Promise<User | null>;
  getBusinesses(userId: string): Promise<Business[]>;
  getBusiness(id: string, userId: string): Promise<Business | null>;
  createBusiness(business: Omit<Business, "id">): Promise<Business>;
  updateBusiness(id: string, updates: Partial<Business>): Promise<Business | null>;
  deleteBusiness(id: string, userId: string): Promise<boolean>;
  getCertificates(businessId: string): Promise<Certificate[]>;
  getCertificate(id: string): Promise<Certificate | null>;
  createCertificate(cert: Omit<Certificate, "id">): Promise<Certificate>;
  updateCertificate(id: string, updates: Partial<Certificate>): Promise<Certificate | null>;
  deleteCertificate(id: string): Promise<boolean>;
  getExpiringCertificates(daysAhead: number): Promise<Certificate[]>;
}

// ============================================================================
// In-Memory Storage (Vercel serverless + client fallback)
// ============================================================================

class MemoryStorage implements Storage {
  private users: Map<string, User> = new Map();
  private businesses: Map<string, Business> = new Map();
  private certificates: Map<string, Certificate> = new Map();
  private emailIndex: Map<string, string> = new Map();

  async getUserByEmail(email: string): Promise<User | null> {
    const userId = this.emailIndex.get(email);
    if (!userId) return null;
    return this.users.get(userId) || null;
  }

  async createUser(user: Omit<User, "id">): Promise<User> {
    const id = crypto.randomUUID();
    const newUser: User = { ...user, id };
    this.users.set(id, newUser);
    this.emailIndex.set(user.email, id);
    return newUser;
  }

  async getUser(id: string): Promise<User | null> {
    return this.users.get(id) || null;
  }

  async getBusinesses(userId: string): Promise<Business[]> {
    return Array.from(this.businesses.values()).filter(b => b.userId === userId);
  }

  async getBusiness(id: string, userId: string): Promise<Business | null> {
    const b = this.businesses.get(id);
    if (!b || b.userId !== userId) return null;
    return b;
  }

  async createBusiness(business: Omit<Business, "id">): Promise<Business> {
    const id = crypto.randomUUID();
    const newBusiness: Business = { ...business, id };
    this.businesses.set(id, newBusiness);
    return newBusiness;
  }

  async updateBusiness(id: string, updates: Partial<Business>): Promise<Business | null> {
    const b = this.businesses.get(id);
    if (!b) return null;
    const updated = { ...b, ...updates };
    this.businesses.set(id, updated);
    return updated;
  }

  async deleteBusiness(id: string, userId: string): Promise<boolean> {
    const b = this.businesses.get(id);
    if (!b || b.userId !== userId) return false;
    for (const [certId, cert] of this.certificates.entries()) {
      if (cert.businessId === id) this.certificates.delete(certId);
    }
    this.businesses.delete(id);
    return true;
  }

  async getCertificates(businessId: string): Promise<Certificate[]> {
    return Array.from(this.certificates.values()).filter(c => c.businessId === businessId);
  }

  async getCertificate(id: string): Promise<Certificate | null> {
    return this.certificates.get(id) || null;
  }

  async createCertificate(cert: Omit<Certificate, "id">): Promise<Certificate> {
    const id = crypto.randomUUID();
    const newCert: Certificate = { ...cert, id };
    this.certificates.set(id, newCert);
    return newCert;
  }

  async updateCertificate(id: string, updates: Partial<Certificate>): Promise<Certificate | null> {
    const c = this.certificates.get(id);
    if (!c) return null;
    const updated = { ...c, ...updates };
    this.certificates.set(id, updated);
    return updated;
  }

  async deleteCertificate(id: string): Promise<boolean> {
    return this.certificates.delete(id);
  }

  async getExpiringCertificates(daysAhead: number): Promise<Certificate[]> {
    const now = new Date();
    const cutoff = new Date(now.getTime() + daysAhead * 24 * 60 * 60 * 1000);
    return Array.from(this.certificates.values()).filter(c => {
      const expires = new Date(c.expiresAt);
      return expires >= now && expires <= cutoff;
    });
  }
}

// ============================================================================
// Factory - in-memory by default for Vercel compatibility
// ============================================================================

let storageInstance: Storage | null = null;

export function getStorage(): Storage {
  if (storageInstance) return storageInstance;

  // Always use in-memory storage for Vercel compatibility.
  // SQLite is available for local development via a separate path if needed.
  const mem = new MemoryStorage();
  storageInstance = mem;
  return mem;
}