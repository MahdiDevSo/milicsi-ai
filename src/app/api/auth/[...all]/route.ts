import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

// Mount Better Auth handlers on Next.js.
export const { GET, POST } = toNextJsHandler(auth);
