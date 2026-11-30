package main

import (
	"path/filepath"
	"strings"
	"testing"

	tea "charm.land/bubbletea/v2"
)

func key(s string) tea.KeyPressMsg {
	switch s {
	case "esc":
		return tea.KeyPressMsg{Code: tea.KeyEscape}
	case "enter":
		return tea.KeyPressMsg{Code: tea.KeyEnter}
	case "tab":
		return tea.KeyPressMsg{Code: tea.KeyTab}
	case "shift+tab":
		return tea.KeyPressMsg{Code: tea.KeyTab, Mod: tea.ModShift}
	case "space":
		return tea.KeyPressMsg{Code: tea.KeySpace, Text: " "}
	}
	return tea.KeyPressMsg{Code: rune(s[0]), Text: s}
}

func newTestModel(t *testing.T, d Data) (*model, func(...tea.Msg)) {
	m := newModel(filepath.Join(t.TempDir(), "jot.json"), d)
	m.Update(tea.WindowSizeMsg{Width: 120, Height: 40})
	return m, func(msgs ...tea.Msg) {
		for _, msg := range msgs {
			m.Update(msg)
		}
	}
}

func TestFlowPersists(t *testing.T) {
	m, send := newTestModel(t, Data{})

	// scratchpad opens in edit mode; typing autosaves
	send(key("h"), key("i"), key("esc"))
	// notes: new note via paste, then a typed note
	send(key("tab"), tea.PasteMsg{Content: "# Pasted\nbody"}, key("n"), key("x"), key("esc"))
	// tasks: typed tasks land in the "Tasks" note; toggle the first, delete the second
	send(key("tab"), key("n"), tea.PasteMsg{Content: "buy milk"}, key("enter"),
		tea.PasteMsg{Content: "a\n\nb"}, key("g"), key("space"), key("G"), key("d"), key("y"))

	d, err := load(m.path)
	if err != nil {
		t.Fatal(err)
	}
	if d.Scratch != "hi" {
		t.Errorf("scratch = %q", d.Scratch)
	}
	var inbox string
	for _, n := range d.Notes {
		if title(n.Body) == inboxTitle {
			inbox = n.Body
		}
	}
	if want := "# Tasks\n- [x] buy milk\n- [ ] a"; inbox != want {
		t.Errorf("inbox note = %q, want %q (all notes: %+v)", inbox, want, d.Notes)
	}
	if len(d.Tasks) != 0 {
		t.Errorf("legacy task list should stay empty, got %+v", d.Tasks)
	}
}

// Notes and tasks are one primitive: checkbox lines in any note are tasks,
// and acting on a task rewrites that exact line.
func TestTasksAreNoteLines(t *testing.T) {
	m, send := newTestModel(t, Data{
		Scratch: "- [ ] from scratch",
		Notes: []Note{
			{Body: "# Trip\nPack:\n- [ ] passport\n  - [x] socks\ntext - [ ] not a task"},
			{Body: "# Work\n* [ ] ship jot"},
		},
	})
	send(key("esc"), key("tab"), key("tab"))

	var got []string
	for _, tk := range m.tasks() {
		got = append(got, tk.text)
	}
	if strings.Join(got, "|") != "from scratch|passport|socks|ship jot" {
		t.Fatalf("tasks = %q", got)
	}

	send(key("j"), key("space")) // toggle "passport"
	if !strings.Contains(m.data.Notes[0].Body, "- [x] passport") {
		t.Fatalf("toggle didn't rewrite the note line: %q", m.data.Notes[0].Body)
	}
	send(key("j"), key("e"))
	m.input.SetValue("wool socks")
	send(key("enter")) // rename keeps indent and checked state
	if !strings.Contains(m.data.Notes[0].Body, "\n  - [x] wool socks") {
		t.Fatalf("rename: %q", m.data.Notes[0].Body)
	}
	send(key("D"), key("y")) // clear done removes both checked lines, nothing else
	if want := "# Trip\nPack:\ntext - [ ] not a task"; m.data.Notes[0].Body != want {
		t.Fatalf("clear done: %q", m.data.Notes[0].Body)
	}
	send(key("G"), key("enter")) // enter opens the task's note in the editor on its line
	if m.tab != tabNotes || !m.editing || m.noteIdx != 1 || m.editor.Line() != 1 {
		t.Fatalf("open: tab=%d editing=%v note=%d line=%d", m.tab, m.editing, m.noteIdx, m.editor.Line())
	}
}

