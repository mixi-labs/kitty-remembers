#!/bin/bash
# Build from the checkout alone, including web resources and the Finder icon.
set -euo pipefail
cd "$(dirname "$0")"
case "${1:-}" in
  "") app="build/小猫记得.app" ;;
  --ui-test) app="build/Test.app" ;;
  *) echo '用法：bash build.sh [--ui-test]' >&2; exit 2 ;;
esac
src=src/macos
mkdir -p build/cache "$app/Contents/MacOS" "$app/Contents/Resources"
export CLANG_MODULE_CACHE_PATH="$PWD/build/cache"
node scripts/render.cjs
plutil -lint "$src/Info.plist"
cp build/index.html "$app/Contents/Resources/"
cp "$src/Info.plist" "$app/Contents/"
sources=("$src/Store.swift" "$src/Edge.swift" "$src/DayPicker.swift" "$src/main.swift")
compile() {
  local arch=$1 out=$2
  shift 2
  xcrun swiftc -module-cache-path "$CLANG_MODULE_CACHE_PATH" -swift-version 5 \
    -target "$arch-apple-macos13.0" "${sources[@]}" "$@" -o "$out"
}
exe="$app/Contents/MacOS/CatDays"
if [[ ${1:-} == --ui-test ]]; then
  compile "$(uname -m)" "$exe" -D UI_CHECK tests/UIcheck.swift
else
  mkdir -p build/CatDays.iconset
  xcrun swiftc -module-cache-path "$CLANG_MODULE_CACHE_PATH" "$src/icon.swift" -o build/makeIcon
  build/makeIcon
  iconutil -c icns build/CatDays.iconset -o "$app/Contents/Resources/CatDays.icns"
  for arch in x86_64 arm64; do
    compile "$arch" "build/CatDays-$arch" -O
  done
  xcrun lipo -create build/CatDays-x86_64 build/CatDays-arm64 -output "$exe"
  xcrun lipo "$exe" -verify_arch arm64 x86_64
fi
codesign --force --sign - "$app"
codesign --verify --strict "$app"
if [[ ${1:-} == --ui-test ]]; then
  "$exe" --self-check
else
  echo "已生成 $app"
fi
