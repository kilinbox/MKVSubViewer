use crate::error::MkvSubViewerError;
use crate::mkv_parser::MkvParser;
use crate::models::{FileInfo, SubtitleEntry};
use crate::subtitle_extractor::SubtitleExtractor;
use std::path::Path;

#[tauri::command]
pub async fn validate_file_format(file_path: String) -> Result<bool, MkvSubViewerError> {
    let path = Path::new(&file_path);
    MkvParser::validate_file(path)?;
    Ok(true)
}

#[tauri::command]
pub async fn analyze_mkv_file(file_path: String) -> Result<FileInfo, MkvSubViewerError> {
    let path = Path::new(&file_path);
    MkvParser::analyze_file(path)
}

#[tauri::command]
pub async fn extract_subtitle_track(
    file_path: String,
    track_id: u32,
) -> Result<Vec<SubtitleEntry>, MkvSubViewerError> {
    let path = Path::new(&file_path);
    SubtitleExtractor::extract_subtitle(path, track_id)
}

#[tauri::command]
pub async fn export_subtitle_track_file(
    file_path: String,
    track_id: u32,
    output_path: String,
) -> Result<(), MkvSubViewerError> {
    let path = Path::new(&file_path);
    SubtitleExtractor::export_subtitle(path, track_id, &output_path)
}
