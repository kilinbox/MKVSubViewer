import { useState, useEffect } from 'react';
import { FileChooser } from './components/FileChooser';
import { SubtitleTrackList } from './components/SubtitleTrackList';
import { SubtitleViewer } from './components/SubtitleViewer';
import { MkvApi } from './api';
import { AppState } from './types';

function App() {
  const [state, setState] = useState<AppState>({
    subtitleEntries: [],
    isLoading: false,
  });

  // Tauriのファイルドロップイベントをリスン
  useEffect(() => {
    let unlistenDrop: (() => void) | undefined;
    let unlistenHover: (() => void) | undefined;

    const setupFileDrop = async () => {
      try {
        // Tauri APIが利用可能かチェック
        const { listen } = await import('@tauri-apps/api/event');
        console.log('[FileDrop] Setting up file drop listener...');

        // Tauri v2では複数のドロップイベントがある
        // tauri://drag-drop, tauri://file-drop, tauri://drag-enter, tauri://drag-leave などを試す

        // ファイルドロップイベント
        unlistenDrop = await listen('tauri://drag-drop', (event) => {
          console.log('[FileDrop] tauri://drag-drop event:', event);
          const payload = event.payload as any;
          const paths = payload.paths || payload;

          if (Array.isArray(paths) && paths.length > 0) {
            const filePath = paths[0];
            console.log('[FileDrop] File path:', filePath);

            // MKVファイルかチェック
            if (filePath.toLowerCase().endsWith('.mkv')) {
              handleFileDropped(filePath);
            } else {
              setState((prev) => ({
                ...prev,
                error: 'Please drop an MKV file',
              }));
            }
          }
        });

        // ホバーイベント（デバッグ用）
        unlistenHover = await listen('tauri://drag-enter', (event) => {
          console.log('[FileDrop] tauri://drag-enter (hover):', event);
        });

        console.log('[FileDrop] File drop listener registered successfully');
      } catch (error) {
        console.log('[FileDrop] Not running in Tauri environment or failed to setup listener:', error);
      }
    };

    setupFileDrop();

    return () => {
      if (unlistenDrop) {
        unlistenDrop();
      }
      if (unlistenHover) {
        unlistenHover();
      }
    };
  }, []);

  const handleFileDropped = async (filePath: string) => {
    console.log('[FileDrop] Processing dropped file:', filePath);
    setState((prev) => ({ ...prev, isLoading: true, error: undefined }));

    try {
      const fileInfo = await MkvApi.analyzeFile(filePath);

      if (fileInfo.subtitleTracks.length === 0) {
        setState({
          subtitleEntries: [],
          isLoading: false,
          error: 'No subtitle tracks found in this file',
        });
        return;
      }

      setState({
        currentFile: fileInfo,
        subtitleEntries: [],
        isLoading: false,
      });

      if (fileInfo.subtitleTracks.length === 1) {
        handleTrackSelected(0);
      }
    } catch (error) {
      console.error('[FileDrop] Error processing file:', error);
      setState({
        subtitleEntries: [],
        isLoading: false,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  };

  const handleFileSelected = async (file: File) => {
    setState((prev) => ({ ...prev, isLoading: true, error: undefined }));

    try {
      const fileInfo = await MkvApi.analyzeFile(file);

      if (fileInfo.subtitleTracks.length === 0) {
        setState({
          subtitleEntries: [],
          isLoading: false,
          error: 'No subtitle tracks found in this file',
        });
        return;
      }

      setState({
        currentFile: fileInfo,
        subtitleEntries: [],
        isLoading: false,
      });

      if (fileInfo.subtitleTracks.length === 1) {
        handleTrackSelected(0);
      }
    } catch (error) {
      setState({
        subtitleEntries: [],
        isLoading: false,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  };

  const handleBrowseFile = async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: undefined }));

    try {
      const selected = await MkvApi.selectFile();
      if (!selected) {
        setState((prev) => ({ ...prev, isLoading: false }));
        return;
      }

      // Tauri版ではpathを優先、Web版ではfileを使用
      const fileOrPath = selected.path || selected.file;
      if (!fileOrPath) {
        setState((prev) => ({ ...prev, isLoading: false }));
        return;
      }

      console.log('[App] Selected file/path:', fileOrPath, 'Type:', typeof fileOrPath);
      const fileInfo = await MkvApi.analyzeFile(fileOrPath);

      if (fileInfo.subtitleTracks.length === 0) {
        setState({
          subtitleEntries: [],
          isLoading: false,
          error: 'No subtitle tracks found in this file',
        });
        return;
      }

      setState({
        currentFile: fileInfo,
        subtitleEntries: [],
        isLoading: false,
      });

      if (fileInfo.subtitleTracks.length === 1) {
        handleTrackSelected(0);
      }
    } catch (error) {
      console.error('[App] Error in handleBrowseFile:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('[App] Error message:', errorMessage);
      if (error instanceof Error && error.stack) {
        console.error('[App] Error stack:', error.stack);
      }

      setState({
        subtitleEntries: [],
        isLoading: false,
        error: `Error: ${errorMessage}`,
      });
    }
  };

  const handleTrackSelected = async (trackId: number) => {
    if (!state.currentFile) return;

    setState((prev) => ({ ...prev, isLoading: true, error: undefined }));

    try {
      const selectedTrack = state.currentFile.subtitleTracks.find(
        (t) => t.id === trackId
      );

      const entries = await MkvApi.extractSubtitles(trackId);

      setState((prev) => ({
        ...prev,
        selectedTrack,
        subtitleEntries: entries,
        isLoading: false,
      }));
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : String(error),
      }));
    }
  };

  const handleError = (error: string) => {
    setState((prev) => ({ ...prev, error }));
  };

  const handleTrackExport = async (trackId: number) => {
    if (!state.currentFile) return;

    const track = state.currentFile.subtitleTracks.find((t) => t.id === trackId);
    if (!track) return;

    // デフォルトファイル名: "subtitle_<言語>_<ID>.<拡張子>"
    const ext = track.format === 'unknown' ? 'srt' : track.format;
    const defaultName = `subtitle_${track.language}_${trackId}.${ext}`;

    try {
      const savedPath = await MkvApi.exportSubtitle(trackId, defaultName, ext);
      if (savedPath) {
        setState((prev) => ({
          ...prev,
          error: undefined,
        }));
      }
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: `Export failed: ${error instanceof Error ? error.message : String(error)}`,
      }));
    }
  };

  const handleBackToTracks = () => {
    setState((prev) => ({
      ...prev,
      selectedTrack: undefined,
      subtitleEntries: [],
      isLoading: false,
      error: undefined,
    }));
  };

  const handleReset = () => {
    setState({
      subtitleEntries: [],
      isLoading: false,
    });
  };

  // Tauriアプリとして動作しているか確認
  // 本番ビルドでは window.__TAURI__ が設定されないため、api.ts の isTauri() を使用
  const isTauri = typeof window !== 'undefined' && (
    '__TAURI__' in window ||
    '__TAURI_INTERNALS__' in window ||
    (typeof navigator !== 'undefined' && navigator.userAgent.includes('Tauri'))
  );

  return (
    <div className="container">
      <header className="app-header">
        <h1>MKV Subtitle Viewer</h1>
        <p>Extract and view subtitles from MKV files</p>
      </header>

      {state.error && (
        <div className="error-message">
          <strong>Error:</strong> {state.error}
        </div>
      )}

      {!state.currentFile && (
        <>
          {isTauri ? (
            <div className="file-chooser" onClick={handleBrowseFile}>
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
                <p>Click to browse or drag & drop an MKV file here</p>
                <div className="file-chooser-button">Browse Files</div>
              </div>
            </div>
          ) : (
            <FileChooser onFileSelected={handleFileSelected} onError={handleError} />
          )}
        </>
      )}

      {state.currentFile && !state.selectedTrack && (
        <>
          <button className="reset-button" onClick={handleReset}>
            ← Select Different File
          </button>
          <SubtitleTrackList
            tracks={state.currentFile.subtitleTracks}
            onTrackSelected={(id) => handleTrackSelected(id)}
            onTrackExport={handleTrackExport}
            isLoading={state.isLoading}
          />
        </>
      )}

      {state.selectedTrack && (
        <>
          <div className="nav-buttons">
            <button className="reset-button" onClick={handleBackToTracks}>
              ← Back to Tracks
            </button>
            <button className="reset-button" onClick={handleReset}>
              ← Select Different File
            </button>
          </div>
          <SubtitleViewer
            entries={state.subtitleEntries}
            isLoading={state.isLoading}
          />
        </>
      )}
    </div>
  );
}

export default App;
