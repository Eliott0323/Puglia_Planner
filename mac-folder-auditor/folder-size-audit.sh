#!/bin/bash
#
# folder-size-audit.sh
#
# Recursively scans a folder (and all of its subfolders) and prints the
# top N largest files it finds, largest first.
#
# Usage:
#   ./folder-size-audit.sh [folder] [count]
#
#   folder  Path to audit. Defaults to the current directory.
#   count   How many files to list. Defaults to 25.
#
# Examples:
#   ./folder-size-audit.sh ~/Downloads
#   ./folder-size-audit.sh ~/Documents 10

set -euo pipefail

TARGET_DIR="${1:-.}"
TOP_COUNT="${2:-25}"

if [ ! -d "$TARGET_DIR" ]; then
    echo "Error: '$TARGET_DIR' is not a folder." >&2
    exit 1
fi

# Resolve to an absolute path so the report is unambiguous.
TARGET_DIR="$(cd "$TARGET_DIR" && pwd)"

human_size() {
    # Converts a byte count into a human-readable string (KB/MB/GB/TB).
    local bytes=$1
    awk -v b="$bytes" 'BEGIN {
        split("B KB MB GB TB", units, " ")
        u = 1
        val = b
        while (val >= 1024 && u < 5) {
            val /= 1024
            u++
        }
        if (units[u] == "B")
            printf "%d %s", val, units[u]
        else
            printf "%.1f %s", val, units[u]
    }'
}

echo "Scanning \"$TARGET_DIR\" ..." >&2

# Collect every regular file's size (bytes) and path into a temp file, one
# "size<TAB>path" line per file. Filenames come through -print0 / read -d ''
# so spaces and other odd characters in names are handled correctly.
ALL_SIZES="$(mktemp)"
trap 'rm -f "$ALL_SIZES"' EXIT

while IFS= read -r -d '' f; do
    size="$(stat -f '%z' "$f")"
    printf '%s\t%s\n' "$size" "$f" >> "$ALL_SIZES"
done < <(find "$TARGET_DIR" -type f -print0)

TOTAL_FILES=$(wc -l < "$ALL_SIZES" | tr -d ' ')

if [ "$TOTAL_FILES" -eq 0 ]; then
    echo "No files found in \"$TARGET_DIR\"."
    exit 0
fi

RESULTS="$(sort -t $'\t' -k1,1 -rn "$ALL_SIZES" | head -n "$TOP_COUNT")"
LISTED=$(printf '%s\n' "$RESULTS" | wc -l | tr -d ' ')

echo ""
echo "Top $LISTED of $TOTAL_FILES files in \"$TARGET_DIR\" by size:"
echo ""
printf "%-4s %-10s %s\n" "#" "SIZE" "PATH"
printf "%-4s %-10s %s\n" "---" "----" "----"

RANK=1
while IFS=$'\t' read -r bytes path; do
    printf "%-4s %-10s %s\n" "$RANK" "$(human_size "$bytes")" "$path"
    RANK=$((RANK + 1))
done <<< "$RESULTS"
