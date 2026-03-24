import { SubtitleEntry } from '../types';
import './SubtitleViewer.css';

interface SubtitleViewerProps {
  entries: SubtitleEntry[];
  isLoading: boolean;
}

export function SubtitleViewer({ entries, isLoading }: SubtitleViewerProps) {
  if (isLoading) {
    return (
      <div className="subtitle-viewer">
        <div className="loading">Extracting subtitles...</div>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="subtitle-viewer">
        <div className="no-entries">No subtitle entries found</div>
      </div>
    );
  }

  return (
    <div className="subtitle-viewer">
      <h3>Subtitle Entries ({entries.length})</h3>
      <div className="subtitle-list">
        {entries.map((entry, index) => (
          <div key={index} className="subtitle-entry">
            <div className="subtitle-timestamp">
              <span className="time-start">{entry.startTime}</span>
              <span className="time-separator">→</span>
              <span className="time-end">{entry.endTime}</span>
            </div>
            <div className="subtitle-text">{entry.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
