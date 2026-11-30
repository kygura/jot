package main

import (
	"strings"

	tea "charm.land/bubbletea/v2"
)

// ---------- pane switching: tab / shift+tab in navigation mode ----------

func (m *model) cyclePane(fwd bool) tea.Cmd {
	if fwd {
		return m.switchTab((m.tab + 1) % 3)
	}
	return m.switchTab((m.tab + 2) % 3)
}

// ---------- mouse-resizable dividers ----------

type divider int

const (
	divNone   divider = iota
	divCol            // wide: between Notes and the right column
	divRow            // wide: between Scratchpad and Tasks
	divStackA         // narrow: between Scratchpad and Notes
	divStackB         // narrow: between Notes and Tasks
)

func (m *model) wide() bool { return m.w >= 90 }

// dividerAt reports which divider the shared border cell at (x, y) belongs to.
// Each border is two cells thick (one per pane); either cell grabs it.
func (m *model) dividerAt(x, y int) divider {
	p := m.panes()
	if m.wide() {
		n, s := p[tabNotes], p[tabScratch]
		switch {
		case (x == n.x+n.w-1 || x == s.x) && y >= n.y && y < n.y+n.h:
			return divCol
		case (y == s.y+s.h-1 || y == s.y+s.h) && x >= s.x && !m.onTitle(tabTasks, x, y):
			return divRow
		}
		return divNone
	}
	s, n := p[tabScratch], p[tabNotes]
	switch {
	case (y == s.y+s.h-1 || y == n.y) && !m.onTitle(tabNotes, x, y):
		return divStackA
	case (y == n.y+n.h-1 || y == n.y+n.h) && !m.onTitle(tabTasks, x, y):
		return divStackB
	}
	return divNone
}

// onTitle keeps a pane's title clickable for focus rather than grabbing the divider.
func (m *model) onTitle(pane, x, y int) bool {
	r := m.panes()[pane]
	return y == r.y && x >= r.x && x < r.x+2+len([]rune(m.windowTitle(pane)))+2
}

// dragTo moves the active divider so the border lands under (x, y).
func (m *model) dragTo(x, y int) {
	H, top, L := float64(m.bodyH()), 1, &m.data.Layout
	switch m.drag {
	case divCol:
		L.NotesW = float64(x+1) / float64(m.w)
	case divRow:
		s := m.panes()[tabScratch]
		L.ScratchH = float64(y-s.y+1) / H
	case divStackA:
		L.StackA = float64(y-top+1) / H
	case divStackB:
		n := m.panes()[tabNotes]
		L.StackB = float64(y-n.y+1) / H
	}
	m.layout()
}

// split converts a stored fraction into rows/cols, falling back to def and
// clamping so neither side shrinks below lo cells.
func split(frac, def float64, total, lo, hi int) int {
	if frac <= 0 {
		frac = def
	}
	return max(lo, min(int(frac*float64(total)+0.5), hi))
}

// ---------- editor: tab indentation ----------

const indentUnit = "  " // two spaces: what markdown needs to nest list items and tasks

// indent shifts the current line (or every selected line) right (+1) or left (-1).
func (m *model) indent(dir int) {
	first, last := m.editor.Line(), m.editor.Line()
	if s, e, ok := m.editor.Selection(); ok && m.editor.HasSelection() {
		first, last = s.Row, e.Row
	}
	row, col := m.editor.Line(), m.editor.Column()
	lines := strings.Split(m.editor.Value(), "\n")
	shift := 0
	for i := first; i <= last && i < len(lines); i++ {
		before := len(lines[i])
		if dir > 0 {
			lines[i] = indentUnit + lines[i]
		} else {
			lines[i] = strings.TrimPrefix(lines[i], "\t")
			for j := 0; j < len(indentUnit) && strings.HasPrefix(lines[i], " "); j++ {
				lines[i] = lines[i][1:]
			}
		}
		if i == row {
			shift = len(lines[i]) - before
		}
	}
	m.editor.SetValue(strings.Join(lines, "\n"))
	m.cursorTo(row, max(0, col+shift))
	m.setBody(m.editor.Value())
}

// cursorTo puts the editor cursor at a logical (row, col). CursorDown moves by
// visual row (soft wraps), so step until the logical line matches.
func (m *model) cursorTo(row, col int) {
	m.editor.MoveToBegin()
	for i := 0; m.editor.Line() < row && i < 1<<16; i++ { // CursorDown always advances ≥1 visual row
		m.editor.CursorDown()
	}
	m.editor.SetCursorColumn(col)
}
