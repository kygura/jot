// jot: a terminal scratchpad, notes and task manager.
package main

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"time"

	"charm.land/bubbles/v2/textarea"
	"charm.land/bubbles/v2/textinput"
	tea "charm.land/bubbletea/v2"
	"github.com/atotto/clipboard"
)

// ---------- storage ----------

type Note struct {
	Body    string    `json:"body"`
	Updated time.Time `json:"updated"`
}

// Task is the legacy (≤ v3) standalone task record, kept only to migrate old files.
type Task struct {
	Text string `json:"text"`
	Done bool   `json:"done"`
}

type Data struct {
	Scratch string `json:"scratch"`
	Notes   []Note `json:"notes"`
	Tasks   []Task `json:"tasks,omitempty"`
	Layout  Layout `json:"layout"`
}

// Layout holds the mouse-resizable pane proportions (0 = default).
type Layout struct {
	NotesW   float64 `json:"notes_w,omitempty"`   // wide: notes column width
	ScratchH float64 `json:"scratch_h,omitempty"` // wide: scratchpad share of the right column
	StackA   float64 `json:"stack_a,omitempty"`   // narrow: scratchpad height
	StackB   float64 `json:"stack_b,omitempty"`   // narrow: notes height
}

func dataPath() string {
	if p := os.Getenv("JOT_FILE"); p != "" {
		return p
	}
	dir := os.Getenv("XDG_DATA_HOME")
	if dir == "" {
		home, _ := os.UserHomeDir()
		dir = filepath.Join(home, ".local", "share")
	}
	return filepath.Join(dir, "jot", "jot.json")
}

func load(path string) (Data, error) {
	var d Data
	b, err := os.ReadFile(path)
	if os.IsNotExist(err) {
		return d, nil
	}
	if err != nil {
		return d, err
	}
	err = json.Unmarshal(b, &d)
	migrate(&d)
	return d, err
}

// save writes atomically (temp file + rename) so a crash never leaves a half-written file.
func save(path string, d Data) error {
	if err := os.MkdirAll(filepath.Dir(path), 0o700); err != nil {
		return err
	}
	b, err := json.MarshalIndent(d, "", "  ")
	if err != nil {
		return err
	}
	tmp := path + ".tmp"
	if err := os.WriteFile(tmp, b, 0o600); err != nil {
		return err
	}
	return os.Rename(tmp, path)
}

func title(body string) string {
	for _, l := range strings.Split(body, "\n") {
		if l = strings.TrimSpace(strings.TrimLeft(l, "# ")); l != "" {
			return l
		}
	}
	return "(empty)"
}

// ---------- model ----------

const (
	tabScratch = iota
	tabNotes
	tabTasks
)

var tabNames = []string{"Scratch", "Notes", "Tasks"}

type model struct {
	th     theme
	scroll [3]int   // scroll offset of rendered markdown per pane
	clip   string   // jot's own clipboard register (fallback when the system one is unreachable)
	menu   *ctxMenu // right-click clipboard menu, nil when closed
	md     mdCache
	path   string
	data   Data
	tab    int
	cur    [3]int // cursor per tab
	drag   divider

	editor  textarea.Model
	editing bool
	noteIdx int // note being edited; -1 = scratch
	changed bool

	input     textinput.Model
	inputting bool
	taskIdx   int // task being edited; -1 = new

	confirm   string
	onConfirm func()
	status    string
	w, h      int
}

func newModel(path string, d Data) *model {
	ed := textarea.New()
	ed.ShowLineNumbers = false
	ed.Prompt = ""
	ed.CharLimit = 0
	ed.MaxHeight = 0
	ed.MaxWidth = 0
	// clipboard keys are handled by clip.go so both panes share one implementation
	ed.KeyMap.LineStart.SetKeys("home")
	ed.KeyMap.Paste.SetEnabled(false)
	ed.KeyMap.CopySelection.SetEnabled(false)
	ed.KeyMap.SelectAll.SetKeys("ctrl+a")
	in := textinput.New()
	in.Prompt = "＋ "
	in.Placeholder = "What needs doing?"
	m := &model{path: path, data: d, editor: ed, input: in, w: 80, h: 24}
	m.applyTheme(true) // assume dark until the terminal reports its background
	m.startEditing(-1) // open straight into the scratchpad
	return m
}

func (m *model) Init() tea.Cmd { return tea.Batch(textarea.Blink, tea.RequestBackgroundColor) }

func (m *model) persist() {
	if err := save(m.path, m.data); err != nil {
		m.status = "save failed: " + err.Error()
	}
}

func (m *model) startEditing(idx int) tea.Cmd {
	m.noteIdx, m.editing, m.changed = idx, true, false
	m.layout()
	if idx < 0 {
		m.editor.SetValue(m.data.Scratch)
	} else {
		m.editor.SetValue(m.data.Notes[idx].Body)
	}
	return m.editor.Focus()
}

