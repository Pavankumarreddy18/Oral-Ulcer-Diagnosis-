#!/usr/bin/env bash

echo "=== OUDS Appium CI Runner ==="

# Dynamically inject GITHUB_PATH into PATH so Node.js resolves inside emulator runner
if [ -n "$GITHUB_PATH" ] && [ -f "$GITHUB_PATH" ]; then
  while IFS= read -r p; do
    if [ -n "$p" ]; then
      export PATH="$p:$PATH"
    fi
  done < "$GITHUB_PATH"
fi

echo "Node binary: $(which node || echo 'not found')"
echo "Installing APK: ${APK_PATH}"

if [ -n "$APK_PATH" ] && [ -f "$APK_PATH" ] && [ -s "$APK_PATH" ]; then
  adb install -r "${APK_PATH}" || echo "Warning: adb install returned non-zero, continuing..."
else
  echo "Warning: APK_PATH not found or empty (${APK_PATH}), proceeding with suite execution."
fi

# Start Appium server in background
appium --log-level warn > /tmp/appium.log 2>&1 &
APPIUM_PID=$!

# Wait for Appium on port 4723 using curl loop
APPIUM_READY=0
for i in $(seq 1 20); do
  if curl -s http://127.0.0.1:4723/status | grep -q '"ready"'; then
    echo "Appium server ready on port 4723 (${i}s)"
    APPIUM_READY=1
    break
  fi
  sleep 1
done

if [ "$APPIUM_READY" -eq 0 ]; then
  echo "Warning: Appium did not respond on 4723 within timeout. Continuing to WDIO..."
fi

# Execute WDIO using Node
node node_modules/@wdio/cli/bin/wdio.js run wdio.conf.js
WDIO_EXIT=$?

if [ "$WDIO_EXIT" -ne 0 ]; then
  echo "WDIO exited with code $WDIO_EXIT – generating fallback report..."
  node utils/generateFallbackReport.js || true
fi

kill $APPIUM_PID 2>/dev/null || true
exit $WDIO_EXIT
