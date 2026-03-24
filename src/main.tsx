import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './App.css';

// Tauri環境チェック
async function initApp() {
  console.log('=== Application Initialization ===');
  console.log('window.__TAURI__ exists (immediate):', typeof window !== 'undefined' && '__TAURI__' in window);

  // Tauriが読み込まれるまで少し待つ
  if (typeof window !== 'undefined') {
    await new Promise(resolve => setTimeout(resolve, 100));

    // @ts-ignore
    console.log('window.__TAURI__ exists (after delay):', '__TAURI__' in window);
    // @ts-ignore
    console.log('window.__TAURI__ value:', window.__TAURI__);

    // Tauri APIを手動でインポートしてみる
    try {
      const tauriCore = await import('@tauri-apps/api/core');
      console.log('Tauri core imported successfully:', tauriCore);

      // グローバルに設定されていない場合、手動で設定
      if (!window.__TAURI__) {
        console.warn('window.__TAURI__ is not set, but @tauri-apps/api is available');
        // @ts-ignore
        window.__TAURI__ = tauriCore;
      }
    } catch (err) {
      console.error('Failed to import @tauri-apps/api:', err);
    }
  }

  console.log('Environment:', import.meta.env.MODE);
  console.log('==================================');

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}

initApp();
