const INSTAGRAM_BASE_URL = "https://www.instagram.com";

export function buildInstagramReelEmbedUrl(reelId: string): string {
  return `${INSTAGRAM_BASE_URL}/reel/${reelId}/embed`;
}

export function buildInstagramPostEmbedUrl(postId: string): string {
  return `${INSTAGRAM_BASE_URL}/p/${postId}/embed`;
}