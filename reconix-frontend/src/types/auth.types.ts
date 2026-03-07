// ─── User Roles ─────────────────────────────────────────────────────────────
export type UserRole = 'admin' | 'tenant_admin' | 'tenant_user';

// ─── Authenticated User ──────────────────────────────────────────────────────
export interface AuthUser {
  cognitoSub: string;           // Cognito unique user ID (UUID)
  email: string;
  fullName: string;
  role: UserRole;
  tenantId: string | null;      // null for admin users
  isOnboardingComplete: boolean;
}

// ─── Raw Cognito JWT Payload ─────────────────────────────────────────────────
export interface CognitoTokenPayload {
  sub: string;                          // Cognito user ID
  email: string;
  name: string;
  'custom:role': UserRole;
  'custom:tenant_id': string;
  'custom:company_name': string;
  'custom:onboarding_complete': string; // "true" | "false" (string in JWT)
  exp: number;                          // expiry timestamp
  iat: number;                          // issued at timestamp
}
