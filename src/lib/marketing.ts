/**
 * Milicsi AI V1 public marketing routes.
 *
 * Matches the current Next.js App Router structure.
 */
export const MARKETING = {
  routes: {
    home: "/",
    signIn: "/sign-in",
    signUp: "/sign-up",

    chat: "/chat",
    imageGeneration: "/images",
    imageEditing: "/images/edit",

    privacy: "/privacy",
    terms: "/terms",
    contact: "/contact",
  },

  navigation: [
    { label: "Features", href: "/#features" },
    { label: "Showcase", href: "/#showcase" },
    { label: "How It Works", href: "/#how-it-works" },
  ],
} as const;
