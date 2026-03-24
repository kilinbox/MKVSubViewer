use thiserror::Error;

#[derive(Debug, Error)]
pub enum MkvSubViewerError {
    #[error("File not found: {path}")]
    FileNotFound { path: String },

    #[error("Invalid file format: expected .mkv, got {extension}")]
    InvalidFileFormat { extension: String },

    #[error("MKV parsing failed: {reason}")]
    MkvParsingError { reason: String },

    #[error("Subtitle extraction failed: {reason}")]
    SubtitleExtractionError { reason: String },

    #[error("No subtitle tracks found in file")]
    NoSubtitleTracks,

    #[error("Subtitle track not found: {track_id}")]
    SubtitleTrackNotFound { track_id: u32 },

    #[error("IO error: {0}")]
    IoError(#[from] std::io::Error),

    #[error("System error: {message}")]
    SystemError { message: String },
}

impl serde::Serialize for MkvSubViewerError {
    fn serialize<S>(&self, serializer: S) -> Result<S::Ok, S::Error>
    where
        S: serde::Serializer,
    {
        serializer.serialize_str(&self.to_string())
    }
}
