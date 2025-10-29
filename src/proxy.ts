import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const userId = request.cookies.get("user_id")?.value;
  const isLoginPage = request.nextUrl.pathname === "/";

  // redirect to dashboard if logged in and trying to access login
  if (userId && isLoginPage) return NextResponse.redirect(new URL("/dashboard", request.url));

  return NextResponse.next();
}

export const config = { matcher: ["/", "/dashboard/:path"] };
