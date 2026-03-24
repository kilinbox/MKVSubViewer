import { useState } from 'react';
import { SubtitleTrack } from '../types';
import './SubtitleTrackList.css';

interface SubtitleTrackListProps {
  tracks: SubtitleTrack[];
  onTrackSelected: (trackId: number) => void;
  onTrackExport: (trackId: number) => Promise<void>;
  isLoading: boolean;
}

export function SubtitleTrackList({
  tracks,
  onTrackSelected,
  onTrackExport,
  isLoading,
}: SubtitleTrackListProps) {
  const [exportingId, setExportingId] = useState<number | null>(null);

  const handleExport = async (e: React.MouseEvent, trackId: number) => {
    e.stopPropagation(); // トラック選択のクリックと分離
    setExportingId(trackId);
    try {
      await onTrackExport(trackId);
    } finally {
      setExportingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="subtitle-track-list">
        <div className="loading">Loading subtitle tracks...</div>
      </div>
    );
  }

  if (tracks.length === 0) {
    return (
      <div className="subtitle-track-list">
        <div className="no-tracks">No subtitle tracks found</div>
      </div>
    );
  }

  return (
    <div className="subtitle-track-list">
      <h3>Available Subtitle Tracks</h3>
      <div className="track-list">
        {tracks.map((track) => (
          <div
            key={track.id}
            className="track-item"
            onClick={() => onTrackSelected(track.id)}
          >
            <div className="track-info">
              <div className="track-title">
                {track.title || `Track ${track.id + 1}`}
              </div>
              <div className="track-details">
                <span className="track-language">{track.language}</span>
                <span className="track-format">{track.format.toUpperCase()}</span>
                <span className="track-codec">{track.codec}</span>
              </div>
            </div>
            <div className="track-actions">
              <button
                className="export-button"
                onClick={(e) => handleExport(e, track.id)}
                disabled={exportingId === track.id}
                title={`Export ${track.format.toUpperCase()} subtitle`}
              >
                {exportingId === track.id ? 'Exporting…' : '⬇ Export'}
              </button>
              <div className="track-arrow">→</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