func TestLegacyTasksMigrate(t *testing.T) {
	d := Data{Tasks: []Task{{Text: "old one", Done: true}, {Text: "old two"}}}
	migrate(&d)
	if len(d.Tasks) != 0 || len(d.Notes) != 1 || d.Notes[0].Body != "# Tasks\n- [x] old one\n- [ ] old two" {
		t.Fatalf("migrate: %+v", d)
	}
}

func TestTilesAndMouse(t *testing.T) {
	m, send := newTestModel(t, Data{Notes: []Note{{Body: "# Tasks\n- [ ] a\n- [ ] b"}}})
	for _, size := range [][2]int{{120, 40}, {80, 30}} { // side-by-side and stacked layouts
		send(tea.WindowSizeMsg{Width: size[0], Height: size[1]})
		p := m.panes()
		for i := range p { // panes never overlap
			for j := i + 1; j < len(p); j++ {
				a, b := p[i], p[j]
				if a.x < b.x+b.w && b.x < a.x+a.w && a.y < b.y+b.h && b.y < a.y+a.h {
					t.Fatalf("%v: panes %d and %d overlap: %v %v", size, i, j, a, b)
				}
			}
		}
	}
	send(key("esc"))

	// clicking the second task's checkbox focuses Tasks and toggles it in the note
	in := m.panes()[tabTasks].inner()
	top, _, _ := m.taskRows(in.h)
	send(tea.MouseClickMsg{X: in.x + 2, Y: in.y + top + 1, Button: tea.MouseLeft})
	if m.tab != tabTasks || m.cur[tabTasks] != 1 || m.data.Notes[0].Body != "# Tasks\n- [ ] a\n- [x] b" {
		t.Fatalf("click: tab=%d cur=%d body=%q", m.tab, m.cur[tabTasks], m.data.Notes[0].Body)
	}

	// clicking the scratchpad focuses it and starts editing
	s := m.panes()[tabScratch].inner()
	send(tea.MouseClickMsg{X: s.x + 1, Y: s.y + 1, Button: tea.MouseLeft})
	if m.tab != tabScratch || !m.editing {
		t.Fatalf("scratch click: tab=%d editing=%v", m.tab, m.editing)
	}
}

func TestDragResizesPanes(t *testing.T) {
	for _, size := range [][2]int{{120, 40}, {80, 40}} {
		m, send := newTestModel(t, Data{})
		send(tea.WindowSizeMsg{Width: size[0], Height: size[1]}, key("esc"))
		p := m.panes()

		// grab the border of the upper/left pane and drag it 5 cells
		var x, y, dx, dy int
		if m.wide() {
			x, y, dx = p[tabNotes].x+p[tabNotes].w-1, p[tabNotes].y+5, -5
		} else {
			x, y, dy = 10, p[tabScratch].y+p[tabScratch].h-1, 5
		}
		send(tea.MouseClickMsg{X: x, Y: y, Button: tea.MouseLeft},
			tea.MouseMotionMsg{X: x + dx, Y: y + dy, Button: tea.MouseLeft},
			tea.MouseReleaseMsg{X: x + dx, Y: y + dy, Button: tea.MouseLeft})

		q := m.panes()
		if m.wide() && (q[tabNotes].w != p[tabNotes].w-5 || q[tabScratch].x != p[tabScratch].x-5) {
			t.Fatalf("col drag: before %v after %v", p, q)
		}
		if !m.wide() && (q[tabScratch].h != p[tabScratch].h+5 || q[tabNotes].y != p[tabNotes].y+5) {
			t.Fatalf("row drag: before %v after %v", p, q)
		}
		if d, _ := load(m.path); d.Layout == (Layout{}) {
			t.Fatalf("layout not persisted")
		}
		send(key("=")) // reset
		if m.panes() != p {
			t.Fatalf("ctrl+w = didn't reset: %v vs %v", m.panes(), p)
		}
	}
}

