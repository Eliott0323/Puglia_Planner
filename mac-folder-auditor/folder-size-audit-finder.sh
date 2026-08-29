#!/bin/bash
#
# folder-size-audit-finder.sh
#
# Finder-friendly wrapper around folder-size-audit.sh, meant to be called
# from an Automator Quick Action ("Run Shell Script", Pass input: as
# arguments). It audits the first folder Finder passes in, writes a report
# to the Desktop, and reveals it in Finder.
#
# It is not meant to be run directly from Terminal — use
# folder-size-audit.sh for that.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

TARGET_DIR="${1:-}"
if [ -z "$TARGET_DIR" ] || [ ! -d "$TARGET_DIR" ]; then
    osascript -e 'display alert "Folder Size Audit" message "Select a single folder in Finder, then run this again."'
    exit 1
fi

FOLDER_NAME="$(basename "$TARGET_DIR")"
TIMESTAMP="$(date +%Y-%m-%d_%H%M%S)"
REPORT="$HOME/Desktop/Folder Audit - $FOLDER_NAME - $TIMESTAMP.txt"

"$SCRIPT_DIR/folder-size-audit.sh" "$TARGET_DIR" 25 > "$REPORT" 2>/dev/null

open -R "$REPORT"
open -a TextEdit "$REPORT"
