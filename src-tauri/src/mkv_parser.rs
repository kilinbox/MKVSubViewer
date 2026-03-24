use crate::error::MkvSubViewerError;
use crate::models::{FileInfo, SubtitleFormat, SubtitleTrack};
use std::path::Path;
use std::process::Command;

/// ffprobe / ffmpeg などの外部コマンドをよく使われるパスから探して返す。
/// GUIアプリはシェルのPATHを引き継がないため、Homebrew などの場所を直接確認する。
fn find_command(name: &str) -> String {
    let candidates = [
        format!("/opt/homebrew/bin/{}", name),   // Homebrew (Apple Silicon)
        format!("/usr/local/bin/{}", name),       // Homebrew (Intel) / 手動インストール
        format!("/usr/bin/{}", name),             // システム
        format!("/snap/bin/{}", name),            // Linux snap
    ];
    for path in &candidates {
        if Path::new(path).exists() {
            return path.clone();
        }
    }
    name.to_string() // 見つからなければコマンド名のままにしてPATHに任せる
}

pub struct MkvParser;

impl MkvParser {
    pub fn new() -> Self {
        Self
    }

    pub fn validate_file(path: &Path) -> Result<(), MkvSubViewerError> {
        if !path.exists() {
            return Err(MkvSubViewerError::FileNotFound {
                path: path.display().to_string(),
            });
        }

        let extension = path
            .extension()
            .and_then(|e| e.to_str())
            .unwrap_or("");

        if extension.to_lowercase() != "mkv" {
            return Err(MkvSubViewerError::InvalidFileFormat {
                extension: extension.to_string(),
            });
        }

        Ok(())
    }

    pub fn analyze_file(path: &Path) -> Result<FileInfo, MkvSubViewerError> {
        Self::validate_file(path)?;

        // ffprobeを使用してMKVファイルの情報を取得
        let output = Command::new(find_command("ffprobe"))
            .args(&[
                "-v", "quiet",
                "-print_format", "json",
                "-show_streams",
                "-show_format",
                path.to_str().unwrap(),
            ])
            .output()
            .map_err(|e| MkvSubViewerError::SystemError {
                message: format!("ffprobe not found. Please install ffmpeg: {}", e),
            })?;

        if !output.status.success() {
            return Err(MkvSubViewerError::MkvParsingError {
                reason: "ffprobe failed to analyze file".to_string(),
            });
        }

        let json_str = String::from_utf8_lossy(&output.stdout);
        let json: serde_json::Value = serde_json::from_str(&json_str)
            .map_err(|e| MkvSubViewerError::MkvParsingError {
                reason: format!("Failed to parse ffprobe output: {}", e),
            })?;

        let mut subtitle_tracks = Vec::new();
        let streams = json["streams"].as_array().ok_or(
            MkvSubViewerError::MkvParsingError {
                reason: "No streams found".to_string(),
            },
        )?;

        let mut subtitle_index = 0u32;
        for stream in streams {
            if stream["codec_type"].as_str() == Some("subtitle") {
                let codec_name = stream["codec_name"]
                    .as_str()
                    .unwrap_or("unknown")
                    .to_string();

                let format = SubtitleFormat::from_codec_id(&codec_name);

                let language = stream["tags"]["language"]
                    .as_str()
                    .unwrap_or("und")
                    .to_string();

                let title = stream["tags"]["title"]
                    .as_str()
                    .map(|s| s.to_string());

                subtitle_tracks.push(SubtitleTrack {
                    id: subtitle_index,
                    language,
                    format,
                    title,
                    codec: codec_name,
                });

                subtitle_index += 1;
            }
        }

        let duration = json["format"]["duration"]
            .as_str()
            .and_then(|s| s.parse::<f64>().ok())
            .unwrap_or(0.0);

        Ok(FileInfo {
            path: path.display().to_string(),
            duration,
            subtitle_tracks,
        })
    }

    pub fn list_subtitle_tracks(path: &Path) -> Result<Vec<SubtitleTrack>, MkvSubViewerError> {
        let file_info = Self::analyze_file(path)?;

        if file_info.subtitle_tracks.is_empty() {
            return Err(MkvSubViewerError::NoSubtitleTracks);
        }

        Ok(file_info.subtitle_tracks)
    }
}
