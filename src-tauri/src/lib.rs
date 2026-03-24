mod commands;
mod error;
mod mkv_parser;
mod models;
mod subtitle_extractor;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .plugin(tauri_plugin_dialog::init())
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      Ok(())
    })
    .invoke_handler(tauri::generate_handler![
      commands::validate_file_format,
      commands::analyze_mkv_file,
      commands::extract_subtitle_track,
      commands::export_subtitle_track_file,
    ])
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
