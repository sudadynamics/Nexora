export interface AccountConfig {
  id: string;
  name: string;
  platform: 'facebook' | 'instagram' | 'telegram' | 'linkedin' | 'twitter';
  isConnected: boolean;
  username: string;
  avatarUrl?: string;
  // Specific API Credentials
  credentials: {
    telegramBotToken?: string;
    telegramChatId?: string;
    facebookPageId?: string;
    facebookAccessToken?: string;
    instagramAccountId?: string;
    instagramAccessToken?: string;
    linkedinAccountId?: string;
    linkedinAccessToken?: string;
    twitterApiKey?: string;
    twitterApiSecret?: string;
    twitterAccessToken?: string;
    twitterAccessSecret?: string;
  };
}

export interface ShareHistoryItem {
  id: string;
  content: string;
  imageUrl?: string;
  timestamp: string; // ISO String
  platforms: {
    platform: 'facebook' | 'instagram' | 'telegram' | 'linkedin' | 'twitter';
    status: 'success' | 'failed' | 'idle' | 'publishing';
    errorMessage?: string;
    postId?: string;
  }[];
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'success' | 'warn' | 'error';
  platform?: 'facebook' | 'instagram' | 'telegram' | 'linkedin' | 'twitter' | 'system';
  message: string;
}

export interface GenerateImagePayload {
  prompt: string;
}

export interface GenerateCaptionPayload {
  topic: string;
  tone: 'professional' | 'energetic' | 'informative' | 'casual' | 'witty';
  platformHint?: 'all' | 'facebook' | 'instagram' | 'telegram' | 'linkedin' | 'twitter';
  includeHashtags: boolean;
}
