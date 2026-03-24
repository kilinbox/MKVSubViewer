# macOS でのビルド手順

このドキュメントは、macOS環境でMKVSubViewerをネイティブアプリケーションとしてビルドする手順を説明します。

## 前提条件のインストール

### 1. Xcode Command Line Tools のインストール

ターミナルで以下を実行：
```bash
xcode-select --install
```

すでにインストールされている場合は、最新版であることを確認：
```bash
xcode-select -p
```

### 2. Homebrew のインストール（推奨）

[Homebrew](https://brew.sh/)がない場合：
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

### 3. Node.js のインストール

Homebrewを使用：
```bash
brew install node
```

または、[Node.js公式サイト](https://nodejs.org/)からLTS版をダウンロードしてインストール。

確認：
```bash
node --version
npm --version
```

### 4. Rust のインストール

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

インストール後、パスを更新：
```bash
source $HOME/.cargo/env
```

確認：
```bash
rustc --version
cargo --version
```

## プロジェクトのセットアップ

### 1. リポジトリのクローン（または解凍）

```bash
cd ~/Projects  # または任意のディレクトリ
git clone <repository-url> MKVSubViewer
cd MKVSubViewer
```

### 2. 依存関係のインストール

```bash
npm install
```

## ビルド

### 開発モードで実行（テスト用）

```bash
npm run tauri dev
```

アプリケーションが起動し、コードの変更がホットリロードされます。

### リリースビルド

```bash
npm run tauri build
```

ビルド完了後、以下の場所に成果物が生成されます：

```
src-tauri/target/release/bundle/
├── dmg/
│   └── MKVSubViewer_0.1.0_x64.dmg       (DMGインストーラー)
└── macos/
    └── MKVSubViewer.app                  (アプリケーションバンドル)
```

## 配布

### DMGファイル（推奨）
macOSでの標準的な配布形式：
- `src-tauri/target/release/bundle/dmg/` 内の `.dmg` ファイルを配布
- ユーザーはDMGをマウントして、Applicationsフォルダにドラッグ&ドロップ

### .appバンドル
- `src-tauri/target/release/bundle/macos/` 内の `.app` ファイル
- 直接配布することも可能ですが、DMGにパッケージする方が一般的

## コード署名（重要）

macOS Catalinaから、署名されていないアプリケーションの実行が制限されています。

### 開発用（自己署名）

開発中は署名なしでも実行可能ですが、初回起動時に以下の操作が必要：

1. アプリを右クリック → 「開く」を選択
2. 警告ダイアログで「開く」をクリック

### 配布用（Apple Developer Program）

Apple Developer Programに登録している場合：

1. **証明書の取得**
   - Apple Developer Portalで「Developer ID Application」証明書を作成
   - Keychainに証明書をインストール

2. **tauri.conf.json の設定**
```json
{
  "bundle": {
    "macOS": {
      "signing": {
        "identity": "Developer ID Application: Your Name (TEAM_ID)"
      }
    }
  }
}
```

3. **ビルド時に署名**
```bash
npm run tauri build
```

### 公証（Notarization）

macOS 10.15+で配布する場合は公証が推奨：

```bash
# ビルド後
xcrun notarytool submit src-tauri/target/release/bundle/dmg/MKVSubViewer_0.1.0_x64.dmg \
  --apple-id "your@email.com" \
  --team-id "TEAM_ID" \
  --password "app-specific-password" \
  --wait

# 公証が完了したらステープル
xcrun stapler staple src-tauri/target/release/bundle/dmg/MKVSubViewer_0.1.0_x64.dmg
```

## Universal Binary（Apple Silicon + Intel）

Apple Silicon (M1/M2) とIntel Macの両方をサポート：

```bash
rustup target add aarch64-apple-darwin
rustup target add x86_64-apple-darwin

npm run tauri build -- --target universal-apple-darwin
```

これにより、両アーキテクチャで動作する単一のバイナリが生成されます。

## トラブルシューティング

### エラー: `xcrun: error: invalid active developer path`

Xcode Command Line Toolsをインストール：
```bash
xcode-select --install
```

### エラー: `cargo not found`

ターミナルを再起動するか、パスを手動で読み込み：
```bash
source $HOME/.cargo/env
```

### ビルドが遅い

初回ビルドは10-15分かかることがあります。2回目以降は増分ビルドで高速化されます。

### 実行時エラー: "App is damaged"

署名の問題です。開発中は以下で回避：
```bash
xattr -cr src-tauri/target/release/bundle/macos/MKVSubViewer.app
```

## アイコンのカスタマイズ

1. `src-tauri/icons/` フォルダに `icon.png` (512x512) を配置

2. アイコン生成：
```bash
npm run tauri icon path/to/your/icon.png
```

## 次のステップ

- Mac App Store への公開
- 自動更新機能の追加（Tauri Updater）
- Homebrew Cask での配布

## 参考リンク

- [Tauri公式ドキュメント](https://tauri.app/)
- [Tauri macOS Prerequisites](https://tauri.app/v1/guides/getting-started/prerequisites#macos)
- [Apple Code Signing](https://developer.apple.com/support/code-signing/)
