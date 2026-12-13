import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

// Optional password gate for the deployed demo. Set APP_PASSWORD (e.g. in Vercel env) to turn it on;
// leave it unset for local dev. The browser shows its own login prompt (HTTP Basic auth, any username)
// and then sends the credentials with every same-origin fetch, so the API routes are covered too.

export function proxy(request: NextRequest) {
  const password = process.env.APP_PASSWORD;
  if (!password) return NextResponse.next();

  const header = request.headers.get("authorization") ?? "";
  if (header.startsWith("Basic ")) {
    try {
      // Browsers send UTF-8 bytes: decode as UTF-8 (atob alone would give Latin-1).
      const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
      const colon = decoded.indexOf(":");
      if (colon >= 0) {
        const supplied = decoded.slice(colon + 1);
        // Hash both sides: equal length for timingSafeEqual, no timing leak on the password.
        const h = (v: string) => createHash("sha256").update(v).digest();
        if (timingSafeEqual(h(supplied), h(password)))
          return NextResponse.next();
      }
    } catch {
      // malformed base64: treat as not authenticated
    }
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
