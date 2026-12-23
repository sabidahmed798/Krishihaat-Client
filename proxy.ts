import { NextResponse, type NextRequest } from "next/server"

const sessionCookieNames = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
] as const

export function proxy(request: NextRequest) {
  const hasSession = sessionCookieNames.some((name) =>
    request.cookies.has(name)
  )

  if (!hasSession) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: "/dashboard/:path*",
}