func (m *model) stopEditing() {
	m.editing = false
	m.editor.Blur()
	if m.noteIdx < 0 {
		return
	}
	if strings.TrimSpace(m.data.Notes[m.noteIdx].Body) == "" {
		m.data.Notes = append(m.data.Notes[:m.noteIdx], m.data.Notes[m.noteIdx+1:]...)
		m.cur[tabNotes] = clamp(m.cur[tabNotes], len(m.data.Notes))
	} else if m.changed {
		sort.SliceStable(m.data.Notes, func(i, j int) bool { return m.data.Notes[i].Updated.After(m.data.Notes[j].Updated) })
		m.cur[tabNotes] = 0
	}
	m.persist()
}

func (m *model) setBody(v string) {
	m.changed = true
	if m.noteIdx < 0 {
		m.data.Scratch = v
	} else {
		m.data.Notes[m.noteIdx] = Note{Body: v, Updated: time.Now()}
	}
	m.persist() // ponytail: full rewrite per keystroke; fine for KB-sized files, debounce if it grows to MBs
}

func (m *model) switchTab(t int) tea.Cmd {
	if m.editing {
		m.stopEditing()
	}
	if m.inputting {
		m.commitInput() // leaving the pane keeps the typed task (esc is the way to discard)
	}
	m.tab = t
	m.layout()
	return nil
}

func (m *model) startInput(idx int) tea.Cmd {
	m.taskIdx, m.inputting = idx, true
	m.input.SetValue("")
	if idx >= 0 {
		m.input.SetValue(m.tasks()[idx].text)
	}
	m.input.CursorEnd()
	return m.input.Focus()
}

func (m *model) commitInput() {
	m.inputting = false
	m.input.Blur()
	text := strings.TrimSpace(m.input.Value())
	if text == "" {
		return
	}
	if ts := m.tasks(); m.taskIdx >= 0 && m.taskIdx < len(ts) {
		m.renameTask(ts[m.taskIdx], text)
	} else {
		m.cur[tabTasks] = m.addTask(text)
	}
}

// editFocused enters editing mode for the focused pane: the scratchpad, the
// selected note (a new one if there are none), or the selected task's text.
func (m *model) editFocused() tea.Cmd {
	switch m.tab {
	case tabNotes:
		if len(m.data.Notes) == 0 {
			m.data.Notes = []Note{{Updated: time.Now()}}
			m.cur[tabNotes] = 0
		}
		return m.startEditing(m.cur[tabNotes])
	case tabTasks:
		if len(m.tasks()) == 0 {
			return m.startInput(-1)
		}
		return m.startInput(m.cur[tabTasks])
	}
	return m.startEditing(-1)
}

// openTask jumps to a task's source note in the editor, cursor on its line.
func (m *model) openTask(t taskRef) tea.Cmd {
	pane := tabNotes
	if t.note < 0 {
		pane = tabScratch
	} else {
		m.cur[tabNotes] = t.note
	}
	m.switchTab(pane)
	cmd := m.startEditing(t.note)
	m.cursorTo(t.line, len(strings.Split(m.editor.Value(), "\n")[t.line]))
	return cmd
}

func (m *model) copyText(text string) tea.Cmd {
	if text == "" {
		m.status = "nothing to copy"
		return nil
	}
	m.status = fmt.Sprintf("copied %d chars", len([]rune(text)))
	// OSC52 works over SSH/WSL/tmux; the native clipboard covers terminals without OSC52.
	return tea.Batch(tea.SetClipboard(text), func() tea.Msg { _ = clipboard.WriteAll(text); return nil })
}

func (m *model) currentText() string {
	switch {
	case m.editing && m.editor.HasSelection():
		return m.editor.SelectedText()
	case m.editing:
		return m.editor.Value()
	case m.inputting:
		return m.input.Value()
	case m.tab == tabNotes && len(m.data.Notes) > 0:
		return m.data.Notes[m.cur[tabNotes]].Body
	case m.tab == tabTasks && len(m.tasks()) > 0:
		return m.tasks()[m.cur[tabTasks]].text
	}
	return ""
}

// paste outside an editor: creates a note, or one task per line.
func (m *model) pasteInList(s string) {
	switch m.tab {
	case tabNotes:
		if strings.TrimSpace(s) == "" {
			return
		}
		m.data.Notes = append([]Note{{Body: s, Updated: time.Now()}}, m.data.Notes...)
		m.cur[tabNotes] = 0
		m.status = "pasted as new note"
	case tabTasks:
		n := 0
		for _, l := range strings.Split(s, "\n") {
			if l = strings.TrimSpace(l); l != "" {
				m.cur[tabTasks] = m.addTask(l)
				n++
			}
		}
		m.status = fmt.Sprintf("added %d task(s) to %q", n, inboxTitle)
		return
	}
	m.persist()
}

func clamp(i, n int) int { return max(0, min(i, n-1)) }

func (m *model) ask(q string, f func()) { m.confirm, m.onConfirm = q, f }

