import { NextRequest, NextResponse } from "next/server";

// Basic auth gate so your personal deployment isn't wide open to the internet.
// Set APP_PASSWORD in your environment variables. Username can be anything.
export function middleware(req: NextRequest) {
  const password = process.env.APP_PASSWORD;
  if (!password) return NextResponse.next(); // no password set = no gate (local dev)

  const authHeader = req.headers.get("authorization");
  if (authHeader) {
    const [, encoded] = authHeader.split(" ");
    const decoded = Buffer.from(encoded, "base64").toString();
    const [, suppliedPassword] = decoded.split(":");
    if (suppliedPassword === password) {
      return NextResponse.next();
    }
  }

  return new NextResponse("Auth required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="My AI Chat"' },
  });
}

export const config = {
  matcher: "/((?!_next/static|_next/image|favicon.ico).*)",
};
