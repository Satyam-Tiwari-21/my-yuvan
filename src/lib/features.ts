/**
 * Feature switches set through environment variables (see .env.example).
 * NEXT_PUBLIC_* values are fixed at build time, so redeploy after changing them on Vercel.
 */

/**
 * Member login sends a one-time code by email (Resend). The "Login" links are always
 * shown in development, and on the live site only once NEXT_PUBLIC_MEMBER_LOGIN=on.
 * (The /account pages still exist either way; approval emails link straight to them.)
 */
export const memberLoginEnabled =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_MEMBER_LOGIN === "on";