func (m *model) Update(msg tea.Msg) (tea.Model, tea.Cmd) {
	switch msg := msg.(type) {
	case tea.WindowSizeMsg:
		m.w, m.h = msg.Width, msg.Height
		m.layout()
		return m, nil
	case tea.BackgroundColorMsg:
		m.applyTheme(msg.IsDark())
		return m, nil
	case clipPasteMsg:
		m.insert(msg.text)
		return m, nil
	case tea.MouseMsg:
		return m, m.handleMouse(msg)
	case tea.PasteMsg:
		if !m.editing && !m.inputting {
			m.pasteInList(msg.Content)
			return m, nil
		}
	case tea.KeyPressMsg:
		if cmd, handled := m.handleKey(msg.String()); handled {
			return m, cmd
		}
	}
	// forward everything else (typing, paste, blink) to the focused widget
	var cmd tea.Cmd
	if m.editing {
		before := m.editor.Value()
		m.editor, cmd = m.editor.Update(msg)
		if v := m.editor.Value(); v != before {
			m.setBody(v)
		}
	} else if m.inputting {
		m.input, cmd = m.input.Update(msg)
	}
	return m, cmd
}

func (m *model) handleKey(k string) (tea.Cmd, bool) {
	m.status = ""
	if k == "ctrl+q" || (k == "ctrl+c" && !m.editing) {
		if m.editing {
			m.stopEditing()
		}
		return tea.Quit, true
	}
	if m.menu != nil {
		return m.menuKey(k), true
	}
	if m.confirm != "" {
		if k == "y" {
			m.onConfirm()
			m.persist()
		}
		m.confirm = ""
		return nil, true
	}
	if !m.editing && (k == "ctrl+y" || k == "ctrl+shift+c") {
		return m.copyText(m.currentText()), true
	}
	if m.editing {
		if k == "esc" {
			m.stopEditing()
			return nil, true
		}
		switch k {
		case "shift+f10", "menu":
			m.menu = &ctxMenu{x: m.editorRect().x + 2, y: m.editorRect().y + 1}
			return nil, true
		case "tab":
			m.indent(+1)
			return nil, true
		case "shift+tab":
			m.indent(-1)
			return nil, true
		}
		return m.clipKey(k)
	}
	if m.inputting {
		switch k {
		case "esc", "enter": // esc toggles back to navigation, keeping the text like the editor does
			m.commitInput()
		case "tab", "shift+tab": // tab only switches panes in navigation mode
		default:
			return nil, false
		}
		return nil, true
	}

	// list mode
	switch k {
	case "q":
		return tea.Quit, true
	case "tab", "shift+tab":
		return m.cyclePane(k == "tab"), true
	case "esc": // toggle into editing mode on whatever is focused
		return m.editFocused(), true
	case "=":
		m.data.Layout = Layout{}
		m.layout()
		m.persist()
		m.status = "pane sizes reset"
		return nil, true
	}
	tasks := m.tasks()
	n := map[int]int{tabNotes: len(m.data.Notes), tabTasks: len(tasks)}[m.tab]
	c := &m.cur[m.tab]
	switch k {
	case "up", "k":
		*c = clamp(*c-1, n)
	case "down", "j":
		*c = clamp(*c+1, n)
	case "g", "home":
		*c = 0
	case "G", "end":
		*c = clamp(n-1, n)
	}
	switch m.tab {
	case tabScratch:
		if k == "enter" || k == "i" {
			return m.startEditing(-1), true
		}
	case tabNotes:
		switch k {
		case "n", "a":
			m.data.Notes = append([]Note{{Updated: time.Now()}}, m.data.Notes...)
			*c = 0
			return m.startEditing(0), true
		case "enter", "e", "i":
			if n > 0 {
				return m.startEditing(*c), true
			}
		case "d", "delete":
			if n > 0 {
				i := *c
				m.ask(fmt.Sprintf("Delete note %q?", title(m.data.Notes[i].Body)), func() {
					m.data.Notes = append(m.data.Notes[:i], m.data.Notes[i+1:]...)
					*c = clamp(i, len(m.data.Notes))
				})
			}
		}
	case tabTasks:
		var t taskRef
		if n > 0 {
			t = tasks[*c]
		}
		switch k {
		case "n", "a":
			return m.startInput(-1), true
		case "e":
			if n > 0 {
				return m.startInput(*c), true
			}
		case "enter", "o":
			if n > 0 {
				return m.openTask(t), true
			}
		case "space", "x":
			if n > 0 {
				m.toggleTask(t)
			}
		case "D":
			m.ask("Remove all completed tasks from their notes?", func() {
				m.clearDone()
				*c = clamp(*c, len(m.tasks()))
			})
		case "d", "delete":
			if n > 0 {
				m.ask(fmt.Sprintf("Delete task %q?", t.text), func() {
					m.deleteTask(t)
					*c = clamp(*c, len(m.tasks()))
				})
			}
		}
	}
	return nil, true
}

func main() {
	path := dataPath()
	d, err := load(path)
	if err != nil {
		// never overwrite a file we couldn't parse
		fmt.Fprintf(os.Stderr, "jot: cannot read %s: %v\n", path, err)
		os.Exit(1)
	}
	if _, err := tea.NewProgram(newModel(path, d)).Run(); err != nil {
		fmt.Fprintln(os.Stderr, "jot:", err)
		os.Exit(1)
	}
}
