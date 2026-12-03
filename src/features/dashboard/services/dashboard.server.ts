import "server-only";

import type {
  DashboardActivity,
  DashboardData,
} from "../types/dashboard.types";

import {
  countUserConversations,
  countUserGeneratedImages,
  countUserImageEdits,
  listRecentUserConversations,
  listRecentUserGeneratedImages,
  listRecentUserImageEdits,
} from "./dashboard.repository";

const RECENT_LIMIT = 5;

/**
 * Load the authenticated user's dashboard data.
 *
 * User ownership is enforced by the repository.
 */
export async function getDashboardData(userId: string): Promise<DashboardData> {
  const [
    conversations,
    generatedImages,
    imageEdits,
    recentConversations,
    recentImages,
    recentEdits,
  ] = await Promise.all([
    countUserConversations(userId),
    countUserGeneratedImages(userId),
    countUserImageEdits(userId),

    listRecentUserConversations(userId, RECENT_LIMIT),
    listRecentUserGeneratedImages(userId, RECENT_LIMIT),
    listRecentUserImageEdits(userId, RECENT_LIMIT),
  ]);

  const recentActivity: DashboardActivity[] = [
    ...recentConversations,
    ...recentImages,
    ...recentEdits,
  ]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, RECENT_LIMIT);

  return {
    stats: {
      conversations,
      generatedImages,
      imageEdits,
    },
    recentActivity,
  };
}
