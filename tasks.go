package main

import (
	"regexp"
	"strings"
	"time"
)

// A task is not its own record: it's a markdown checkbox line ("- [ ] text")
// inside a note or the scratchpad. The Tasks pane is a flat view over every
// such line; toggling, editing or deleting a task rewrites that line in place.

var taskRe = regexp.MustCompile(`^(\s*[-*+] \[)([ xX])(\] ?)(.*)$`)

const inboxTitle = "Tasks" // new tasks typed in the Tasks pane land in this note

type taskRef struct {
	note int // index into Notes; -1 = scratchpad
	line int
	done bool
	text string
}

func (m *model) body(note int) string {
	if note < 0 {
		return m.data.Scratch
	}
	return m.data.Notes[note].Body
}

// setBodyOf writes a note without re-sorting the list, so task order stays put.
func (m *model) setBodyOf(note int, s string) {
	if note < 0 {
		m.data.Scratch = s
	} else {
		m.data.Notes[note] = Note{Body: s, Updated: time.Now()}
	}
	if m.editing && m.noteIdx == note {
		m.editor.SetValue(s)
	}
	m.persist()
}

func scanTasks(note int, body string, out []taskRef) []taskRef {
	for i, l := range strings.Split(body, "\n") {
		if g := taskRe.FindStringSubmatch(l); g != nil {
			out = append(out, taskRef{note: note, line: i, done: g[2] != " ", text: g[4]})
		}
	}
	return out
}

// tasks lists every checkbox line: scratchpad first, then notes in list order.
func (m *model) tasks() []taskRef {
	out := scanTasks(-1, m.data.Scratch, nil)
	for i, n := range m.data.Notes {
		out = scanTasks(i, n.Body, out)
	}
	return out
}

// editLine applies f to one line of a note; f returning ok=false deletes the line.
func (m *model) editLine(note, line int, f func(string) (string, bool)) {
	lines := strings.Split(m.body(note), "\n")
	if line >= len(lines) {
		return
	}
	if s, keep := f(lines[line]); keep {
		lines[line] = s
	} else {
		lines = append(lines[:line], lines[line+1:]...)
	}
	m.setBodyOf(note, strings.Join(lines, "\n"))
}

func (m *model) toggleTask(t taskRef) {
	m.editLine(t.note, t.line, func(l string) (string, bool) {
		mark := "x"
		if t.done {
			mark = " "
		}
		return taskRe.ReplaceAllString(l, "${1}"+mark+"${3}${4}"), true
	})
}

func (m *model) renameTask(t taskRef, text string) {
	m.editLine(t.note, t.line, func(l string) (string, bool) {
		g := taskRe.FindStringSubmatch(l)
		return g[1] + g[2] + "] " + text, true
	})
}

func (m *model) deleteTask(t taskRef) {
	m.editLine(t.note, t.line, func(string) (string, bool) { return "", false })
}

// clearDone deletes every checked line, bottom-up so line numbers stay valid.
func (m *model) clearDone() {
	ts := m.tasks()
	for i := len(ts) - 1; i >= 0; i-- {
		if ts[i].done {
			m.deleteTask(ts[i])
		}
	}
}

// addTask appends "- [ ] text" to the inbox note (created on first use) and
// returns the new task's index in m.tasks().
func (m *model) addTask(text string) int {
	inbox := -1
	for i, n := range m.data.Notes {
		if title(n.Body) == inboxTitle {
			inbox = i
			break
		}
	}
	if inbox < 0 {
		m.data.Notes = append(m.data.Notes, Note{Body: "# " + inboxTitle})
		inbox = len(m.data.Notes) - 1
	}
	m.setBodyOf(inbox, strings.TrimRight(m.body(inbox), "\n")+"\n- [ ] "+text)
	ts := m.tasks()
	for i := len(ts) - 1; i >= 0; i-- {
		if ts[i].note == inbox {
			return i
		}
	}
	return len(ts) - 1
}

// migrate turns the legacy task list (jot ≤ v3 stored tasks separately) into
// an inbox note, so no data is lost on upgrade.
func migrate(d *Data) {
	if len(d.Tasks) == 0 {
		return
	}
	var b strings.Builder
	b.WriteString("# " + inboxTitle)
	for _, t := range d.Tasks {
		mark := " "
		if t.Done {
			mark = "x"
		}
		b.WriteString("\n- [" + mark + "] " + t.Text)
	}
	d.Notes = append(d.Notes, Note{Body: b.String(), Updated: time.Now()})
	d.Tasks = nil
}

// taskCounts returns done/total checkbox lines in a body (for list metadata).
func taskCounts(body string) (done, total int) {
	for _, t := range scanTasks(0, body, nil) {
		total++
		if t.done {
			done++
		}
	}
	return
}
