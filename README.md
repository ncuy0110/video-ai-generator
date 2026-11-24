# Template 2D Story Video (Remotion + React + SVG)

Clone từ `training-ai-video` ngày 24/11/2026. Đã bao gồm engine đầy đủ +
skill `2d-story-video` (organic lie_in_bed blueprint v2).

## Cấu trúc multi-project (từ 25/11/2026)

- `src/`, `public/audio.mp3`, `out/` ở root = **workspace render hiện tại**
  (đang chứa video mới nhất).
- `projects/<slug>/` = **nguồn sự thật của từng video**, mỗi project gồm:
  `storyboard.ts`, `tts-sentences.cjs`, `Thumbnail.tsx`,
  `audio*.mp3`, `youtube-package.md`, `out/video.mp4` + `out/thumbnail.png`.
- 2 project hiện có:
  - `projects/ong-tu-giu-mo/` — video 1 (~46.85s, 177 view/11 phút).
  - `projects/loi-nhan-gui-vo/` — video 2 (37.14s, speed 1.4x).

## Cách render / khôi phục 1 project cũ

1. Copy cả thư mục này sang chỗ mới, hoặc copy đè `src/`, `.cursor/`,
   `package.json`, `tsconfig.json`, `remotion.config.ts`, `.gitignore`.
2. `cd` vào folder mới rồi chạy:
   ```powershell
   npm install
   ```
3. Bỏ file narration mới vào `public/audio.mp3`.
4. Mở bằng Cursor, Agent đọc skill tại
   `.cursor/skills/2d-story-video/SKILL.md` rồi viết lại duy nhất:
   - `src/data/storyboard.ts` (dàn scene theo audio mới)
5. Verify rồi render:
   ```powershell
   npx tsc --noEmit
   npx remotion still MainVideo out/checks/check_01.png --frame=30
   npx remotion render MainVideo out/video.mp4 --overwrite
   ```

## Không mang sang video mới

- `src/data/storyboard.ts` — viết lại theo truyện mới.
- `public/audio.mp3` — narration mới (hiện chưa có, tự thêm).
- `out/` — ảnh check + mp4, render lại sẽ có.

## Ghi chú skill

- Skill local: `.cursor/skills/2d-story-video/SKILL.md`.
- Muốn dùng cho MỌI project: copy thêm 1 bản vào
  `C:\Users\Uy\.cursor\skills\2d-story-video\`.
