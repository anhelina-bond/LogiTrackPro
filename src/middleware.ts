// src/middleware.ts
import NextAuth from "next-auth"
import { authConfig } from "./auth.config"

export default NextAuth(authConfig).auth

export const config = {
  // This matcher is extremely important. 
  // It tells Next.js: "Run middleware on everything EXCEPT api, static files, and images"
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}