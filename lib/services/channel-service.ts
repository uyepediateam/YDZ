import { dbManager } from '@/lib/db/json-db-manager';
import { Channel } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export class ChannelService {
  private static instance: ChannelService;

  private constructor() {}

  public static getInstance(): ChannelService {
    if (!ChannelService.instance) {
      ChannelService.instance = new ChannelService();
    }
    return ChannelService.instance;
  }

  async getAllChannels(): Promise<Channel[]> {
    return dbManager.read().channels;
  }

  async getChannelById(id: string): Promise<Channel | undefined> {
    return dbManager.read().channels.find(c => c.id === id);
  }

  async createChannel(channelData: Omit<Channel, 'id'>): Promise<Channel> {
    const newChannel: Channel = {
      ...channelData,
      id: `ch-${uuidv4()}`,
    };

    dbManager.update(data => {
      data.channels.push(newChannel);
    });

    return newChannel;
  }

  async updateChannel(id: string, updates: Partial<Channel>): Promise<Channel | null> {
    let updated: Channel | null = null;
    dbManager.update(data => {
      const index = data.channels.findIndex(c => c.id === id);
      if (index !== -1) {
        data.channels[index] = { ...data.channels[index], ...updates };
        updated = data.channels[index];
      }
    });
    return updated;
  }

  async deleteChannel(id: string): Promise<boolean> {
     let deleted = false;
     dbManager.update(data => {
        const initialLen = data.channels.length;
        data.channels = data.channels.filter(c => c.id !== id);
        if (data.channels.length < initialLen) deleted = true;
     });
     return deleted;
  }
}

export const channelService = ChannelService.getInstance();
