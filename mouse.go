package main

import tea "charm.land/bubbletea/v2"

// handleMouse: click focuses a pane and acts on what's under the pointer,
// drag selects text in the editor, and the wheel scrolls the pane under it.
func (m *model) handleMouse(msg tea.MouseMsg) tea.Cmd {
	if m.confirm != "" {
		return nil // modal: keyboard answers the dialog
	}
	mo := msg.Mouse()
	er := m.editorRect()

	if m.menu != nil {
		if c, ok := msg.(tea.MouseClickMsg); ok {
			r := m.menuRect()
			if row := c.Y - r.y - 1; r.contains(c.X, c.Y) && row >= 0 && row < len(clipActions) {
				return m.runMenu(row)
			}
			m.menu = nil // click outside closes the menu
		}
		if mm, ok := msg.(tea.MouseMotionMsg); ok { // hover highlights
			if r := m.menuRect(); r.contains(mm.X, mm.Y) && mm.Y-r.y-1 >= 0 && mm.Y-r.y-1 < len(clipActions) {
				m.menu.sel = mm.Y - r.y - 1
			}
		}
		return nil
	}

	// border drag: resize panes
	if m.drag != divNone {
		switch msg.(type) {
		case tea.MouseMotionMsg:
			m.dragTo(mo.X, mo.Y)
		case tea.MouseReleaseMsg:
			m.drag = divNone
			m.persist()
		}
		return nil
	}
	if c, ok := msg.(tea.MouseClickMsg); ok && c.Button == tea.MouseLeft {
		if d := m.dividerAt(c.X, c.Y); d != divNone {
			m.drag = d
			return nil
		}
	}

	switch msg.(type) {
	case tea.MouseMotionMsg:
		if m.editing && mo.Button == tea.MouseLeft {
			m.editor.ExtendSelection(mo.X-er.x, mo.Y-er.y)
		}
		return nil
	case tea.MouseReleaseMsg:
		if m.editing {
			m.editor.EndSelection()
		}
		return nil
	}

	pane := -1
	for i, r := range m.panes() {
		if r.contains(mo.X, mo.Y) {
			pane = i
		}
	}
	if pane < 0 {
		return nil
	}
	in := m.panes()[pane].inner()
	row, col := mo.Y-in.y, mo.X-in.x

	if _, ok := msg.(tea.MouseWheelMsg); ok {
		m.wheel(pane, mo.Button == tea.MouseWheelUp, col, in)
		return nil
	}
	if mo.Button == tea.MouseRight {
		return m.rightClick(pane, mo.X, mo.Y)
	}
	if mo.Button != tea.MouseLeft {
		return nil
	}

	// click inside the active editor: place cursor / start drag selection
	if m.editing && pane == m.tab && er.contains(mo.X, mo.Y) {
		m.editor.BeginSelection(mo.X-er.x, mo.Y-er.y)
		return nil
	}

	var cmd tea.Cmd
	if pane != m.tab {
		cmd = m.switchTab(pane)
	} else if m.editing {
		m.stopEditing() // clicked outside the editor, e.g. the notes list
	}
	if row < 0 || row >= in.h {
		return cmd // border click just focuses
	}

	switch pane {
	case tabScratch:
		return m.startEditing(-1)
	case tabNotes:
		lw, pw := m.notesSplit(in.w)
		if pw > 0 && col >= lw+3 && len(m.data.Notes) > 0 {
			return m.startEditing(m.cur[tabNotes]) // click the preview to edit
		}
		start, _ := window(len(m.data.Notes), m.cur[tabNotes], in.h/2)
		if i := start + row/2; i < len(m.data.Notes) {
			if i == m.cur[tabNotes] {
				return m.startEditing(i) // click the selected note again to edit
			}
			m.cur[tabNotes], m.scroll[tabNotes] = i, 0
		}
	case tabTasks:
		top, start, end := m.taskRows(in.h)
		if i := start + row - top; row >= top && i < end {
			if col <= 3 || i == m.cur[tabTasks] { // checkbox, or the selected row again
				m.toggleTask(m.tasks()[i])
			}
			m.cur[tabTasks] = i
		}
	}
	return cmd
}

func (m *model) wheel(pane int, up bool, col int, in rect) {
	d := 1
	if up {
		d = -1
	}
	switch {
	case m.editing && pane == m.tab:
		if up {
			m.editor.CursorUp()
		} else {
			m.editor.CursorDown()
		}
	case pane == tabScratch:
		m.scroll[tabScratch] += d * 3
	case pane == tabNotes:
		if lw, pw := m.notesSplit(in.w); pw > 0 && col >= lw+3 {
			m.scroll[tabNotes] += d * 3 // scroll the preview
		} else if n := len(m.data.Notes); n > 0 {
			m.cur[tabNotes], m.scroll[tabNotes] = clamp(m.cur[tabNotes]+d, n), 0
		}
	case pane == tabTasks:
		if n := len(m.tasks()); n > 0 {
			m.cur[tabTasks] = clamp(m.cur[tabTasks]+d, n)
		}
	}
}

// rightClick opens the clipboard menu on the scratchpad or a note, entering
// edit mode first so the menu always acts on the shared editor.
func (m *model) rightClick(pane, x, y int) tea.Cmd {
	if pane == tabTasks || (pane == tabNotes && len(m.data.Notes) == 0) {
		return nil
	}
	var cmd tea.Cmd
	if !m.editing || pane != m.tab {
		cmd = m.switchTab(pane)
		idx := -1
		if pane == tabNotes {
			idx = m.cur[tabNotes]
		}
		cmd = tea.Batch(cmd, m.startEditing(idx))
	}
	// keep an existing selection (right-click on it to copy/cut); otherwise move the cursor there
	if er := m.editorRect(); !m.editor.HasSelection() && er.contains(x, y) {
		m.editor.BeginSelection(x-er.x, y-er.y)
		m.editor.EndSelection()
	}
	m.menu = &ctxMenu{x: x, y: y}
	return cmd
}
