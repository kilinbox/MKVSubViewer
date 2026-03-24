export interface SubtitleTrack {
  id: number;
  language: string;
  format: SubtitleFormat;
  title?: string;
  codec: string;
}

export type SubtitleFormat = 'ass' | 'srt' | 'vtt' | 'pgs' | 'dvd_subtitle' | 'unknown';

export interface SubtitleEntry {
  startTime: string;
  endTime: string;
  text: string;
}

export interface MkvFileInfo {
  path: string;
  duration: number;
  subtitleTracks: SubtitleTrack[];
  file: File;
}

export interface AppState {
  currentFile?: MkvFileInfo;
  selectedTrack?: SubtitleTrack;
  subtitleEntries: SubtitleEntry[];
  isLoading: boolean;
  error?: string;
}
