export type ItemType = 'link' | 'file' | 'voice' | 'note';

export interface Category {
  id: string;
  nameEn: string;
  nameAr: string;
  icon: string;
  color: string;
  custom: boolean;
  order: number;
  pinHash?: string;
}

export interface SavedItem {
  id: string;
  categoryId: string;
  type: ItemType;
  title: string;
  url?: string;
  caption?: string;
  phones: string[];
  whatsapp?: string;
  mapUrl?: string;
  thumbUrl?: string;
  thumbBlob?: Blob;
  fileBlob?: Blob;
  fileName?: string;
  fileType?: string;
  audioBlob?: Blob;
  pinned?: boolean;
  reminderAt?: number;
  createdAt: number;
}

export interface LicenseRecord {
  key: string;
  fingerprint: string;
  activatedAt: number;
  viaTransferToken?: boolean;
}

export interface Settings {
  eulaAccepted: boolean;
  lang: 'en' | 'ar';
  theme?: 'light' | 'dark';
  clipboardAsked: boolean;
}

export const MAX_FILE_BYTES = 256 * 1024 * 1024;
