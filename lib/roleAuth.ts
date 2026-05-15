import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getUserRole, UserRole } from '@/lib/userProfile';

export interface RoleAuthOptions {
  requiredRole?: UserRole;
  allowedRoles?: UserRole[];
}

export type NextApiHandler = (
  request: NextRequest,
  context?: any
) => Promise<NextResponse> | NextResponse;

/**
 * Higher-order function to protect API routes with role-based access control
 * @param handler - The API route handler
 * @param options - Role authorization options
 * @returns Protected API handler
 */
export function withRoleAuth(
  handler: NextApiHandler,
  options: RoleAuthOptions = {}
): NextApiHandler {
  return async (request: NextRequest, context?: any) => {
    try {
      // Get authenticated session
      const session = await getServerSession(authOptions);

      // Check if user is authenticated
      if (!session?.user?.id) {
        return NextResponse.json(
          { error: 'Unauthorized - Please sign in' },
          { status: 401 }
        );
      }

      // Get user role from database
      const userRole = await getUserRole(session.user.id);

      // Check if user has a role assigned
      if (!userRole) {
        return NextResponse.json(
          { error: 'Role not assigned - Please complete account setup' },
          { status: 403 }
        );
      }

      // Check if specific role is required
      if (options.requiredRole && userRole !== options.requiredRole) {
        return NextResponse.json(
          { 
            error: `Forbidden - This action requires ${options.requiredRole} role`,
            userRole,
            requiredRole: options.requiredRole
          },
          { status: 403 }
        );
      }

      // Check if user role is in allowed roles list
      if (options.allowedRoles && !options.allowedRoles.includes(userRole)) {
        return NextResponse.json(
          { 
            error: 'Forbidden - You do not have permission to access this resource',
            userRole,
            allowedRoles: options.allowedRoles
          },
          { status: 403 }
        );
      }

      // User is authorized, call the handler
      return handler(request, context);
    } catch (error) {
      console.error('Role auth middleware error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  };
}

/**
 * Verify user has required role
 * @param userId - User ID to check
 * @param requiredRole - Required role
 * @returns True if user has required role
 */
export async function verifyUserRole(
  userId: string,
  requiredRole: UserRole
): Promise<boolean> {
  try {
    const userRole = await getUserRole(userId);
    return userRole === requiredRole;
  } catch (error) {
    console.error('Error verifying user role:', error);
    return false;
  }
}

/**
 * Check if user has any of the allowed roles
 * @param userId - User ID to check
 * @param allowedRoles - Array of allowed roles
 * @returns True if user has one of the allowed roles
 */
export async function hasAnyRole(
  userId: string,
  allowedRoles: UserRole[]
): Promise<boolean> {
  try {
    const userRole = await getUserRole(userId);
    return userRole ? allowedRoles.includes(userRole) : false;
  } catch (error) {
    console.error('Error checking user roles:', error);
    return false;
  }
}
