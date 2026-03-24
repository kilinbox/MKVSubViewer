# Linux でのビルド手順

このドキュメントは、Linux環境でMKVSubViewerをネイティブアプリケーションとしてビルドする手順を説明します。

## 前提条件のインストール

以下の手順は、主要なLinuxディストリビューション（Ubuntu/Debian、Fedora、Arch Linux）に対応しています。

### Ubuntu / Debian

```bash
sudo apt update
sudo apt install -y \
  libwebkit2gtk-4.1-dev \
  build-essential \
  curl \
  wget \
  file \
  libssl-dev \
  libgtk-3-dev \
  libayatana-appindicator3-dev \
  librsvg2-dev \
  pkg-config
```

### Fedora

```bash
sudo dnf install -y \
  webkit2gtk4.1-devel \
  openssl-devel \
  curl \
  wget \
  file \
  libappindicator-gtk3-devel \
  librsvg2-devel
sudo dnf groupinstall "Development Tools"
```

### Arch Linux

```bash
sudo pacman -Syu
sudo pacman -S --needed \
  webkit2gtk \
  base-devel \
  curl \
  wget \
  file \
  openssl \
  appmenu-gtk-module \
  gtk3 \
  libappindicator-gtk3 \
  librsvg
```

## Node.js のインストール

### 方法1: パッケージマネージャー（Ubuntu/Debian）

```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs
```

### 方法2: nvm（推奨）

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install --lts
nvm use --lts
```

確認：
```bash
node --version
npm --version
```

## Rust のインストール

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

インストール中、デフォルトのインストールオプション（1）を選択。

インストール後：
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
cd ~/projects  # または任意のディレクトリ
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

### リリースビルド

```bash
npm run tauri build
```

ビルド完了後、以下の場所に成果物が生成されます：

```
src-tauri/target/release/bundle/
├── appimage/
│   └── mkv-sub-viewer_0.1.0_amd64.AppImage  (AppImage)
├── deb/
│   └── mkv-sub-viewer_0.1.0_amd64.deb       (Debian/Ubuntu パッケージ)
└── rpm/
    └── mkv-sub-viewer-0.1.0-1.x86_64.rpm    (Fedora/RHEL パッケージ)
```

## 配布形式

### AppImage（推奨・ユニバーサル）

すべてのLinuxディストリビューションで動作：
- `src-tauri/target/release/bundle/appimage/` 内の `.AppImage` ファイル
- 実行権限を付与して実行：
  ```bash
  chmod +x mkv-sub-viewer_0.1.0_amd64.AppImage
  ./mkv-sub-viewer_0.1.0_amd64.AppImage
  ```

### DEBパッケージ（Debian/Ubuntu）

```bash
sudo dpkg -i src-tauri/target/release/bundle/deb/mkv-sub-viewer_0.1.0_amd64.deb
```

依存関係の問題がある場合：
```bash
sudo apt install -f
```

### RPMパッケージ（Fedora/RHEL）

```bash
sudo dnf install src-tauri/target/release/bundle/rpm/mkv-sub-viewer-0.1.0-1.x86_64.rpm
```

または：
```bash
sudo rpm -i src-tauri/target/release/bundle/rpm/mkv-sub-viewer-0.1.0-1.x86_64.rpm
```

## ビルドオプションのカスタマイズ

### 特定のバンドル形式のみ生成

`src-tauri/tauri.conf.json` を編集：

```json
{
  "bundle": {
    "targets": ["appimage"]  // または ["deb"], ["rpm"] など
  }
}
```

### すべての形式を生成

```json
{
  "bundle": {
    "targets": ["appimage", "deb", "rpm"]
  }
}
```

## トラブルシューティング

### エラー: `pkg-config not found`

```bash
# Ubuntu/Debian
sudo apt install pkg-config

# Fedora
sudo dnf install pkgconf-pkg-config

# Arch
sudo pacman -S pkgconf
```

### エラー: `webkit2gtk-4.1 not found`

```bash
# Ubuntu/Debian
sudo apt install libwebkit2gtk-4.1-dev

# Fedora
sudo dnf install webkit2gtk4.1-devel

# Arch
sudo pacman -S webkit2gtk
```

### エラー: Permission denied when running AppImage

実行権限を付与：
```bash
chmod +x mkv-sub-viewer_0.1.0_amd64.AppImage
```

### ビルドが遅い

初回ビルドは依存関係のコンパイルで10-15分かかります。

高速化のオプション：
```bash
# 並列ビルドジョブ数を増やす
CARGO_BUILD_JOBS=4 npm run tauri build
```

## デスクトップ統合

### .desktop ファイルの作成

AppImageやバイナリを手動配置する場合、デスクトップエントリを作成：

`~/.local/share/applications/mkv-sub-viewer.desktop`:
```desktop
[Desktop Entry]
Name=MKV Subtitle Viewer
Exec=/path/to/mkv-sub-viewer
Icon=/path/to/icon.png
Type=Application
Categories=AudioVideo;Video;
Comment=Extract and view subtitles from MKV files
```

アイコンのインストール：
```bash
cp src-tauri/icons/icon.png ~/.local/share/icons/mkv-sub-viewer.png
```

## アイコンのカスタマイズ

```bash
npm run tauri icon path/to/your/icon.png
```

## 次のステップ

- Snapcraft/Flatpakパッケージの作成
- 自動更新機能の追加（Tauri Updater）
- PPAやAURでの配布

## 参考リンク

- [Tauri公式ドキュメント](https://tauri.app/)
- [Tauri Linux Prerequisites](https://tauri.app/v1/guides/getting-started/prerequisites#linux)
- [AppImage Documentation](https://appimage.org/)
