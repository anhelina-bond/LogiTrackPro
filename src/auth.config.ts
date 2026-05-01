// src/auth.config.ts
import type { NextAuthConfig } from "next-auth"

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    // MOVE JWT CALLBACK HERE
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
      }
      return token;
    },
    // MOVE SESSION CALLBACK HERE
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
      }
      return session;
    },
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const role = (auth?.user as any)?.role;

      // Log to verify - this should now show the role!
      console.log("Middleware Auth Check - Role:", role);
    
      if (isLoggedIn) {
        const isStaff = role === "Admin" || role === "Dispatcher" || role === "Operator";
        const isDriver = role === "Driver";

        // Protect Staff Routes
        const isStaffRoute = nextUrl.pathname.startsWith("/dispatch") || 
                             nextUrl.pathname.startsWith("/fleet") || 
                             nextUrl.pathname.startsWith("/staff");

        if (isStaffRoute && !isStaff) {
            return Response.redirect(new URL("/dashboard", nextUrl));
        }

        // Protect Driver Routes (Optional: if you want only drivers to see /driver-tasks)
        if (nextUrl.pathname.startsWith("/driver-tasks") && !isDriver && role !== "Admin") {
            return Response.redirect(new URL("/dashboard", nextUrl));
        }
      }

      return isLoggedIn;
    },
  },
  providers: [], 
} satisfies NextAuthConfig