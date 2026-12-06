import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const BASE_URL = "http://localhost:3000";

const STORAGE_PATH = "playwright/.auth/profile-photo-user.json";

const PROFILE_PAGE = "/settings/profile";

const IMAGE_ENDPOINT = "/api/settings/profile/photo/image";

const browser = await chromium.launch({
  headless: false,
});

try {
  const context = await browser.newContext({
    baseURL: BASE_URL,
  });

  const page = await context.newPage();

  // Open the existing authentication page.
  await page.goto("/sign-in");

  console.log("Sign in with your dedicated profile-photo test account.");

  // Wait until authentication completes.
  await page.waitForURL(
    (url) =>
      url.pathname === "/dashboard" ||
      url.pathname === "/chat" ||
      url.pathname.startsWith("/chat/") ||
      url.pathname.startsWith("/settings"),
    {
      timeout: 120_000,
    },
  );

  // Verify the protected profile page.
  await page.goto(PROFILE_PAGE);

  if (new URL(page.url()).pathname !== PROFILE_PAGE) {
    throw new Error(
      "Authentication failed. Unable to access Profile Settings.",
    );
  }

  // Check the current private profile photo.
  const imageResponse = await context.request.get(IMAGE_ENDPOINT);

  const imageStatus = imageResponse.status();

  console.log("Profile image status:", imageStatus);

  // Protect accounts that already have a private avatar.
  if (imageStatus === 200) {
    throw new Error(
      "This account already has a private profile photo. " +
        "Use a dedicated test account without an existing photo.",
    );
  }

  if (imageStatus === 401 || imageStatus === 403) {
    throw new Error(
      "The test account is not authorized to access the image API.",
    );
  }

  if (imageStatus !== 404) {
    throw new Error(`Unexpected profile image response: HTTP ${imageStatus}.`);
  }

  // Save only the authenticated test session.
  await mkdir("playwright/.auth", {
    recursive: true,
  });

  await context.storageState({
    path: STORAGE_PATH,
  });

  console.log("Profile photo test authentication state saved successfully.");

  console.log(`Storage file: ${STORAGE_PATH}`);

  await context.close();
} finally {
  await browser.close();
}
