// types/next-auth.d.ts
import NextAuth from "next-auth"

declare module "next-auth" {
  /**
   * Extended session interface with MongoDB user ID and role
   * All authenticated sessions must include these user fields
   */
  interface Session {
    user: {
      /** MongoDB user ID (_id) as string - always present for authenticated users */
      id: string;
      /** User's email from OAuth provider - always present for authenticated users */
      email: string;
      /** User's display name from OAuth provider - may be null */
      name?: string | null;
      /** User's profile image URL from OAuth provider - may be null */
      image?: string | null;
      /** User's role - candidate or recruiter */
      role?: 'candidate' | 'recruiter';
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    email?: string;
    role?: 'candidate' | 'recruiter';
  }
}