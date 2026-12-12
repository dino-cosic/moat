import { NextResponse, type NextRequest } from "next/server";

// Optional password gate for the deployed demo. Set APP_PASSWORD (e.g. in Vercel env) to turn it on;
// leave it unset for local dev. The browser shows its own login prompt (HTTP Basic auth, any username)
// and then sends the credentials with every same-origin fetch, so the API routes are covered too.

export function proxy(request: NextRequest) {
  const password = process.env.APP_PASSWORD;
  if (!password) return NextResponse.next();

  const header = request.headers.get("authorization") ?? "";
  if (header.startsWith("Basic ")) {
    const decoded = atob(header.slice(6));
    const supplied = decoded.slice(decoded.indexOf(":") + 1);
    if (supplied === password) return NextResponse.next();
  }
  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="demo", charset="UTF-8"' },
  });
}

export const config = {
  // Everything except Next's static assets.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
