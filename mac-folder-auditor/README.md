# Mac Folder Size Auditor

Scans a folder and every subfolder inside it, then lists the top 25 largest
files (largest first). Written for macOS (uses BSD `stat`).

## Files

- `folder-size-audit.sh` — the auditor. Run it from Terminal.
- `folder-size-audit-finder.sh` — wrapper for a Finder Quick Action; writes
  the report to your Desktop and opens it, instead of printing to a terminal.

## Option A: Run from Terminal

```bash
chmod +x folder-size-audit.sh   # first time only
./folder-size-audit.sh ~/Downloads
```

Optional second argument changes how many files are listed (default 25):

```bash
./folder-size-audit.sh ~/Downloads 10
```

If a folder has fewer files than the requested count, it lists all of them.

## Option B: Add it as a Finder right-click Quick Action

This lets you right-click any folder in Finder and run the audit without
opening Terminal.

1. Open **Automator** → **File** → **New** → **Quick Action**.
2. Set **Workflow receives current**: `folders` in **Finder**.
3. Add a **Run Shell Script** action.
4. Set **Pass input**: `as arguments`.
5. Paste this into the script box (edit the path to match where you saved
   this folder):

   ```bash
   /path/to/mac-folder-auditor/folder-size-audit-finder.sh "$1"
   ```

6. Save the Quick Action, e.g. as "Audit Folder Size".
7. In Finder, right-click any folder → **Quick Actions** → **Audit Folder
   Size**. A text report is saved to your Desktop and opened automatically,
   and the report file is revealed/selected in Finder.

## Output format

```
Top 25 of 8,412 files in "/Users/you/Downloads" by size:

#    SIZE       PATH
---  ----       ----
1    4.2 GB     /Users/you/Downloads/old-backup.dmg
2    1.1 GB     /Users/you/Downloads/video.mov
...
```
