import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware for route handling
 *
 * Note: Since we use localStorage for JWT tokens (client-side only),
 * we cannot check authentication in middleware (server-side).
 *
 * Auth protection is handled by:
 * - ProtectedRoute component (client-side redirect)
 * - Backend API guards (server-side enforcement)
 *
 * For production with httpOnly cookies, this middleware could
 * validate the JWT and redirect unauthenticated users.
 */
export function middleware(_request: NextRequest) {
  // Allow all requests to pass through
  // Client-side ProtectedRoute handles auth redirection
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Only match specific routes if needed in future
    '/((?!_next/static|_next/image|favicon.ico|public|api).*)',
  ],
};
