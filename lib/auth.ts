// lib/auth.ts
import { NextAuthOptions } from "next-auth";
import Google from "next-auth/providers/google";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise from "@/lib/mongodb";
import { getUserProfile, createUserProfile } from "@/lib/userProfile";

export const authOptions: NextAuthOptions = {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true, // Allow linking accounts with same email
    }),
  ],
  
  adapter: MongoDBAdapter(clientPromise),
  
  // Use JWT strategy for middleware compatibility
  session: {
    strategy: "jwt",
  },
  
  callbacks: {
    async jwt({ token, user, account, trigger }) {
      // Add user ID to token on sign in
      if (user) {
        token.id = user.id;
        token.email = user.email;
        
        // Fetch user profile to get role (with error handling)
        try {
          const profile = await getUserProfile(user.id);
          if (profile) {
            token.role = profile.role;
          }
        } catch (error) {
          console.error('Error fetching user profile in jwt callback:', error);
        }
      }
      
      // Update role if session is updated
      if (trigger === 'update' && token.id) {
        try {
          const profile = await getUserProfile(token.id as string);
          if (profile) {
            token.role = profile.role;
          }
        } catch (error) {
          console.error('Error updating role in jwt callback:', error);
        }
      }
      
      return token;
    },
    
    async session({ session, token }) {
      // Add user ID and role from token to session
      if (session.user && token) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        (session.user as any).role = token.role;
      }
      return session;
    },
    
    async signIn({ user, account, profile }) {
      // Don't create profile here - let it be created on role selection
      // This prevents issues with ObjectId conversion during sign-in
      return true;
    },
    
    redirect({ url, baseUrl }) {
      // Allow callback URLs
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      else if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },
  },
  
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
};
