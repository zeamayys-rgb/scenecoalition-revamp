# Handoff: Claude Code Context Picker on this site (localhost:3000)

Notes from a session in the NbS Tool V3.0 window, for continuing the analysis here.
This is about a VS Code extension, not this website's code. Don't change the site to fix it.

## The extension

- **Claude Code Context Picker** `ShadiAbuHilal.claude-code-context-picker` v1.0.3 (MIT)
- Installed at `~/.vscode/extensions/shadiabuhilal.claude-code-context-picker-1.0.3/`
- It opens pages in a VS Code panel through its own local proxy (`http://127.0.0.1:<random port>/proxy?url=…`)
  and injects `out/picker-script.js` into every page. Picked elements are saved as
  `.claude-ctx/sel/el-N.md` in the open workspace, then @-mentioned into the Claude Code chat.
- Message path: page (`picker-script.js`, `PARENT.postMessage`) → panel webview
  (panel script inside `out/extension.js`, `window.addEventListener('message'…)`) → extension host
  (`_BrowserPanel.onMessage` in `out/extension.js`) → `onBrowserSelection` → `handlePillAdd`
  (writes the .md file) → `handleSendOne` (inserts the @mention into Claude Code).

## Local patches already applied (lost if the extension updates past 1.0.3)

Originals are backed up as `out/extension.js.orig` and `out/picker-script.js.orig`.
To undo everything: copy both `.orig` files back, then run **Developer: Reload Window**.

1. **Zoom dropdown** (50–125%) left of the ⚙ in the picker toolbar. Scales the page iframe.
   Marked `/* local patch: page zoom */` in `extension.js`.
2. **Copy text.** The page can't reach the system clipboard from inside a VS Code webview, so copies go
   page → panel → extension host → `vscode.env.clipboard.writeText`. Message type `cccp-copy`.
   - `Cmd C` copies the selected text.
   - Right-click menu: **Copy** (when text is selected), **Copy element text**, **Copy selector**.
   - The picker status line shows "Copied to clipboard". VS Code's status bar shows
     "Context Picker: copied N characters".
3. **Option + right-click copies the element's CSS selector** (the same selector the picker
   uses, via `cssPath()`), with no menu. Marked `/* local patch: Option+right-click … */`
   in `picker-script.js`. This is new and hasn't been tested in VS Code yet.

All patches are marked `local patch` in the code. After editing the extension files, run
**Developer: Reload Window** so they take effect.

## The open problem: picks on localhost:3000 never reach Claude Code

- Picking on `http://localhost:8765` (NbS prototype window) works.
- Picking on `http://localhost:3000` (this site) sends nothing to Claude Code.

What has been ruled out:
- **The page side works.** The extension's proxy was run outside VS Code and `localhost:3000` was loaded
  through it in Chrome. With picking on, clicking the hero headline sent a correct
  `context-picker-element-selected` message (selector
  `html > body > main > section:nth-of-type(1) > div:nth-of-type(2) > h1 > span:nth-of-type(1)`).
- **The site doesn't block anything.** It has no right-click handler, and no CSP or X-Frame-Options header.
- **The extensions are enabled here.** Claude Code and the Context Picker are installed and not disabled for this
  workspace. This window's folder is `~/Documents/ChatGPT/SCeNe Website`.

Clues:
- **No picks have been saved here recently.** The newest file in `.claude-ctx/sel/` is `el-23.md` from 22 Nov.
  So the failure is at or before `handlePillAdd` (writing the .md), in the extension host.
- **The dev server is running from a folder that no longer exists.** It started at 20:49 on 27 Nov in
  `~/Documents/ChatGPT/SCeNe`, which was renamed a minute later. Restart it from this folder
  (`npm run dev`) before testing.
- **Another extension does a similar job:** `yangyangleelee.claude-code-context-add` 1.0.0. Possible clash:
  try **Disable (Workspace)** on it.
- The Context Picker has no output channel. Errors only appear as VS Code notifications
  (bell icon, bottom right): "Failed to save context pill", "No workspace open — …",
  "Could not insert into Claude Code chat — …".

## Next steps

1. Restart the dev server from this folder, then reload this window.
2. Open the picker (`Cmd Option Shift B`) on `http://localhost:3000` and pick an element.
3. Record: the picker's own status line text, any new notification under the bell, and
   whether a new file appears in `.claude-ctx/sel/`.
4. If nothing shows anywhere, open **Developer: Open Webview Developer Tools** and check the panel's
   console while picking. That shows whether the panel receives the message and posts `pill-add`.
