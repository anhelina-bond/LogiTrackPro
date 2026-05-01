// src/auth.ts
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { db } from "@/lib/db"
import bcrypt from "bcryptjs"
import { authConfig } from "./auth.config"

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      async authorize(credentials) {
        console.log("Login Attempt:", credentials?.email);
      
        const user = await db.user.findUnique({
          where: { email: credentials.email as string },
        });
      
        if (!user) {
          console.log("Error: User not found in database");
          return null;
        }
      
        console.log("User found:", user.email);
      
        const isPasswordCorrect = await bcrypt.compare(
          credentials.password as string,
          user.passwordHash
        );
      
        if (!isPasswordCorrect) {
          console.log("Error: Password incorrect");
          return null;
        }
      
        console.log("Login Success!");
        return {
          id: user.id.toString(),
          email: user.email,
          name: `${user.firstName} ${user.lastName}`,
          role: user.userType,
        };
      }
    }),
  ],
  // This is vital for fixing the JSON error
  session: { strategy: "jwt" }, 
})