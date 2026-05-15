// lib/authUtils.ts
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ObjectId } from "mongodb";

/**
 * Authenticated user data returned from requireAuth()
 */
export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
}

/**
 * Custom error for authentication failures
 */
export class AuthenticationError extends Error {
  constructor(message: string, public statusCode: number = 401) {
    super(message);
    this.name = 'AuthenticationError';
  }
}

/**
 * Validates and returns authenticated user from server session
 * Throws AuthenticationError if session is invalid or missing
 * 
 * @throws {AuthenticationError} If user is not authenticated or session is invalid
 * @returns {Promise<AuthenticatedUser>} Authenticated user data
 * 
 * @example
 * ```typescript
 * export async function POST(request: NextRequest) {
 *   const user = await requireAuth();
 *   // user.id, user.email, user.name are now available
 * }
 * ```
 */
export async function requireAuth(): Promise<AuthenticatedUser> {
  const session = await getServerSession(authOptions);

  // Check if session exists
  if (!session || !session.user) {
    throw new AuthenticationError('Authentication required. Please sign in.');
  }

  // Validate required fields
  if (!session.user.id) {
    console.error('Session missing user ID:', { session });
    throw new AuthenticationError('Invalid session data: missing user ID', 500);
  }

  if (!session.user.email) {
    console.error('Session missing user email:', { userId: session.user.id });
    throw new AuthenticationError('Invalid session data: missing user email', 500);
  }

  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name || null,
    image: session.user.image || null,
  };
}

/**
 * Validates that a userId is a valid MongoDB ObjectId string
 * 
 * @param userId - The user ID to validate
 * @throws {Error} If userId is null, undefined, or not a valid ObjectId
 * @returns {string} The validated userId
 * 
 * @example
 * ```typescript
 * const validUserId = validateUserId(body.userId);
 * ```
 */
export function validateUserId(userId: string | null | undefined): string {
  if (!userId) {
    throw new Error('User ID is required');
  }

  // Check if it's a valid MongoDB ObjectId format (24 hex characters)
  if (!ObjectId.isValid(userId)) {
    throw new Error(`Invalid user ID format: ${userId}`);
  }

  return userId;
}

/**
 * Validates that user identification fields are not "Unknown" or empty
 * Used to prevent legacy "Unknown" values from being stored
 * 
 * @param email - User email to validate
 * @param name - User name to validate
 * @throws {Error} If email or name contains "Unknown" or invalid values
 */
export function validateUserIdentification(
  email: string | null | undefined,
  name: string | null | undefined
): void {
  if (!email || email.toLowerCase().includes('unknown') || email === 'anonymous@example.com') {
    throw new Error('Invalid user email: cannot be "Unknown" or anonymous');
  }

  if (!name || name.toLowerCase().includes('unknown')) {
    throw new Error('Invalid user name: cannot be "Unknown"');
  }
}

/**
 * Log levels for authentication events
 */
export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info',
  DEBUG = 'debug',
}

/**
 * Structured log entry for authentication events
 */
interface AuthLogEntry {
  timestamp: string;
  level: LogLevel;
  userId?: string;
  email?: string;
  action: string;
  context?: Record<string, any>;
  error?: string;
}

/**
 * Logs an authentication event with structured format
 * 
 * @param level - Log level (error, warn, info, debug)
 * @param action - Action being performed (e.g., 'sign-in', 'submit-interview')
 * @param userId - User ID if available
 * @param context - Additional context data
 * @param error - Error message if applicable
 */
export function logAuthEvent(
  level: LogLevel,
  action: string,
  userId?: string,
  context?: Record<string, any>,
  error?: string
): void {
  const logEntry: AuthLogEntry = {
    timestamp: new Date().toISOString(),
    level,
    action,
    userId,
    context,
    error,
  };

  // In production, this would go to a logging service
  // For now, use console with appropriate level
  const logMessage = `[${logEntry.level.toUpperCase()}] ${logEntry.action}`;
  const logData = {
    ...logEntry,
    ...(context || {}),
  };

  switch (level) {
    case LogLevel.ERROR:
      console.error(logMessage, logData);
      break;
    case LogLevel.WARN:
      console.warn(logMessage, logData);
      break;
    case LogLevel.INFO:
      console.info(logMessage, logData);
      break;
    case LogLevel.DEBUG:
      console.debug(logMessage, logData);
      break;
  }
}

/**
 * Logs a successful authentication event
 */
export function logAuthSuccess(userId: string, action: string, context?: Record<string, any>): void {
  logAuthEvent(LogLevel.INFO, action, userId, context);
}

/**
 * Logs an authentication failure
 */
export function logAuthFailure(action: string, error: string, context?: Record<string, any>): void {
  logAuthEvent(LogLevel.ERROR, action, undefined, context, error);
}

/**
 * Logs a user transaction (interview submission, profile update, etc.)
 */
export function logUserTransaction(
  userId: string,
  action: string,
  context?: Record<string, any>
): void {
  logAuthEvent(LogLevel.INFO, action, userId, context);
}
