import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const protectedRoutes = ["/dashboard", "/cart", "/checkout", "/products"];
  const isProtected = protectedRoutes.some((route) => request.nextUrl.pathname === route || request.nextUrl.pathname.startsWith(`${route}/`));
  if (isProtected && !request.cookies.has("greenbasket_token")) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/cart/:path*", "/checkout/:path*", "/products/:path*"],
};
