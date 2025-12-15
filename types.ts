export interface RecorderState {
  isRecording: boolean;
  recordingTime: number;
  error: string | null;
}

export type CalculatorOperator = '+' | '-' | '×' | '÷' | null;

export interface UploadStatus {
  status: 'idle' | 'uploading' | 'success' | 'error';
  message: string;
}

export type FileType = 'video' | 'image' | 'audio' | 'document';

export interface VaultItem {
  id: string;
  name: string;
  type: FileType;
  url: string;
  date: Date;
  size: string;
}
