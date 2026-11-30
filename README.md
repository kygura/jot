# jot

A terminal scratchpad, notes and task manager built with [Bubble Tea](https://charm.land), Lip Gloss and Glamour.

- **Scratchpad, Notes, Tasks** in tiled, mouse-resizable panes
- Markdown rendering with syntax-highlighted code blocks
- Tasks are `- [ ]` checkbox lines inside any note; the Tasks pane lists them all
- Shared copy/cut/paste (keyboard or right-click menu)

## Install

```sh
go install github.com/kygura/jot@latest
```

## Keys

| | Navigation (`NAV`) | Editing (`EDIT`) |
|---|---|---|
| `esc` | edit focused pane | back to navigation |
| `tab` / `shift+tab` | next / previous pane | indent / outdent |
| `ctrl+c` `ctrl+x` `ctrl+v` | | copy / cut / paste |

Tasks pane: `n` add, `space` toggle, `e` rename, `d` delete, `D` clear done. `=` resets pane sizes. `ctrl+q` quits.

Data lives in `~/.local/share/jot/jot.json` (override with `JOT_FILE`).
