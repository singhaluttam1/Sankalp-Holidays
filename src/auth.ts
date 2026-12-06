import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authenticateAdmin } from "./modules/auth/services/admin-auth.service";
import { isAdminRole } from "./modules/auth/types/admin-user";

const trustedHost =
  process.env.NODE_ENV !== "production" ||
  process.env.AUTH_TRUST_HOST === "true" ||
  process.env.VERCEL === "1";

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,
  trustHost: trustedHost,
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60,
  },
  pages: {
    signIn: "/admin/sign-in",
  },
  providers: [
    Credentials({
      name: "Admin credentials",
      credentials: {
        email: { label: "Email address", type: "email", autocomplete: "username" },
        password: { label: "Password", type: "password", autocomplete: "current-password" },
      },
      async authorize(credentials) {
        return authenticateAdmin(credentials.email, credentials.password);
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user && isAdminRole(user.role)) {
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      if (session.user && isAdminRole(token.role)) {
        session.user.role = token.role;
      }
      return session;
    },
  },
});
