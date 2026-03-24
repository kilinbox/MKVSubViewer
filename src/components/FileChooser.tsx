import { useState, DragEvent, ChangeEvent } from 'react';
import './FileChooser.css';

interface FileChooserProps {
  onFileSelected: (file: File) => void;
  onError: (error: string) => void;
}

export function FileChooser({ onFileSelected, onError }: FileChooserProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      validateAndSelectFile(file);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      validateAndSelectFile(files[0]);
    }
  };

  const validateAndSelectFile = (file: File) => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (extension !== 'mkv') {
      onError(`Invalid file format: expected .mkv, got .${extension}`);
      return;
    }

    onFileSelected(file);
  };

  return (
    <div
      className={`file-chooser ${isDragOver ? 'drag-over' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="file-chooser-content">
        <svg
          className="file-icon"
          width="64"
          height="64"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
          <polyline points="13 2 13 9 20 9" />
        </svg>
        <h2>Select an MKV File</h2>
        <p>Drag and drop an MKV file here, or click to browse</p>
        <label className="file-chooser-button">
          <input
            type="file"
            accept=".mkv"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
          Browse Files
        </label>
      </div>
    </div>
  );
}
