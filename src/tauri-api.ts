import { invoke } from '@tauri-apps/api/core';
import { open, save } from '@tauri-apps/plugin-dialog';
import { MkvFileInfo, SubtitleEntry } from './types';

export class TauriMkvApi {
  static async selectFile(): Promise<string | null> {
    try {
      console.log('[TauriMkvApi] Opening file dialog...');
      console.log('[TauriMkvApi] open function:', open);

      const selected = await open({
        multiple: false,
        filters: [{
          name: 'MKV Files',
          extensions: ['mkv']
        }]
      });

      console.log('[TauriMkvApi] Dialog result:', selected, 'Type:', typeof selected, 'IsArray:', Array.isArray(selected));

      if (Array.isArray(selected)) {
        const path = selected[0] || null;
        console.log('[TauriMkvApi] Returning path from array:', path);
        return path;
      }

      console.log('[TauriMkvApi] Returning path:', selected);
      return selected;
    } catch (error) {
      console.error('[TauriMkvApi] Error opening file dialog:', error);
      console.error('[TauriMkvApi] Error details:', {
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      });
      throw error;
    }
  }

  static async validateFileFormat(filePath: string): Promise<boolean> {
    return await invoke<boolean>('validate_file_format', { filePath });
  }

  static async analyzeMkvFile(filePath: string): Promise<MkvFileInfo> {
    const result = await invoke<MkvFileInfo>('analyze_mkv_file', { filePath });
    // FileオブジェクトはTauriでは使用しないため、型を調整
    return {
      ...result,
      file: null as any, // バックエンドで処理されるため不要
    };
  }

  static async extractSubtitleTrack(
    filePath: string,
    trackId: number
  ): Promise<SubtitleEntry[]> {
    return await invoke<SubtitleEntry[]>('extract_subtitle_track', {
      filePath,
      trackId,
    });
  }

  /**
   * 字幕トラックをファイルに保存する。
   * 保存先をダイアログで選ばせ、ffmpeg で直接書き出す。
   * @returns 保存されたパス（キャンセル時は null）
   */
  static async exportSubtitleTrack(
    filePath: string,
    trackId: number,
    defaultName: string,
    ext: string,
  ): Promise<string | null> {
    const outputPath = await save({
      defaultPath: defaultName,
      filters: [{ name: 'Subtitle Files', extensions: [ext, 'srt', 'ass', 'vtt'] }],
    });
    if (!outputPath) return null;

    await invoke<void>('export_subtitle_track_file', {
      filePath,
      trackId,
      outputPath,
    });
    return outputPath;
  }
}
