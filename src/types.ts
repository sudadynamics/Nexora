export interface AccountConfig {
  id: string;
  name: string;
  platform: 'facebook' | 'instagram' | 'telegram';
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
  };
}

export interface ShareHistoryItem {
  id: string;
  content: string;
  imageUrl?: string;
  timestamp: string; // ISO String
  platforms: {
    platform: 'facebook' | 'instagram' | 'telegram';
    status: 'success' | 'failed' | 'idle';
    errorMessage?: string;
    postId?: string;
  }[];
}

export interface PostPayload {
  content: string;
  imageUrl?: string;
  platforms: ('facebook' | 'instagram' | 'telegram')[];
  simulationMode: boolean;
  credentials: {
    telegramBotToken?: string;
    telegramChatId?: string;
    facebookPageId?: string;
    facebookAccessToken?: string;
    instagramAccountId?: string;
    instagramAccessToken?: string;
  };
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'success' | 'warn' | 'error';
  platform?: 'facebook' | 'instagram' | 'telegram' | 'system';
  message: string;
}

export interface GenerateImagePayload {
  prompt: string;
}

export interface GenerateCaptionPayload {
  topic: string;
  tone: 'professional' | 'energetic' | 'informative' | 'casual' | 'witty';
  platformHint?: 'all' | 'facebook' | 'instagram' | 'telegram';
  includeHashtags: boolean;
}
