import NextAuth from "next-auth";
import CredentalProvider from "next-auth/providers/credentials";
import config from "@/config";
import { cookies } from "next/headers";
import { JWT } from "next-auth/jwt";

async function refreshAccessToken(token: any) {
  try {
    const refreshToken = token.refreshToken;

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/refresh`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          refresh_token: refreshToken,
        }),
      },
    );

    const refreshedTokens = await res.json();

    if (!res.ok) {
      throw refreshedTokens;
    }

    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      accessTokenExpires: Date.now() + 15 * 60 * 1000,
      refreshToken: refreshedTokens.refresh_token ?? token.refreshToken,
    };
  } catch (error) {
    console.error("Refresh token error", error);

    return {
      ...token,
      error: "RefreshAccessTokenError",
    };
  }
}

const handler = NextAuth({
  providers: [
    CredentalProvider({
      name: "credentials",

      credentials: {
        email: {},
        password: {},
      },

      async authorize(credentials) {
        const res = await fetch(`${config.backendUrl}/auth/signin`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: credentials?.email,
            password: credentials?.password,
          }),
        });

        const data = await res.json();

        if (!res.ok || !data.tokens) {
          throw new Error("Invalid Credentials");
        }
        const cookieStore = await cookies();

        cookieStore.set("refresh_token", data.tokens.refresh_token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 30 * 24 * 60 * 60,
        });

        return {
          id: data.user.id.toString(),
          name: data.user.name,
          email: data.user.email,
          role: data.user.role,
          accessToken: data.tokens.access_token,
          refreshToken: data.tokens.refresh_token,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },

  callbacks: {
    async jwt({ token, user }): Promise<JWT> {
      if (user) {
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;

        token.accessTokenExpires = Date.now() + 15 * 60 * 1000;

        token.user = {
          id: user.id,
          name: user.name as string,
          email: user.email as string,
          role: user.role,
        };
      }

      return token;
    },

    async session({ session, token }) {
      session.user = token.user as any;

      session.accessToken = token.accessToken as string;

      return session;
    },
  },
  pages: {
    signIn: "/auth/signin",
  },

  secret: process.env.AUTH_SECRET,
});

export { handler as GET, handler as POST };
