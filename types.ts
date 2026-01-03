
export interface User {
  name: string;
  email: string;
  phone?: string;
  isLoggedIn: boolean;
}

export type ProcessingState = 'idle' | 'processing' | 'success' | 'error';

export interface ImageMetadata {
  name: string;
  size: number;
  type: string;
  width: number;
  height: number;
}
