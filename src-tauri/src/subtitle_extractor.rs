use crate::error::MkvSubViewerError;
use crate::models::{SubtitleEntry, SubtitleFormat};
use regex::Regex;
use std::path::Path;
use std::process::Command;

/// ffprobe / ffmpeg などの外部コマンドをよく使われるパスから探して返す。
fn find_command(name: &str) -> String {
    let candidates = [
        format!("/opt/homebrew/bin/{}", name),
        format!("/usr/local/bin/{}", name),
        format!("/usr/bin/{}", name),
        format!("/snap/bin/{}", name),
    ];
    for path in &candidates {
        if Path::new(path).exists() {
            return path.clone();
        }
    }
    name.to_string()
}

pub struct SubtitleExtractor;

impl SubtitleExtractor {
    pub fn new() -> Self {
        Self
    }

    pub fn extract_subtitle(
        path: &Path,
        track_id: u32,
    ) -> Result<Vec<SubtitleEntry>, MkvSubViewerError> {
        // 一時ファイルに字幕を抽出
        let temp_dir = std::env::temp_dir();
        let temp_file = temp_dir.join(format!("subtitle_{}.srt", track_id));

        // ffmpegを使用して字幕を抽出
        let output = Command::new(find_command("ffmpeg"))
            .args(&[
                "-i", path.to_str().unwrap(),
                "-map", &format!("0:s:{}", track_id),
                "-f", "srt",
                "-y",
                temp_file.to_str().unwrap(),
            ])
            .output()
            .map_err(|e| MkvSubViewerError::SystemError {
                message: format!("ffmpeg not found. Please install ffmpeg: {}", e),
            })?;

        if !output.status.success() {
            return Err(MkvSubViewerError::SubtitleExtractionError {
                reason: "ffmpeg failed to extract subtitle".to_string(),
            });
        }

        // 抽出されたSRTファイルを読み込んでパース
        let content = std::fs::read_to_string(&temp_file)
            .map_err(|e| MkvSubViewerError::SubtitleExtractionError {
                reason: format!("Failed to read extracted subtitle file: {}", e),
            })?;

        // 一時ファイルを削除
        let _ = std::fs::remove_file(&temp_file);

        // SRT形式をパース
        let entries = Self::parse_srt(&content)?;

        if entries.is_empty() {
            return Err(MkvSubViewerError::SubtitleExtractionError {
                reason: "No subtitle entries found in track".to_string(),
            });
        }

        Ok(entries)
    }

    /// ffmpegを使って字幕トラックをファイルに直接エクスポートする。
    /// 出力フォーマットは output_path の拡張子から自動判別される（.ass / .srt など）。
    pub fn export_subtitle(
        path: &Path,
        track_id: u32,
        output_path: &str,
    ) -> Result<(), MkvSubViewerError> {
        let output = Command::new(find_command("ffmpeg"))
            .args(&[
                "-i", path.to_str().unwrap_or_default(),
                "-map", &format!("0:s:{}", track_id),
                "-c:s", "copy",
                "-y",
                output_path,
            ])
            .output()
            .map_err(|e| MkvSubViewerError::SystemError {
                message: format!("ffmpeg not found. Please install ffmpeg: {}", e),
            })?;

        if !output.status.success() {
            let stderr = String::from_utf8_lossy(&output.stderr);
            return Err(MkvSubViewerError::SubtitleExtractionError {
                reason: format!("ffmpeg failed to export subtitle: {}", stderr),
            });
        }

        Ok(())
    }

    fn parse_srt(content: &str) -> Result<Vec<SubtitleEntry>, MkvSubViewerError> {
        let mut entries = Vec::new();
        let blocks: Vec<&str> = content.split("\n\n").collect();

        for block in blocks {
            let lines: Vec<&str> = block.trim().lines().collect();
            if lines.len() < 3 {
                continue;
            }

            // 2行目がタイムスタンプ
            if let Some(times) = lines.get(1) {
                let time_parts: Vec<&str> = times.split(" --> ").collect();
                if time_parts.len() == 2 {
                    let start_time = Self::parse_srt_time(time_parts[0])?;
                    let end_time = Self::parse_srt_time(time_parts[1])?;

                    // 3行目以降がテキスト
                    let text = lines[2..].join("\n");
                    let sanitized_text = Self::sanitize_text(&text, &SubtitleFormat::Srt);

                    if !sanitized_text.trim().is_empty() {
                        entries.push(SubtitleEntry::new(start_time, end_time, sanitized_text));
                    }
                }
            }
        }

        Ok(entries)
    }

    fn parse_srt_time(time_str: &str) -> Result<u64, MkvSubViewerError> {
        // SRT時間形式: 00:00:01,234 -> ミリ秒に変換
        let parts: Vec<&str> = time_str.trim().split(':').collect();
        if parts.len() != 3 {
            return Err(MkvSubViewerError::SubtitleExtractionError {
                reason: format!("Invalid time format: {}", time_str),
            });
        }

        let hours: u64 = parts[0].parse().unwrap_or(0);
        let minutes: u64 = parts[1].parse().unwrap_or(0);
        let sec_parts: Vec<&str> = parts[2].split(',').collect();
        let seconds: u64 = sec_parts[0].parse().unwrap_or(0);
        let millis: u64 = sec_parts.get(1).and_then(|s| s.parse().ok()).unwrap_or(0);

        Ok(hours * 3600000 + minutes * 60000 + seconds * 1000 + millis)
    }

    fn sanitize_text(text: &str, format: &SubtitleFormat) -> String {
        let mut cleaned = text.to_string();

        match format {
            SubtitleFormat::Ass => {
                let ass_tag_regex = Regex::new(r"\{[^}]*\}").unwrap();
                cleaned = ass_tag_regex.replace_all(&cleaned, "").to_string();

                if cleaned.contains(',') {
                    let parts: Vec<&str> = cleaned.split(',').collect();
                    if parts.len() >= 10 {
                        cleaned = parts[9..].join(",");
                    }
                }
            }
            SubtitleFormat::Srt | SubtitleFormat::Vtt => {
                let html_tag_regex = Regex::new(r"<[^>]*>").unwrap();
                cleaned = html_tag_regex.replace_all(&cleaned, "").to_string();
            }
            _ => {}
        }

        cleaned
            .lines()
            .filter(|line| !line.trim().is_empty())
            .collect::<Vec<_>>()
            .join("\n")
    }
}
