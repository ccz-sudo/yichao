export interface GenerationState {
  isLoading: boolean;
  error: string | null;
  generatedImage: string | null; // Base64 or URL
}

export interface UploadedFileState {
  file: File | null;
  previewUrl: string | null;
  base64: string | null;
}

export enum AppStep {
  UPLOAD = 'UPLOAD',
  PROMPT = 'PROMPT',
  RESULT = 'RESULT'
}

export interface PresetStyle {
  id: string;
  name: string;
  prompt: string;
  thumbnailColor: string;
}