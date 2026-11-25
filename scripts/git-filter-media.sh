#!/bin/sh
#
# scripts/git-filter-media.sh
#
# `--index-filter` script for `git filter-branch`: drops every large media
# file from the whole history while KEEPING the story-owned narration.
#
# WHAT IS REMOVED
#   - every rendered video        (out/*.mp4, projects/*/out/*.mp4)
#   - the generated `build/` copy  (build/public/*.mp3)
#   - every stray demo narration  (public/*.mp3, public/sent_*.mp3)
#   - the old per-project audio    (projects/*/audio*.mp3)
#
# WHAT IS KEPT
#   - stories/<slug>/voice/audio.mp3  (the narration a story owns)
#   - stories/<slug>/bgm/bgm.mp3      (the BGM bed a story owns)
#
# The result is a history that contains only source code and small assets, so
# a fresh clone is a few megabytes instead of several hundred.
#
# Usage:
#   git filter-branch --index-filter 'sh scripts/git-filter-media.sh' \
#     --prune-empty -- --all

set -e

# Everything under these prefixes is generated output.
for prefix in out/ build/ projects/; do
  git ls-files -z -- "$prefix" |
    while IFS= read -r -d '' f; do
      # Keep the story-owned narration and BGM.
      case "$f" in
        stories/*/voice/*|stories/*/bgm/*) continue ;;
      esac
      git rm --cached --ignore-unmatch -q -- "$f"
    done
done

# Stray demo media that lived directly in public/.
for f in public/audio.mp3 \
         public/audio_1.4x.mp3 \
         public/audio_banh_mi.mp3 \
         public/audio_banh_mi_mixed.mp3 \
         public/audio_bat-chao_1.0x.mp3 \
         public/audio_loi-nhan_1.0x.mp3 \
         public/audio_tho-sua-xe_1.0x.mp3 \
         public/bgm_banh_mi.mp3 \
         public/sent_01.mp3 public/sent_02.mp3 public/sent_03.mp3 \
         public/sent_04.mp3 public/sent_05.mp3 public/sent_06.mp3; do
  git rm --cached --ignore-unmatch -q -- "$f"
done

exit 0
