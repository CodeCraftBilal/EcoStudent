import NextAuth, { DefaultSession } from "next-auth";
import { DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
  interface User {
    id: string;
    role: string;

    accessToken: string;
    refreshToken: string;
  }

  interface Session {
    accessToken?: string;
    error?: string;

    user: {
      id: string;
      role: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    accessToken?: string;
    refreshToken?: string;

    accessTokenExpires?: number;

    error?: string;

    user?: {
      id: string;
      name?: string | null;
      email?: string | null;
      role: string;
    };
  }
}