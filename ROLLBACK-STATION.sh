#!/usr/bin/env bash
set -eu
target=${1:?usage: ROLLBACK.sh path/to/entry-copy.html}
here=$(cd -- "$(dirname -- "$0")" && pwd)
test -f "$target" && test ! -L "$target"
base=$(sha256sum "$here/html/tower-v9.html" | cut -d' ' -f1)
current=$(sha256sum "$target" | cut -d' ' -f1)
test "$base" = "cf7ee018e6b17ad85156223d1e4a5bf46918696333bf08b3564deaa1b42a3866"
case "$current" in 9d2d41dc477c509744bdfcf9035b8c367108813ae95471a6166877f41b558e35|cf7ee018e6b17ad85156223d1e4a5bf46918696333bf08b3564deaa1b42a3866) ;; *) echo 'Unexpected entry checksum' >&2; exit 2;; esac
cp -- "$here/html/tower-v9.html" "$target"
cmp -- "$here/html/tower-v9.html" "$target"
echo 'Restored remote-drive station entry'
