import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const sessionToken = request.cookies.get("session_token")?.value;
  const pathname = request.nextUrl.pathname;
  const isLoginPage = pathname === "/";
  const isDashboard = pathname.startsWith("/dashboard");

  if (sessionToken && isLoginPage) return NextResponse.redirect(new URL("/dashboard", request.url));

  if (!sessionToken && isDashboard) return NextResponse.redirect(new URL("/", request.url));

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard", "/dashboard/:path*"],
};
