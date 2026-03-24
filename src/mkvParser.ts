import { Decoder } from 'ebml';
import { SubtitleTrack, SubtitleFormat, MkvFileInfo, SubtitleEntry } from './types';

export class MkvParser {
  static validateFile(file: File): boolean {
    const extension = file.name.split('.').pop()?.toLowerCase();
    return extension === 'mkv';
  }

  static async analyzeFile(file: File): Promise<MkvFileInfo> {
    if (!this.validateFile(file)) {
      throw new Error(`Invalid file format: expected .mkv, got .${file.name.split('.').pop()}`);
    }

    const arrayBuffer = await file.arrayBuffer();
    const decoder = new Decoder();
    const buffer = new Uint8Array(arrayBuffer) as any;

    return new Promise((resolve, reject) => {
      const subtitleTracks: SubtitleTrack[] = [];
      let duration = 0;
      let trackNumber = 0;

      decoder.on('data', (chunk: any[]) => {
        chunk.forEach((element: any) => {
          if (element.type === 's' && element.name === 'Duration') {
            duration = element.value / 1000;
          }

          if (element.type === 'm' && element.name === 'TrackEntry') {
            const trackData: any = {};
            let isSubtitle = false;

            element.data?.forEach((trackElement: any) => {
              if (trackElement.name === 'TrackType' && trackElement.value === 0x11) {
                isSubtitle = true;
              }
              if (trackElement.name === 'CodecID') {
                trackData.codec = trackElement.value;
              }
              if (trackElement.name === 'Language') {
                trackData.language = trackElement.value;
              }
              if (trackElement.name === 'Name') {
                trackData.title = trackElement.value;
              }
            });

            if (isSubtitle) {
              const format = this.getSubtitleFormat(trackData.codec || '');
              subtitleTracks.push({
                id: trackNumber++,
                language: trackData.language || 'und',
                format,
                title: trackData.title,
                codec: trackData.codec || 'unknown',
              });
            }
          }
        });
      });

      decoder.on('finish', () => {
        resolve({
          path: file.name,
          duration,
          subtitleTracks,
          file,
        });
      });

      decoder.on('error', (error: Error) => {
        console.error('[MkvParser] EBML decoder error:', error);
        reject(new Error(`MKV parsing failed (Web mode - EBML): ${error.message}. Note: This is the web parser, not Tauri backend.`));
      });

      try {
        decoder.write(buffer);
        decoder.end();
      } catch (error) {
        console.error('[MkvParser] Error writing to decoder:', error);
        reject(new Error(`Failed to parse MKV file: ${error instanceof Error ? error.message : String(error)}`));
      }
    });
  }

  static getSubtitleFormat(codecId: string): SubtitleFormat {
    switch (codecId) {
      case 'S_TEXT/ASS':
      case 'S_TEXT/SSA':
        return 'ass';
      case 'S_TEXT/UTF8':
        return 'srt';
      case 'S_TEXT/WEBVTT':
        return 'vtt';
      case 'S_HDMV/PGS':
        return 'pgs';
      case 'S_VOBSUB':
        return 'dvd_subtitle';
      default:
        return 'unknown';
    }
  }

  static async extractSubtitles(file: File, trackId: number): Promise<SubtitleEntry[]> {
    const arrayBuffer = await file.arrayBuffer();
    const decoder = new Decoder();
    const buffer = new Uint8Array(arrayBuffer) as any;

    return new Promise((resolve, reject) => {
      const entries: SubtitleEntry[] = [];
      let timecodeScale = 1000000;

      decoder.on('data', (chunk: any[]) => {
        chunk.forEach((element: any) => {
          if (element.name === 'TimecodeScale' && element.type === 'u') {
            timecodeScale = element.value;
          }

          if (element.type === 'm' && element.name === 'BlockGroup') {
            element.data?.forEach((blockElement: any) => {
              if (blockElement.name === 'Block') {
                const blockData = blockElement.payload;
                if (blockData && blockData.length > 0) {
                  try {
                    const track = (blockData[0] & 0xff) - 0x81;

                    if (track === trackId) {
                      const timestamp = ((blockData[1] << 8) | blockData[2]) * timecodeScale / 1000000;
                      const duration = 2000;

                      const textData = blockData.slice(4);
                      const text = new TextDecoder('utf-8').decode(textData);
                      const sanitizedText = this.sanitizeText(text);

                      if (sanitizedText.trim()) {
                        entries.push({
                          startTime: this.formatTime(timestamp),
                          endTime: this.formatTime(timestamp + duration),
                          text: sanitizedText,
                        });
                      }
                    }
                  } catch (e) {
                  }
                }
              }
            });
          }
        });
      });

      decoder.on('finish', () => {
        entries.sort((a, b) => a.startTime.localeCompare(b.startTime));

        if (entries.length === 0) {
          reject(new Error('No subtitle entries found in track'));
        } else {
          resolve(entries);
        }
      });

      decoder.on('error', (error: Error) => {
        reject(new Error(`Subtitle extraction failed: ${error.message}`));
      });

      decoder.write(buffer);
      decoder.end();
    });
  }

  static sanitizeText(text: string): string {
    let cleaned = text;

    cleaned = cleaned.replace(/\{[^}]*\}/g, '');

    cleaned = cleaned.replace(/<[^>]*>/g, '');

    cleaned = cleaned
      .split('\n')
      .filter((line) => line.trim().length > 0)
      .join('\n');

    return cleaned.trim();
  }

  static formatTime(ms: number): string {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
}