// esc toggles navigation <-> editing; tab switches panes in navigation and indents while editing.
func TestModesAndTab(t *testing.T) {
	m, send := newTestModel(t, Data{Notes: []Note{{Body: "# N\n- [ ] task"}}})

	// starts editing the scratchpad: tab indents instead of switching
	send(key("a"), key("b"), key("tab"))
	if m.data.Scratch != "  ab" || m.editor.Column() != 4 || m.tab != tabScratch {
		t.Fatalf("indent: scratch=%q col=%d tab=%d", m.data.Scratch, m.editor.Column(), m.tab)
	}
	send(key("tab"), key("shift+tab"))
	if m.data.Scratch != "  ab" {
		t.Fatalf("outdent: %q", m.data.Scratch)
	}

	send(key("esc")) // -> navigation
	if m.editing {
		t.Fatal("esc should leave editing")
	}
	send(key("tab"))
	if m.tab != tabNotes || m.editing {
		t.Fatalf("tab in nav: tab=%d editing=%v", m.tab, m.editing)
	}
	send(key("esc")) // -> editing the selected note
	if !m.editing || m.noteIdx != 0 {
		t.Fatalf("esc in nav should edit the note: editing=%v note=%d", m.editing, m.noteIdx)
	}
	send(key("esc"), key("tab"), key("esc")) // tasks: esc edits the selected task's text
	if m.tab != tabTasks || !m.inputting || m.input.Value() != "task" {
		t.Fatalf("tasks toggle: tab=%d inputting=%v value=%q", m.tab, m.inputting, m.input.Value())
	}
	send(key("tab")) // tab does nothing while editing a task
	if m.tab != tabTasks || !m.inputting {
		t.Fatalf("tab in input: tab=%d inputting=%v", m.tab, m.inputting)
	}
	send(key("esc")) // back to navigation, text kept
	if m.inputting || !strings.Contains(m.data.Notes[0].Body, "- [ ] task") {
		t.Fatalf("esc from input: inputting=%v body=%q", m.inputting, m.data.Notes[0].Body)
	}
	send(key("shift+tab"))
	if m.tab != tabNotes {
		t.Fatalf("shift+tab: tab=%d", m.tab)
	}
}

// The scratchpad and notes share one clipboard primitive; run the same
// cut/paste/copy script against both and expect identical behavior.
func TestClipboardSharedAcrossPanes(t *testing.T) {
	for _, pane := range []string{"scratch", "note"} {
		t.Run(pane, func(t *testing.T) {
			m, send := newTestModel(t, Data{Scratch: "one\ntwo\nthree", Notes: []Note{{Body: "one\ntwo\nthree"}}})
			if pane == "note" {
				send(key("esc"), key("tab"), key("esc"))
			}
			body := func() string {
				if pane == "note" {
					return m.data.Notes[0].Body
				}
				return m.data.Scratch
			}
			m.cursorTo(1, 0)
			m.clipCut()
			if body() != "one\nthree" || m.clip != "two\n" {
				t.Fatalf("cut line: body=%q clip=%q", body(), m.clip)
			}
			m.editor.MoveToBegin()
			m.insert(m.clip)
			if body() != "two\none\nthree" {
				t.Fatalf("paste: body=%q", body())
			}
			m.clipSelectAll()
			m.clipCopy()
			if m.clip != "two\none\nthree" {
				t.Fatalf("copy all: clip=%q", m.clip)
			}
			m.clipSelectAll()
			m.insert("x")
			if body() != "x" {
				t.Fatalf("paste over selection: body=%q", body())
			}
		})
	}
}

func TestRightClickMenu(t *testing.T) {
	m, send := newTestModel(t, Data{Scratch: "hello"})
	send(key("esc"))
	in := m.panes()[tabScratch].inner()
	send(tea.MouseClickMsg{X: in.x, Y: in.y, Button: tea.MouseRight})
	if m.menu == nil || !m.editing {
		t.Fatalf("right-click: menu=%v editing=%v", m.menu, m.editing)
	}
	r := m.menuRect()
	send(tea.MouseClickMsg{X: r.x + 2, Y: r.y + 1 + 3, Button: tea.MouseLeft}) // "Select all"
	send(tea.MouseClickMsg{X: in.x, Y: in.y, Button: tea.MouseRight})
	r = m.menuRect()
	send(tea.MouseClickMsg{X: r.x + 2, Y: r.y + 1 + 1, Button: tea.MouseLeft}) // "Cut"
	if m.menu != nil || m.data.Scratch != "" || m.clip != "hello" {
		t.Fatalf("menu cut: menu=%v scratch=%q clip=%q", m.menu, m.data.Scratch, m.clip)
	}
}
