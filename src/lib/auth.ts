import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import { prisma } from "@/lib/prisma";

const hasDB = !!process.env.DATABASE_URL;
const hasGoogle = !!process.env.GOOGLE_CLIENT_ID;
const hasGitHub = !!process.env.GITHUB_CLIENT_ID;

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET ?? "dev-secret-change-in-production",
  trustHost: true,
  ...(hasDB ? { adapter: PrismaAdapter(prisma) } : {}),
  providers: [
    ...(hasGoogle ? [Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    })] : []),
    ...(hasGitHub ? [GitHub({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    })] : []),
  ],
  session: {
    strategy: hasDB ? "database" : "jwt",
  },
  pages: {
    signIn: "/",
    error: "/",
  },
  callbacks: {
    async session({ session, user, token }) {
      if (session.user) {
        const uid = user?.id ?? (token?.sub as string | undefined);
        if (uid) {
          session.user.id = uid;
          if (hasDB) {
            const dbUser = await prisma.user.findUnique({
              where: { id: uid },
              select: { age: true, onboarded: true },
            });
            (session.user as typeof session.user & { age?: number; onboarded?: boolean }).age = dbUser?.age ?? undefined;
            (session.user as typeof session.user & { age?: number; onboarded?: boolean }).onboarded = dbUser?.onboarded ?? false;
          }
        }
      }
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      // No extra setup needed; onboarding flow handles interests/age
      console.log("New user created:", user.email);
    },
  },
});
