package main

import (
	"fmt"
	"os/exec"
	"strings"

	tea "charm.land/bubbletea/v2"
	"charm.land/lipgloss/v2"
	"github.com/atotto/clipboard"
)

// One clipboard primitive for every text surface. The scratchpad and notes
// share the same editor, so Copy/Cut/Paste/Select all are defined once here
// and reached by keyboard, the right-click menu, or the menu's shortcuts.
//
// With no selection, copy and cut act on the whole current line (like most
// code editors), so a quick ctrl+x / ctrl+v moves lines around.

type clipAction struct {
	label, keys string
	run         func(*model) tea.Cmd
}

var clipActions = []clipAction{
	{"Copy", "ctrl+c", (*model).clipCopy},
	{"Cut", "ctrl+x", (*model).clipCut},
	{"Paste", "ctrl+v", (*model).clipPaste},
	{"Select all", "ctrl+a", (*model).clipSelectAll},
}

// clipKey runs the action bound to k while editing.
func (m *model) clipKey(k string) (tea.Cmd, bool) {
	switch k {
	case "ctrl+c", "ctrl+shift+c", "ctrl+y", "ctrl+insert":
		return m.clipCopy(), true
	case "ctrl+x", "shift+delete":
		return m.clipCut(), true
	case "ctrl+v", "shift+insert":
		return m.clipPaste(), true
	case "ctrl+a":
		return m.clipSelectAll(), true
	}
	return nil, false
}

// target is what copy/cut act on: the selection, or the current line plus its newline.
func (m *model) target() (text string, isLine bool) {
	if m.editor.HasSelection() {
		return m.editor.SelectedText(), false
	}
	lines := strings.Split(m.editor.Value(), "\n")
	return lines[min(m.editor.Line(), len(lines)-1)] + "\n", true
}

func (m *model) clipCopy() tea.Cmd {
	text, isLine := m.target()
	m.clip = text
	cmd := m.copyText(text)
	if isLine {
		m.status = "copied line"
	}
	return cmd
}

func (m *model) clipCut() tea.Cmd {
	text, isLine := m.target()
	if strings.TrimSpace(text) == "" && isLine && m.editor.LineCount() <= 1 {
		m.status = "nothing to cut"
		return nil
	}
	m.clip = text
	cmd := m.copyText(text)
	if isLine {
		m.deleteLine(m.editor.Line())
		m.status = "cut line"
	} else {
		m.editor.DeleteSelection()
		m.status = fmt.Sprintf("cut %d chars", len([]rune(text)))
	}
	m.setBody(m.editor.Value())
	return cmd
}

func (m *model) deleteLine(row int) {
	lines := strings.Split(m.editor.Value(), "\n")
	lines = append(lines[:row], lines[row+1:]...)
	m.editor.SetValue(strings.Join(lines, "\n"))
	m.cursorTo(min(row, len(lines)-1), 0)
}

type clipPasteMsg struct{ text string }

// clipPaste reads the system clipboard off the UI thread; falls back to jot's
// own register when no clipboard tool is reachable (e.g. bare WSL).
func (m *model) clipPaste() tea.Cmd {
	register := m.clip
	return func() tea.Msg {
		if s, err := readClipboard(); err == nil && s != "" {
			return clipPasteMsg{s}
		}
		return clipPasteMsg{register}
	}
}

func readClipboard() (string, error) {
	if s, err := clipboard.ReadAll(); err == nil {
		return s, nil
	}
	// WSL: no xclip/wl-paste, but the Windows clipboard is one exec away.
	if _, err := exec.LookPath("powershell.exe"); err != nil {
		return "", err
	}
	out, err := exec.Command("powershell.exe", "-NoProfile", "-Command", "Get-Clipboard -Raw").Output()
	s := strings.ReplaceAll(string(out), "\r\n", "\n")
	return strings.TrimSuffix(s, "\n"), err
}

// insert replaces the selection (if any) with text; used by paste.
func (m *model) insert(text string) {
	if !m.editing || text == "" {
		m.status = "clipboard is empty"
		return
	}
	m.editor.DeleteSelection()
	m.editor.InsertString(text)
	m.setBody(m.editor.Value())
	m.status = fmt.Sprintf("pasted %d chars", len([]rune(text)))
}

func (m *model) clipSelectAll() tea.Cmd {
	m.editor.SelectAll()
	return nil
}

// ---------- right-click context menu ----------

type ctxMenu struct{ x, y, sel int }

func (m *model) menuRect() rect {
	w, h := lipgloss.Size(m.menuView())
	x := min(m.menu.x, m.w-w)
	y := min(m.menu.y, m.h-h)
	return rect{max(0, x), max(0, y), w, h}
}

func (m *model) menuView() string {
	t := m.th
	var rows []string
	for i, a := range clipActions {
		label := m.st().Width(12).Render(a.label)
		keys := m.st().Foreground(t.muted).Render(a.keys)
		row := m.st().Padding(0, 1).Foreground(t.fg)
		if i == m.menu.sel {
			row = row.Background(t.accent).Foreground(t.onAccent).Bold(true)
			keys = m.st().Foreground(t.onAccent).Background(t.accent).Render(a.keys)
		}
		rows = append(rows, row.Render(label+keys))
	}
	return m.st().Border(lipgloss.RoundedBorder()).BorderForeground(t.accent2).
		Render(strings.Join(rows, "\n"))
}

// menuKey handles keyboard navigation while the menu is open.
func (m *model) menuKey(k string) tea.Cmd {
	switch k {
	case "up", "k", "shift+tab":
		m.menu.sel = (m.menu.sel + len(clipActions) - 1) % len(clipActions)
	case "down", "j", "tab":
		m.menu.sel = (m.menu.sel + 1) % len(clipActions)
	case "enter", "space":
		return m.runMenu(m.menu.sel)
	case "c", "x", "v", "a":
		return m.runMenu(strings.Index("cxva", k))
	default:
		if cmd, ok := m.clipKey(k); ok {
			m.menu = nil
			return cmd
		}
		m.menu = nil // esc or anything else closes it
	}
	return nil
}

func (m *model) runMenu(i int) tea.Cmd {
	m.menu = nil
	return clipActions[i].run(m)
}
