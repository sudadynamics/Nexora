import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

// Setup file paths
const DB_PATH = path.join(process.cwd(), 'db.json');
const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');

// Ensure uploads folder exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Fallback encryption key (32 bytes)
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6'; 
const IV_LENGTH = 16; // AES IV size

// Types
export interface User {
  id: string;
  username: string;
  passwordHash: string;
  createdAt: string;
}

export interface dbSchema {
  users: User[];
  accounts: any[];
  posts: any[];
  logs: any[];
}

const DEFAULT_SCHEMA: dbSchema = {
  users: [],
  accounts: [],
  posts: [],
  logs: []
};

// Database class
class Database {
  private data: dbSchema = { ...DEFAULT_SCHEMA };

  constructor() {
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_PATH)) {
        const fileContent = fs.readFileSync(DB_PATH, 'utf-8');
        this.data = JSON.parse(fileContent);
        // Ensure all collections exist
        this.data.users = this.data.users || [];
        this.data.accounts = this.data.accounts || [];
        this.data.posts = this.data.posts || [];
        this.data.logs = this.data.logs || [];
      } else {
        this.save();
      }
    } catch (e) {
      console.error("Failed to load database. Initializing empty structure.", e);
      this.data = { ...DEFAULT_SCHEMA };
      this.save();
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (e) {
      console.error("Failed to write to database:", e);
    }
  }

  // Cryptography Helpers
  public hashPassword(password: string): string {
    const salt = 'nexorasalt_983247923';
    const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512');
    return hash.toString('hex');
  }

  public encrypt(text: string): string {
    if (!text) return '';
    try {
      const iv = crypto.randomBytes(IV_LENGTH);
      const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
      let encrypted = cipher.update(text);
      encrypted = Buffer.concat([encrypted, cipher.final()]);
      return iv.toString('hex') + ':' + encrypted.toString('hex');
    } catch (e) {
      console.error("Encryption failed:", e);
      return '';
    }
  }

  public decrypt(text: string): string {
    if (!text) return '';
    try {
      const textParts = text.split(':');
      const iv = Buffer.from(textParts.shift() || '', 'hex');
      const encryptedText = Buffer.from(textParts.join(':'), 'hex');
      const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
      let decrypted = decipher.update(encryptedText);
      decrypted = Buffer.concat([decrypted, decipher.final()]);
      return decrypted.toString();
    } catch (e) {
      console.error("Decryption failed:", e);
      return '';
    }
  }

  // Token Generator (Lightweight secure token)
  public generateToken(userId: string): string {
    const expiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
    const raw = `${userId}.${expiresAt}`;
    const hmac = crypto.createHmac('sha256', ENCRYPTION_KEY).update(raw).digest('hex');
    return Buffer.from(`${raw}.${hmac}`).toString('base64');
  }

  public verifyToken(token: string): string | null {
    try {
      if (!token) return null;
      const decoded = Buffer.from(token, 'base64').toString('utf-8');
      const [userId, expiresAtStr, signature] = decoded.split('.');
      const expiresAt = parseInt(expiresAtStr, 10);
      
      if (Date.now() > expiresAt) {
        return null; // Expired
      }
      
      const raw = `${userId}.${expiresAtStr}`;
      const expectedSignature = crypto.createHmac('sha256', ENCRYPTION_KEY).update(raw).digest('hex');
      
      if (signature === expectedSignature) {
        return userId;
      }
    } catch (e) {
      console.error("Token verification failed:", e);
    }
    return null;
  }

  // Users CRUD
  public getUsers(): User[] {
    return this.data.users;
  }

  public getUserByUsername(username: string): User | undefined {
    return this.data.users.find(u => u.username.toLowerCase() === username.toLowerCase());
  }

  public getUserById(id: string): User | undefined {
    return this.data.users.find(u => u.id === id);
  }

  public createUser(username: string, passwordHash: string): User {
    const newUser: User = {
      id: crypto.randomUUID(),
      username,
      passwordHash,
      createdAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  // Accounts (encrypted credentials storage)
  public getAccounts(userId: string): any[] {
    const list = this.data.accounts.filter(a => a.userId === userId);
    // Decrypt credentials
    return list.map(a => {
      const decryptedCreds: any = {};
      if (a.credentials) {
        Object.keys(a.credentials).forEach(key => {
          decryptedCreds[key] = this.decrypt(a.credentials[key]);
        });
      }
      return { ...a, credentials: decryptedCreds };
    });
  }

  public saveAccount(userId: string, account: any): any {
    const index = this.data.accounts.findIndex(a => a.userId === userId && a.id === account.id);
    
    // Encrypt credentials
    const encryptedCreds: any = {};
    if (account.credentials) {
      Object.keys(account.credentials).forEach(key => {
        encryptedCreds[key] = this.encrypt(account.credentials[key]);
      });
    }

    const updatedAccount = {
      ...account,
      userId,
      credentials: encryptedCreds
    };

    if (index >= 0) {
      this.data.accounts[index] = updatedAccount;
    } else {
      this.data.accounts.push(updatedAccount);
    }
    this.save();
    return account;
  }

  // Posts CRUD (for scheduler and logs)
  public getPosts(userId: string): any[] {
    return this.data.posts.filter(p => p.userId === userId);
  }

  public getAllScheduledPosts(): any[] {
    return this.data.posts.filter(p => p.status === 'scheduled');
  }

  public savePost(userId: string, post: any): any {
    const newPost = {
      id: post.id || crypto.randomUUID(),
      userId,
      content: post.content,
      imageUrl: post.imageUrl || '',
      platforms: post.platforms,
      status: post.status || 'draft', // 'draft', 'scheduled', 'success', 'failed', 'partial'
      scheduledFor: post.scheduledFor || null,
      timestamp: post.timestamp || new Date().toISOString(),
      results: post.results || []
    };

    const index = this.data.posts.findIndex(p => p.userId === userId && p.id === newPost.id);
    if (index >= 0) {
      this.data.posts[index] = newPost;
    } else {
      this.data.posts.push(newPost);
    }
    this.save();
    return newPost;
  }

  public updatePostStatus(postId: string, status: string, results: any[]): void {
    const index = this.data.posts.findIndex(p => p.id === postId);
    if (index >= 0) {
      this.data.posts[index].status = status;
      this.data.posts[index].results = results;
      this.save();
    }
  }

  public deletePost(userId: string, postId: string): boolean {
    const initialLength = this.data.posts.length;
    this.data.posts = this.data.posts.filter(p => !(p.userId === userId && p.id === postId));
    this.save();
    return this.data.posts.length < initialLength;
  }

  // Logs System
  public getLogs(userId: string): any[] {
    return this.data.logs.filter(l => l.userId === userId || l.userId === 'system');
  }

  public addLog(userId: string, level: string, platform: string, message: string): void {
    const log = {
      id: crypto.randomUUID(),
      userId,
      timestamp: new Date().toISOString(),
      level,
      platform,
      message
    };
    this.data.logs.push(log);
    // Keep logs size reasonable
    if (this.data.logs.length > 200) {
      this.data.logs.shift();
    }
    this.save();
  }

  public clearLogs(userId: string): void {
    this.data.logs = this.data.logs.filter(l => l.userId !== userId);
    this.save();
  }
}

export const db = new Database();
