#!/usr/bin/env bash
set -eu
target=${1:?usage: ROLLBACK.sh path/to/geo-entry-copy.html}
here=$(cd -- "$(dirname -- "$0")" && pwd)
test -f "$target" && test ! -L "$target"
base=$(sha256sum "$here/html/geo-v1.html" | cut -d' ' -f1)
current=$(sha256sum "$target" | cut -d' ' -f1)
test "$base" = "f90838310ebd0e3a671fdea10d08e5979cb12e54c421b5d286aabee6de793794"
case "$current" in e804611c6974f5d4afbaf286ff2b3af4e78f905c36bcadaefd93bd652f826a90|f90838310ebd0e3a671fdea10d08e5979cb12e54c421b5d286aabee6de793794) ;; *) echo 'Unexpected geo entry checksum' >&2; exit 2;; esac
cp -- "$here/html/geo-v1.html" "$target"
cmp -- "$here/html/geo-v1.html" "$target"
echo 'Restored original geographic view'
