import {
  signIn,
  signUp,
  signOut,
  confirmSignUp,
  resetPassword,
  confirmResetPassword,
  getCurrentUser,
  fetchAuthSession,
} from 'aws-amplify/auth';
import { jwtDecode } from 'jwt-decode';
import type { AuthUser, CognitoTokenPayload } from '../types/auth.types';

// ── Install jwt-decode if not already ──
// npm install jwt-decode

export interface LoginParams {
  email: string;
  password: string;
}

export interface SignupParams {
  email: string;
  password: string;
  fullName: string;
  companyName: string;
}

export interface LoginResult {
  user: AuthUser;
  accessToken: string;
}

/**
 * Login via Cognito.
 * Returns decoded AuthUser + access token.
 */
export const loginUser = async (
  params: LoginParams
): Promise<LoginResult> => {
  await signIn({
    username: params.email,
    password: params.password,
  });

  const session = await fetchAuthSession();
  const accessToken = session.tokens?.accessToken?.toString();

  if (!accessToken) throw new Error('No access token returned');

  const decoded = jwtDecode<CognitoTokenPayload>(accessToken);

  const user: AuthUser = {
    cognitoSub: decoded.sub,
    email: decoded.email,
    fullName: decoded['custom:role'] ?? '',
    role: decoded['custom:role'] ?? 'tenant_user',
    tenantId: decoded['custom:tenant_id'] ?? null,
    isOnboardingComplete:
      decoded['custom:onboarding_complete'] === 'true',
  };

  return { user, accessToken };
};

/**
 * Register new tenant account.
 */
export const signupUser = async (params: SignupParams): Promise<void> => {
  await signUp({
    username: params.email,
    password: params.password,
    options: {
      userAttributes: {
        email: params.email,
        name: params.fullName,
        'custom:company_name': params.companyName,
        'custom:role': 'tenant_admin',
        'custom:onboarding_complete': 'false',
      },
    },
  });
};

/**
 * Confirm signup with verification code sent to email.
 */
export const confirmSignupUser = async (
  email: string,
  code: string
): Promise<void> => {
  await confirmSignUp({ username: email, confirmationCode: code });
};

/**
 * Send password reset code to email.
 */
export const forgotPassword = async (email: string): Promise<void> => {
  await resetPassword({ username: email });
};

/**
 * Confirm new password with reset code.
 */
export const confirmForgotPassword = async (
  email: string,
  code: string,
  newPassword: string
): Promise<void> => {
  await confirmResetPassword({
    username: email,
    confirmationCode: code,
    newPassword,
  });
};

/**
 * Sign out current user globally.
 */
export const logoutUser = async (): Promise<void> => {
  await signOut({ global: true });
};

/**
 * Get current active session (for app init / refresh).
 * Returns null if no session exists.
 */
export const getCurrentSession = async (): Promise<LoginResult | null> => {
  try {
    await getCurrentUser();
    const session = await fetchAuthSession();
    const accessToken = session.tokens?.accessToken?.toString();

    if (!accessToken) return null;

    const decoded = jwtDecode<CognitoTokenPayload>(accessToken);

    const user: AuthUser = {
      cognitoSub: decoded.sub,
      email: decoded.email,
      fullName: decoded.name ?? '',
      role: decoded['custom:role'] ?? 'tenant_user',
      tenantId: decoded['custom:tenant_id'] ?? null,
      isOnboardingComplete:
        decoded['custom:onboarding_complete'] === 'true',
    };

    return { user, accessToken };
  } catch {
    return null;
  }
};
