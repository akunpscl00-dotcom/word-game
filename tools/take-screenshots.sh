#!/bin/sh
# Takes the four screenshots in screenshots/ from the running game (node serve.ts on port 8080) with headless
# Chrome, each a real render of a ?shot= scene, then saves them as JPEG to stay under the 256 KiB cap.
# usage: CHROME=/path/to/chrome tools/take-screenshots.sh
set -e
cd "$(dirname "$0")/.."
CHROME="${CHROME:-chromium}"
for scene in 1-play:play 2-howto:howto 3-result:result 4-end:end; do
  name="${scene%%:*}"
  shot="${scene##*:}"
  "$CHROME" --headless --no-sandbox --disable-gpu --hide-scrollbars --window-size=1280,800 --virtual-time-budget=4000 \
    --screenshot="/tmp/heavy-ink-$name.png" "http://localhost:8080/?shot=$shot" >/dev/null 2>&1
  python3 -c "from PIL import Image; Image.open('/tmp/heavy-ink-$name.png').convert('RGB').save('screenshots/$name.jpg', quality=90)"
  echo "screenshots/$name.jpg $(wc -c < "screenshots/$name.jpg") bytes"
done
