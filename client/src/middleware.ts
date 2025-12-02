import { NextRequest, NextResponse } from "next/server";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public routes that don't require authentication
  const publicRoutes = ["/", "/auth/login", "/auth/register", "/shop", "/products", "/categories", "/api"];

  // Check if the current path is a public route
  const isPublicRoute = publicRoutes.some((route) => pathname === route || pathname.startsWith(route + "/"));

  // If it's a public route, allow access
  if (isPublicRoute) {
    return NextResponse.next();
  }

  // Get the JWT token from cookies
  const token = request.cookies.get("auth-token")?.value;

  // If no token and trying to access protected routes, redirect to login
  if (!token && (pathname.startsWith("/admin") || pathname.startsWith("/dashboard"))) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If user has token but is trying to access auth pages, redirect appropriately
  if (token && (pathname === "/auth/login" || pathname === "/auth/register")) {
    // We could decode the token to check user role, but for now redirect to dashboard
    // In a real app, you'd verify the token and check the user role
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // For admin routes, we should verify the token and check admin role
  // This is a simplified version - in production you'd want to verify the JWT
  if (pathname.startsWith("/admin") && !token) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public folder)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
