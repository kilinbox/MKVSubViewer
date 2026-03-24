# Third-Party Licenses

This software uses the following open-source libraries. We are grateful to the developers and contributors of these projects.

---

## Frontend Dependencies

### React
- **License**: MIT
- **Copyright**: Meta Platforms, Inc. and affiliates
- **URL**: https://github.com/facebook/react
- **Description**: A JavaScript library for building user interfaces

### Tauri
- **License**: MIT or Apache-2.0
- **Copyright**: Tauri Programme within The Commons Conservancy
- **URL**: https://github.com/tauri-apps/tauri
- **Description**: Build smaller, faster, and more secure desktop applications with a web frontend

### @tauri-apps/api
- **License**: MIT or Apache-2.0
- **URL**: https://github.com/tauri-apps/tauri
- **Description**: Tauri JavaScript/TypeScript API

### @tauri-apps/plugin-dialog
- **License**: MIT or Apache-2.0
- **URL**: https://github.com/tauri-apps/plugins-workspace
- **Description**: Tauri plugin for native file dialogs

### ebml
- **License**: MIT
- **URL**: https://github.com/legokichi/ts-ebml
- **Description**: EBML (Extensible Binary Meta Language) parser for JavaScript

### ebml-block
- **License**: MIT
- **URL**: https://github.com/node-ebml/ebml-block
- **Description**: EBML block parser

---

## Backend Dependencies (Rust)

### serde & serde_json
- **License**: MIT or Apache-2.0
- **URL**: https://github.com/serde-rs/serde
- **Description**: Serialization framework for Rust

### tokio
- **License**: MIT
- **URL**: https://github.com/tokio-rs/tokio
- **Description**: Asynchronous runtime for Rust

### thiserror
- **License**: MIT or Apache-2.0
- **URL**: https://github.com/dtolnay/thiserror
- **Description**: Error handling library for Rust

### regex
- **License**: MIT or Apache-2.0
- **URL**: https://github.com/rust-lang/regex
- **Description**: Regular expression library for Rust

### log
- **License**: MIT or Apache-2.0
- **URL**: https://github.com/rust-lang/log
- **Description**: Logging facade for Rust

---

## External Dependencies

### FFmpeg
- **License**: LGPL 2.1+ or GPL 2+ (depending on configuration)
- **URL**: https://ffmpeg.org/
- **Description**: Complete, cross-platform solution to record, convert and stream audio and video
- **Note**: This application requires FFmpeg to be installed separately on the user's system. FFmpeg is not bundled with this application.

---

## Build Tools & Development Dependencies

### Vite
- **License**: MIT
- **URL**: https://github.com/vitejs/vite
- **Description**: Next generation frontend tooling

### TypeScript
- **License**: Apache-2.0
- **URL**: https://github.com/microsoft/TypeScript
- **Description**: TypeScript language and compiler

---

## License Summary

Most dependencies use the **MIT License** or **Apache-2.0 License**, which allow:
- ✅ Commercial use
- ✅ Modification
- ✅ Distribution
- ✅ Private use

**Requirements**:
- Include the original copyright notice
- Include the license text

**Limitations**:
- No warranty provided
- No liability assumed

---

## Full License Texts

### MIT License

```
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Apache License 2.0

Full text available at: https://www.apache.org/licenses/LICENSE-2.0

---

## FFmpeg License Notice

FFmpeg is licensed under the GNU Lesser General Public License (LGPL) version 2.1 or later, or the GNU General Public License (GPL) version 2 or later, depending on the specific build configuration.

**Important**:
- FFmpeg is NOT included with this application
- Users must install FFmpeg separately
- This application only invokes FFmpeg as an external program
- No FFmpeg code is linked or bundled with this application

For FFmpeg license details, please visit: https://ffmpeg.org/legal.html

---

## Generating Updated License Information

To generate an updated list of all dependencies and their licenses, run:

```bash
# For npm dependencies
npm list --depth=0

# For Rust dependencies
cd src-tauri
cargo tree
```

---

**Last Updated**: 2025-12-24
