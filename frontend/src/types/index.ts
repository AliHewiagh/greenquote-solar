// User types
export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
}

// Auth types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  fullName: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

// Quote types
export interface FinancingOffer {
  termYears: number;
  apr: number;
  principalUsed: number;
  monthlyPayment: number;
}

export type RiskBand = 'A' | 'B' | 'C';

export interface Quote {
  id: string;
  userId: string;
  address: string;
  monthlyConsumptionKwh: number;
  systemSizeKw: number;
  downPayment: number;
  systemPrice: number;
  principalAmount: number;
  riskBand: RiskBand;
  offers: FinancingOffer[];
  createdAt: string;
  deletedAt: string | null;
}

export interface CreateQuoteData {
  address: string;
  monthlyConsumptionKwh: number;
  systemSizeKw: number;
  downPayment?: number;
}

// Admin quote with user info
export interface AdminQuote extends Quote {
  user: {
    fullName: string;
    email: string;
  };
}

// API error response
export interface ApiError {
  statusCode: number;
  message: string | string[];
  error?: string;
}
