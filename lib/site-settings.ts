export type SiteSettings = {
  require_post_approval: boolean;
  comments_enabled: boolean;
  reactions_enabled: boolean;
  image_uploads_enabled: boolean;
  discord_announcements_enabled: boolean;
  news_feed_enabled: boolean;
};

export const defaultSiteSettings: SiteSettings = {
  require_post_approval: true,
  comments_enabled: true,
  reactions_enabled: true,
  image_uploads_enabled: true,
  discord_announcements_enabled: false,
  news_feed_enabled: true,
};
