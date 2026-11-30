/**
 * Feature switches set through environment variables (see .env.example).
 * NEXT_PUBLIC_* values are fixed at build time, so redeploy after changing them on Vercel.
 */

/**
 * Member login needs an SMS provider for the one-time codes. The "Login" links are
 * always shown in development, and on the live site only once NEXT_PUBLIC_MEMBER_LOGIN=on.
 * (The /account pages still exist; without SMS they ask people to call instead.)
 */
export const memberLoginEnabled =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_MEMBER_LOGIN === "on";
