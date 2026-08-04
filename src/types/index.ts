export type ToolKey =
  | 'merge'
  | 'split'
  | 'compress'
  | 'rotate'
  | 'extract'
  | 'delete'
  | 'rearrange'
  | 'images-to-pdf'
  | 'pdf-to-images'
  | 'watermark'
  | 'page-numbers'
  | 'password-protect'
  | 'unlock';

export interface ToolDefinition {
  key: ToolKey;
  title: string;
  description: string;
  icon: string;
}

export interface ToolPreset {
  tool: ToolKey;
  pageTitle: string;
  pageDescription: string;
}

export interface ToolFile {
  id: string;
  file: File;
  previewUrl?: string;
}

export interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}
