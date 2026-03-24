use serde::{Deserialize, Serialize};
use std::time::Duration;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FileInfo {
    pub path: String,
    pub duration: f64,
    pub subtitle_tracks: Vec<SubtitleTrack>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SubtitleTrack {
    pub id: u32,
    pub language: String,
    pub format: SubtitleFormat,
    pub title: Option<String>,
    pub codec: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum SubtitleFormat {
    Ass,
    Srt,
    Vtt,
    Pgs,
    #[serde(rename = "dvd_subtitle")]
    DvdSubtitle,
    Unknown,
}

impl SubtitleFormat {
    pub fn from_codec_id(codec_id: &str) -> Self {
        match codec_id {
            // ffprobeのcodec_nameに対応
            "ass" | "ssa" | "S_TEXT/ASS" | "S_TEXT/SSA" => SubtitleFormat::Ass,
            "subrip" | "srt" | "S_TEXT/UTF8" => SubtitleFormat::Srt,
            "webvtt" | "S_TEXT/WEBVTT" => SubtitleFormat::Vtt,
            "hdmv_pgs_subtitle" | "S_HDMV/PGS" => SubtitleFormat::Pgs,
            "dvd_subtitle" | "S_VOBSUB" => SubtitleFormat::DvdSubtitle,
            _ => SubtitleFormat::Unknown,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SubtitleEntry {
    pub start_time: String,
    pub end_time: String,
    pub text: String,
}

impl SubtitleEntry {
    pub fn new(start_ms: u64, end_ms: u64, text: String) -> Self {
        Self {
            start_time: Self::format_time(start_ms),
            end_time: Self::format_time(end_ms),
            text,
        }
    }

    fn format_time(ms: u64) -> String {
        let duration = Duration::from_millis(ms);
        let total_seconds = duration.as_secs();
        let minutes = total_seconds / 60;
        let seconds = total_seconds % 60;
        format!("{:02}:{:02}", minutes, seconds)
    }
}
