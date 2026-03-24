import { MkvFileInfo, SubtitleEntry } from './types';
import { MkvParser } from './mkvParser';
import { TauriMkvApi } from './tauri-api';

// Tauriアプリケーションとして動作しているかチェック
function isTauri(): boolean {
  try {
    // 複数の方法でチェック
    // @ts-ignore
    const hasGlobalTauri = typeof window !== 'undefined' && window.__TAURI__ !== undefined;

    // window.__TAURI_INTERNALS__ をチェック（Tauri v2の内部API）
    // @ts-ignore
    const hasTauriInternals = typeof window !== 'undefined' && window.__TAURI_INTERNALS__ !== undefined;

    // navigator.userAgent に "Tauri" が含まれているかチェック
    const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    const hasTauriUserAgent = userAgent.includes('Tauri');

    const result = hasGlobalTauri || hasTauriInternals || hasTauriUserAgent;

    console.log('[isTauri] Detection results:', {
      hasGlobalTauri,
      hasTauriInternals,
      hasTauriUserAgent,
      userAgent: userAgent.substring(0, 100),
      finalResult: result
    });

    return result;
  } catch (err) {
    console.error('[isTauri] Error during check:', err);
    return false;
  }
}

export class MkvApi {
  private static currentFilePath: string | null = null;
  private static currentFile: File | null = null;

  static async selectFile(): Promise<{ file?: File; path?: string } | null> {
    if (isTauri()) {
      const path = await TauriMkvApi.selectFile();
      if (path) {
        this.currentFilePath = path;
        return { path };
      }
      return null;
    } else {
      // Web版: ファイル選択ダイアログを表示
      return new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.mkv';
        input.onchange = (e) => {
          const files = (e.target as HTMLInputElement).files;
          if (files && files.length > 0) {
            this.currentFile = files[0];
            resolve({ file: files[0] });
          } else {
            resolve(null);
          }
        };
        input.click();
      });
    }
  }

  static async validateFile(fileOrPath: File | string): Promise<boolean> {
    if (isTauri() && typeof fileOrPath === 'string') {
      return await TauriMkvApi.validateFileFormat(fileOrPath);
    } else if (fileOrPath instanceof File) {
      return MkvParser.validateFile(fileOrPath);
    }
    return false;
  }

  static async analyzeFile(fileOrPath: File | string): Promise<MkvFileInfo> {
    console.log('[MkvApi] isTauri:', isTauri(), 'fileOrPath type:', typeof fileOrPath, fileOrPath instanceof File ? 'File' : 'string');

    if (isTauri() && typeof fileOrPath === 'string') {
      console.log('[MkvApi] Using Tauri backend for file:', fileOrPath);
      this.currentFilePath = fileOrPath;
      return await TauriMkvApi.analyzeMkvFile(fileOrPath);
    } else if (fileOrPath instanceof File) {
      console.log('[MkvApi] Using Web backend for file:', fileOrPath.name);
      this.currentFile = fileOrPath;
      return await MkvParser.analyzeFile(fileOrPath);
    }
    throw new Error('Invalid file or path');
  }

  static async extractSubtitles(trackId: number): Promise<SubtitleEntry[]> {
    if (isTauri() && this.currentFilePath) {
      return await TauriMkvApi.extractSubtitleTrack(this.currentFilePath, trackId);
    } else if (this.currentFile) {
      return await MkvParser.extractSubtitles(this.currentFile, trackId);
    }
    throw new Error('No file loaded');
  }

  /**
   * 字幕トラックをファイルに保存する（Tauriのみ対応）。
   * @param trackId       字幕トラックID
   * @param defaultName   保存ダイアログのデフォルトファイル名（拡張子なし）
   * @param ext           拡張子（例: 'ass', 'srt'）
   * @returns 保存されたパス（キャンセルまたは非Tauri環境では null）
   */
  static async exportSubtitle(
    trackId: number,
    defaultName: string,
    ext: string,
  ): Promise<string | null> {
    if (isTauri() && this.currentFilePath) {
      return await TauriMkvApi.exportSubtitleTrack(
        this.currentFilePath,
        trackId,
        defaultName,
        ext,
      );
    }
    // Web版は未対応
    throw new Error('Export is only supported in the desktop app');
  }
}
