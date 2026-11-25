# Template 2D Story Video (Remotion + React + SVG)

Template cho các video Shorts 2D kể chuyện bằng tiếng Việt, dựng bằng
Remotion + React + TypeScript + SVG. 1080×1920 (9:16), 30fps.

> Engine được **đóng băng** (Freeze Engine): mỗi tập mới chỉ sửa **DATA**
> (`src/data/storyboard.ts`, `src/data/subtitles.ts`, `public/backgrounds/*.png`),
> không sửa `src/components/**`. Xem `.cursor/skills/2d-story-video/SKILL.md`.

## Yêu cầu

| Công cụ | Bắt buộc | Ghi chú |
|---|---|---|
| Node.js ≥ 18 | ✅ | |
| ffmpeg / ffprobe | ✅ | đo thời lượng narration, mix BGM |
| Chrome Headless Shell | ❌ | Remotion tự tải về |
| Python 3 + numpy | ❌ | chỉ cần khi sinh BGM mới |

Trên Linux (Ubuntu/Debian):

```bash
sudo apt-get update && sudo apt-get install -y nodejs npm ffmpeg
```

## Cài đặt

```bash
git clone <your-repo-url>
cd template-2d-story-video
npm install
cp .env.example .env      # điền key nếu cần sinh TTS
```

## Cấu trúc

```
src/
  components/          # ENGINE BĂNG ĐÓNG — không sửa khi làm tập mới
    characters/StickActor.tsx   # rig duy nhất
    layouts.ts                  # 3 layout preset: solo_center / two_shot / desk_interview
    props/                      # BanhMi, ExecutiveDesk, RejectionStamps
  data/
    storyboard.ts       # ← DATA: kịch bản tập hiện tại
    subtitles.ts        # ← DATA: phụ đề verbatim, sinh tự động
    background-manifest.ts
  fonts/                # Be Vietnam Pro (.ttf) — tự host, không phụ thuộc OS
  Root.tsx MainVideo.tsx PreviewGrid.tsx ...
public/
  backgrounds/*.png     # ← DATA: nền của tập hiện tại
  audio/<slug>.mp3      # bản mix narration+BGM (SINH RA lúc prep, git-ignored)
stories/<slug>/         # nguồn sự thật của từng tập (nằm trong git)
  storyboard.ts         # ← DATA: kịch bản + thời lượng
  metadata.json
  voice/audio.mp3       # narration (tracked)
  bgm/bgm.mp3           # nhạc nền (tracked)
scripts/                # pipeline: prep → check → render
out/                    # output render (git-ignored)
```

## Quy trình làm một tập

```bash
npm run prep        # đo audio, mix BGM, đồng bộ duration, check nền/import/font, typecheck
npm run check:grid  # -> out/preview_grid.png (contact sheet 3x3)
npm run check:geometry
npm run render      # -> out/video.mp4
```

## Sinh tài liệu cho một tập mới

```bash
node scripts/generate-voice.cjs <slug>      # -> stories/<slug>/voice/audio.mp3
python scripts/make-bgm.py <slug>            # -> stories/<slug>/bgm/bgm.mp3 (tuỳ chọn)
node scripts/transcribe.cjs                 # -> out/stt_<slug>.json (word-level)
node scripts/build-subtitles.cjs            # -> src/data/subtitles.ts (verbatim)
```

`npm run prep` tự sinh bản mix `public/audio/<slug>.mp3` từ hai nguồn đã
track trong `stories/<slug>/`, nên một clone mới render được ngay.

## Biến môi trường

Tất cả secret nằm trong `.env` (đã git-ignore). Xem `.env.example`.

| Biến | Bắt buộc | Dùng cho |
|---|---|---|
| `ELEVENLABS_API_KEY` | khi sinh TTS | `scripts/generate-voice.cjs`, `scripts/transcribe.cjs` |
| `ELEVENLABS_VOICE_ID` | không | chọn giọng đọc |
| `ACTIVE_STORY` | không | chọn tập đang làm |
| `GEMINI_API_KEY` | không | `npm run review:video` |
| `REMOTION_BROWSER_EXECUTABLE` | không | ghim đường dẫn Chrome (bỏ trống = Remotion tự tải) |

Một biến môi trường thật luôn được ưu tiên hơn `.env`, nên CI/Docker/GitHub
Actions không cần file `.env` trên đĩa.

## Đa nền tảng

Dự án chạy được trên **Linux, macOS và Windows**:

- Không có đường dẫn Chrome hardcode — Remotion tự tải Chrome Headless Shell.
- Mọi script dùng `path.join()` / `path.resolve()`, không dùng lệnh PowerShell/CMD.
- `scripts/run-cli.cjs` là lớp trừu tượng duy nhất gọi tiến trình con:
  trên Linux/macOS spawn thẳng binary (không shell), trên Windows chỉ dùng
  `cmd.exe` cho các shim `.cmd` (`npx`, `npm`, `yarn`, `pnpm`).
- Font được bundle trong `src/fonts/` — không phụ thuộc font cài sẵn của OS.
- Linux phân biệt HOA–THƯỜNG: `npm run check:imports` chặn lỗi casing mà
  Windows không báo.
- `.gitattributes` ép `LF` cho toàn bộ mã nguồn.

## Kiểm tra nhanh trước khi commit

```bash
npm run check          # lint + imports + fonts + orphans + secrets + backgrounds
```

`npm run prep` chạy tất cả các gate trên cộng với đo audio và typecheck —
đây là lệnh duy nhất cần chạy trước khi commit.

## Giấy phép font

Be Vietnam Pro — SIL Open Font License 1.1. Xem `src/fonts/`.
