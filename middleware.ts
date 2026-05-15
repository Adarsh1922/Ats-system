// middleware.ts
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Check if the path is protected
  const protectedPaths = ['/profile', '/interview', '/leaderboard', '/services', '/jobs', '/dashboard']
  const isProtectedPath = protectedPaths.some(path => pathname.startsWith(path))

  if (!isProtectedPath) {
    return NextResponse.next()
  }

  // Get the token/session
  const token = await getToken({ 
    req: request,
    secret: process.env.NEXTAUTH_SECRET 
  })

  // If no token, redirect to sign in
  if (!token) {
    const signInUrl = new URL('/auth/signin', request.url)
    signInUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(signInUrl)
  }

  // Check if user has a role (skip for role-selection page)
  if (!pathname.startsWith('/auth/role-selection')) {
    if (!token.role) {
      // User is authenticated but hasn't selected a role
      const roleSelectionUrl = new URL('/auth/role-selection', request.url)
      return NextResponse.redirect(roleSelectionUrl)
    }
  }

  // User is authenticated and has a role, allow access
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - / (home page)
     * - /api (API routes)
     * - /auth/signin, /auth/error (authentication pages)
     * - /_next (Next.js internals)
     * - /images (static images)
     * - /favicon.ico, /robots.txt, etc. (static files)
     */
    "/profile/:path*",
    "/interview/:path*",
    "/leaderboard/:path*",
    "/services/:path*",
    "/jobs/:path*",
    "/dashboard/:path*",
    "/auth/role-selection",
  ]
}