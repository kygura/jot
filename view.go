package main

import (
	"fmt"
	"image/color"
	"os"
	"strings"
	"time"

	"charm.land/bubbles/v2/progress"
	"charm.land/bubbles/v2/textarea"
	"charm.land/bubbles/v2/textinput"
	tea "charm.land/bubbletea/v2"
	"charm.land/glamour/v2"
	"charm.land/glamour/v2/ansi"
	"charm.land/glamour/v2/styles"
	"charm.land/lipgloss/v2"
	"charm.land/tone"
	xansi "github.com/charmbracelet/x/ansi"
)

// ---------- theme (CharmTone palette, adaptive to light/dark terminals) ----------

type theme struct {
	dark                      bool
	fg, muted, subtle, faint  color.Color
	accent, accent2, ok, bad  color.Color
	selBg, onAccent, onBright color.Color
}

func newTheme(dark bool) theme {
	ld := lipgloss.LightDark(dark)
	return theme{
		dark:     dark,
		fg:       ld(tone.Pepper, tone.Salt),
		muted:    ld(tone.Oyster, tone.Squid),
		subtle:   ld(tone.Squid, tone.Oyster),
		faint:    ld(tone.Steep, tone.Char),
		accent:   tone.Charple,
		accent2:  ld(tone.Plum, tone.Dolly),
		ok:       ld(tone.Pickle, tone.Guac),
		bad:      tone.Coral,
		selBg:    ld(tone.Sash, tone.BBQ),
		onAccent: tone.Butter,
		onBright: tone.Pepper,
	}
}

func (m *model) applyTheme(dark bool) {
	m.th = newTheme(dark)
	t := m.th
	fg := lipgloss.NewStyle().Foreground(t.fg)

	es := textarea.DefaultStyles(dark)
	for _, s := range []*textarea.StyleState{&es.Focused, &es.Blurred} {
		s.Text = fg
		s.CursorLine = fg.Background(t.selBg)
		s.Placeholder = lipgloss.NewStyle().Foreground(t.muted).Italic(true)
		s.Selection = lipgloss.NewStyle().Foreground(t.onAccent).Background(t.accent)
		s.EndOfBuffer = lipgloss.NewStyle().Foreground(t.faint)
	}
	es.Cursor.Color = t.accent2
	m.editor.SetStyles(es)
	m.editor.Placeholder = "Start typing…"

	is := textinput.DefaultStyles(dark)
	is.Focused.Prompt = lipgloss.NewStyle().Foreground(t.accent2).Bold(true)
	is.Focused.Text = fg
	is.Focused.Placeholder = lipgloss.NewStyle().Foreground(t.muted).Italic(true)
	is.Cursor.Color = t.accent2
	m.input.SetStyles(is)
}

// ---------- tiled layout ----------

const chromeH = 3 // header + status bar + help line

type rect struct{ x, y, w, h int }

func (r rect) contains(x, y int) bool { return x >= r.x && x < r.x+r.w && y >= r.y && y < r.y+r.h }

// inner is the content area inside the border (1) and padding (1 each side).
func (r rect) inner() rect { return rect{r.x + 2, r.y + 1, r.w - 4, r.h - 2} }

func (m *model) bodyH() int { return max(9, m.h-chromeH) }

// panes tiles the three panels: Notes on the left, Scratchpad over Tasks on
// the right. Narrow terminals stack all three vertically.
func (m *model) panes() [3]rect {
	W, H, top := m.w, m.bodyH(), 1
	var p [3]rect
	L := m.data.Layout
	if m.wide() {
		nw := split(L.NotesW, 0.55, W, 30, W-30)
		sh := split(L.ScratchH, 0.5, H, 4, H-4)
		p[tabNotes] = rect{0, top, nw, H}
		p[tabScratch] = rect{nw, top, W - nw, sh}
		p[tabTasks] = rect{nw, top + sh, W - nw, H - sh}
		return p
	}
	a := split(L.StackA, 1.0/3, H, 3, H-6)
	b := split(L.StackB, 1.0/3, H, 3, H-a-3)
	p[tabScratch] = rect{0, top, W, a}
	p[tabNotes] = rect{0, top + a, W, b}
	p[tabTasks] = rect{0, top + a + b, W, H - a - b}
	return p
}

// notesSplit returns the list and preview widths inside the notes window (0 preview = no split).
func (m *model) notesSplit(iw int) (int, int) {
	if iw < 60 {
		return iw, 0
	}
	lw := max(22, min(38, iw/3))
	return lw, iw - lw - 3 // 3 = " │ "
}

// layout sizes the editor and input to the inner area of their panes.
func (m *model) layout() {
	p := m.panes()
	ew := p[m.tab].inner()
	if m.tab == tabNotes {
		if lw, pw := m.notesSplit(ew.w); pw > 0 {
			ew.w = pw
			ew.x += lw + 3
		}
	}
	m.editor.SetWidth(max(10, ew.w))
	m.editor.SetHeight(max(1, ew.h))
	m.input.SetWidth(max(10, p[tabTasks].inner().w-4))
}

// editorRect is where the textarea is drawn on screen (for mouse mapping).
func (m *model) editorRect() rect {
	r := m.panes()[m.tab].inner()
	if m.tab == tabNotes {
		if lw, pw := m.notesSplit(r.w); pw > 0 {
			r.x, r.w = r.x+lw+3, pw
		}
	}
	return r
}

// ---------- markdown (Glamour + Chroma syntax highlighting) ----------

type mdCache struct {
	dark bool
	r    map[int]*glamour.TermRenderer // one renderer per wrap width
	memo map[string][]string
}

func (m *model) mdStyle() ansi.StyleConfig {
	cfg := styles.DarkStyleConfig
	if !m.th.dark {
		cfg = styles.LightStyleConfig
	}
	str := func(s string) *string { return &s }
	zero := uint(0)
	cfg.Document.Margin = &zero
	cfg.Document.BlockPrefix, cfg.Document.BlockSuffix = "", ""
	cfg.Document.Color = str(hex(m.th.fg))
	cfg.Heading.Color = str(hex(m.th.accent2))
	cfg.H1.Color, cfg.H1.BackgroundColor = str(tone.Butter.Hex()), str(tone.Charple.Hex())
	cfg.Link.Color = str(tone.Malibu.Hex())
	cfg.Code.Color, cfg.Code.BackgroundColor = str(tone.Coral.Hex()), str(hex(m.th.selBg))
	cfg.Item.BlockPrefix = "• "
	cfg.Task.Ticked, cfg.Task.Unticked = "✔ ", "○ "
	return cfg
}

func hex(c color.Color) string {
	r, g, b, _ := c.RGBA()
	return fmt.Sprintf("#%02X%02X%02X", r>>8, g>>8, b>>8)
}

// markdown renders s to styled lines of the given width, memoised because
// View runs on every keystroke and Glamour is comparatively expensive.
func (m *model) markdown(s string, width int) []string {
	c := &m.md
	if c.r == nil || c.dark != m.th.dark || len(c.memo) > 128 {
		*c = mdCache{dark: m.th.dark, r: map[int]*glamour.TermRenderer{}, memo: map[string][]string{}}
	}
	key := fmt.Sprintf("%d\x00%s", width, s)
	if out, ok := c.memo[key]; ok {
		return out
	}
	r := c.r[width]
	if r == nil {
		var err error
		if r, err = glamour.NewTermRenderer(glamour.WithStyles(m.mdStyle()), glamour.WithWordWrap(width)); err != nil {
			return strings.Split(s, "\n")
		}
		c.r[width] = r
	}
	out, err := r.Render(s)
	if err != nil {
		return strings.Split(s, "\n")
	}
	lines := strings.Split(strings.Trim(out, "\n"), "\n")
	c.memo[key] = lines
	return lines
}

// scrolled applies the pane's scroll offset, clamped so the last line stays reachable.
func (m *model) scrolled(pane int, lines []string, h int) []string {
	m.scroll[pane] = max(0, min(m.scroll[pane], len(lines)-h))
	return lines[m.scroll[pane]:]
}

// ---------- primitives ----------

func (m *model) st() lipgloss.Style { return lipgloss.NewStyle() }

// panel draws a rounded box of exactly w×h cells with the title set into its top border.
// Focused panels get a CharmTone gradient border.
func (m *model) panel(title string, body []string, w, h int, focused bool) string {
	t := m.th
	iw, ih := max(1, w-4), max(1, h-2)
	lines := make([]string, ih)
	for i := range lines {
		if i < len(body) {
			lines[i] = xansi.Truncate(body[i], iw, "…")
		}
	}
	box := m.st().Border(lipgloss.RoundedBorder()).Padding(0, 1).Width(w).Height(h)
	titleSt := m.st().Foreground(t.muted).Padding(0, 1)
	if focused {
		box = box.BorderForegroundBlend(t.accent, t.accent2)
		titleSt = titleSt.Foreground(t.onAccent).Background(t.accent).Bold(true)
	} else {
		box = box.BorderForeground(t.subtle)
	}
	rows := strings.Split(box.Render(strings.Join(lines, "\n")), "\n")
	if lbl := titleSt.Render(title); lipgloss.Width(lbl)+4 <= w {
		lw := lipgloss.Width(lbl)
		rows[0] = xansi.Cut(rows[0], 0, 2) + lbl + xansi.Cut(rows[0], 2+lw, w)
	}
	return strings.Join(rows, "\n")
}

func (m *model) empty(iw, ih int, headline, hint string) []string {
	msg := m.st().Foreground(m.th.accent2).Bold(true).Render(headline) + "\n" +
		m.st().Foreground(m.th.muted).Render(hint)
	return strings.Split(lipgloss.Place(iw, ih, lipgloss.Center, lipgloss.Center, msg), "\n")
}

func gradient(s string, stops ...color.Color) string {
	runes := []rune(s)
	cols := lipgloss.Blend1D(len(runes), stops...)
	var b strings.Builder
	for i, r := range runes {
		b.WriteString(lipgloss.NewStyle().Foreground(cols[i]).Bold(true).Render(string(r)))
	}
	return b.String()
}

func ago(t time.Time) string {
	d := time.Since(t)
	switch {
	case d < time.Minute:
		return "just now"
	case d < time.Hour:
		return fmt.Sprintf("%dm ago", int(d.Minutes()))
	case d < 24*time.Hour:
		return fmt.Sprintf("%dh ago", int(d.Hours()))
	case d < 7*24*time.Hour:
		return fmt.Sprintf("%dd ago", int(d.Hours()/24))
	}
	return t.Format("Jan 02")
}

// ---------- view ----------

func (m *model) View() tea.View {
	layers := []*lipgloss.Layer{
		lipgloss.NewLayer(m.header()),
		lipgloss.NewLayer(m.statusBar() + "\n" + m.helpLine()).Y(m.h - 2),
	}
	for pane, r := range m.panes() {
		in := r.inner()
		body := m.windowBody(pane, in.w, in.h)
		layers = append(layers, lipgloss.NewLayer(m.panel(m.windowTitle(pane), body, r.w, r.h, pane == m.tab)).X(r.x).Y(r.y))
	}
	if m.menu != nil {
		r := m.menuRect()
		layers = append(layers, lipgloss.NewLayer(m.menuView()).X(r.x).Y(r.y).Z(9))
	}
	if m.confirm != "" {
		dlg := m.dialog()
		layers = append(layers, lipgloss.NewLayer(dlg).
			X(max(0, (m.w-lipgloss.Width(dlg))/2)).Y(max(0, (m.h-lipgloss.Height(dlg))/2)).Z(10))
	}
	v := tea.NewView(lipgloss.NewCompositor(layers...).Render())
	v.AltScreen = true
	v.MouseMode = tea.MouseModeCellMotion
	return v
}

func (m *model) header() string {
	t := m.th
	left := " " + gradient("✦ jot", t.accent, t.accent2) +
		m.st().Foreground(t.subtle).Render("  scratch · notes · tasks")
	open := 0
	for _, task := range m.tasks() {
		if !task.done {
			open++
		}
	}
	right := m.st().Foreground(t.muted).Render(fmt.Sprintf("%d notes · %d open ", len(m.data.Notes), open))
	gap := m.w - lipgloss.Width(left) - lipgloss.Width(right)
	if gap < 1 {
		return xansi.Truncate(left, m.w, "")
	}
	return left + strings.Repeat(" ", gap) + right
}

func (m *model) windowTitle(win int) string {
	switch win {
	case tabNotes:
		if m.editing && m.tab == tabNotes {
			return "✎ " + title(m.editor.Value())
		}
		return fmt.Sprintf("2 ▤ Notes · %d", len(m.data.Notes))
	case tabTasks:
		ts, done := m.tasks(), 0
		for _, t := range ts {
			if t.done {
				done++
			}
		}
		return fmt.Sprintf("3 ✔ Tasks · %d/%d", done, len(ts))
	}
	if m.editing && m.tab == tabScratch {
		return "✎ Scratchpad"
	}
	return "1 ✦ Scratchpad"
}

func (m *model) windowBody(win, iw, ih int) []string {
	switch win {
	case tabNotes:
		return m.notesBody(iw, ih)
	case tabTasks:
		return m.tasksBody(iw, ih)
	}
	switch {
	case m.editing && m.tab == tabScratch:
		return strings.Split(m.editor.View(), "\n")
	case strings.TrimSpace(m.data.Scratch) == "":
		return m.empty(iw, ih, "A blank page", "click or press enter to write · markdown supported")
	}
	return m.scrolled(tabScratch, m.markdown(m.data.Scratch, iw), ih)
}

func (m *model) notesBody(iw, ih int) []string {
	t := m.th
	lw, pw := m.notesSplit(iw)
	editing := m.editing && m.tab == tabNotes
	if pw == 0 && editing { // too narrow to split: editor takes the whole window
		return strings.Split(m.editor.View(), "\n")
	}
	if len(m.data.Notes) == 0 {
		return m.empty(iw, ih, "No notes yet", "press n to write one, or paste text")
	}

	var list []string
	start, end := window(len(m.data.Notes), m.cur[tabNotes], ih/2)
	for i := start; i < end; i++ {
		n := m.data.Notes[i]
		bar, titleSt := "  ", m.st().Foreground(t.fg)
		if i == m.cur[tabNotes] {
			bar = m.st().Foreground(t.accent2).Render("▌ ")
			titleSt = titleSt.Foreground(t.accent2).Bold(true)
		}
		lines := strings.Count(strings.TrimRight(n.Body, "\n"), "\n") + 1
		unit := "lines"
		if lines == 1 {
			unit = "line"
		}
		metaText := fmt.Sprintf("%s · %d %s", ago(n.Updated), lines, unit)
		if done, total := taskCounts(n.Body); total > 0 {
			metaText += fmt.Sprintf(" · ✔ %d/%d", done, total)
		}
		meta := m.st().Foreground(t.muted).Render(metaText)
		list = append(list, bar+titleSt.Render(xansi.Truncate(title(n.Body), lw-2, "…")), bar+meta)
	}
	if pw == 0 {
		return list
	}

	var right []string
	if editing {
		right = strings.Split(m.editor.View(), "\n")
	} else {
		right = m.scrolled(tabNotes, m.markdown(m.data.Notes[m.cur[tabNotes]].Body, pw), ih)
	}
	sep := m.st().Foreground(t.faint).Render(" │ ")
	out := make([]string, ih)
	for i := range out {
		l, r := "", ""
		if i < len(list) {
			l = xansi.Truncate(list[i], lw, "…")
		}
		if i < len(right) {
			r = right[i]
		}
		out[i] = l + strings.Repeat(" ", max(0, lw-lipgloss.Width(l))) + sep + r
	}
	return out
}

func (m *model) tasksBody(iw, ih int) []string {
	t := m.th
	tasks := m.tasks()
	total, done := len(tasks), 0
	for _, task := range tasks {
		if task.done {
			done++
		}
	}
	var body []string
	if total > 0 {
		label := m.st().Foreground(t.muted).Render(fmt.Sprintf(" %d/%d done", done, total))
		bar := progress.New(progress.WithColors(t.accent, t.ok), progress.WithoutPercentage(),
			progress.WithWidth(max(5, iw-lipgloss.Width(label))))
		bar.EmptyColor = t.faint
		body = append(body, bar.ViewAs(float64(done)/float64(total))+label, "")
	}

	if total == 0 && !m.inputting {
		body = m.empty(iw, ih, "Nothing to do ✦", "n adds a task · any \"- [ ] item\" in a note shows up here")
	}
	_, start, end := m.taskRows(ih)
	for i := start; i < end; i++ {
		task, sel := tasks[i], i == m.cur[tabTasks] && !m.inputting && m.tab == tabTasks
		bg := func(s lipgloss.Style) lipgloss.Style {
			if sel {
				return s.Background(t.selBg)
			}
			return s
		}
		bar, check := bg(m.st()).Render("  "), bg(m.st().Foreground(t.muted)).Render("○")
		text := bg(m.st().Foreground(t.fg))
		if sel {
			bar = bg(m.st().Foreground(t.accent2)).Render("▌ ")
			text = text.Bold(true)
		}
		if task.done {
			check = bg(m.st().Foreground(t.ok)).Render("✔")
			text = text.Foreground(t.muted).Strikethrough(true)
		}
		row := bar + check + bg(m.st()).Render(" ") + text.Render(xansi.Truncate(task.text, iw-4, "…"))
		if pad := iw - lipgloss.Width(row); pad > 0 {
			row += bg(m.st()).Render(strings.Repeat(" ", pad))
		}
		body = append(body, row)
	}
	if m.inputting {
		for len(body) < ih-2 {
			body = append(body, "")
		}
		body = append(body, m.st().Foreground(t.faint).Render(strings.Repeat("─", iw)), m.input.View())
	}
	return body
}

func (m *model) statusBar() string {
	t := m.th
	mode, modeBg, modeFg := "NAV", t.accent, t.onAccent
	switch {
	case m.drag != divNone:
		mode, modeBg, modeFg = "RESIZE", t.accent2, t.onBright
	case m.menu != nil:
		mode, modeBg, modeFg = "MENU", t.accent2, t.onBright
	case m.confirm != "":
		mode, modeBg = "CONFIRM", t.bad
	case m.editing:
		mode, modeBg, modeFg = "EDIT", t.accent2, t.onBright
	case m.inputting:
		mode, modeBg, modeFg = "INPUT", t.ok, t.onBright
	}
	bar := m.st().Background(t.selBg)
	pill := m.st().Background(modeBg).Foreground(modeFg).Bold(true).Padding(0, 1).Render(mode)

	msg := ""
	if m.status != "" {
		c := t.ok
		if strings.Contains(m.status, "fail") {
			c = t.bad
		}
		msg = bar.Foreground(c).Render(" ● " + m.status)
	}
	path := m.path
	if home, err := os.UserHomeDir(); err == nil {
		path = strings.Replace(path, home, "~", 1)
	}
	right := bar.Foreground(t.muted).Render(" " + path + " ")
	gap := m.w - lipgloss.Width(pill) - lipgloss.Width(msg) - lipgloss.Width(right)
	if gap < 0 {
		right, gap = "", max(0, gap+lipgloss.Width(right))
	}
	return xansi.Truncate(pill+msg+bar.Render(strings.Repeat(" ", gap))+right, m.w, "")
}

func (m *model) helpLine() string {
	t := m.th
	var parts []string
	for _, kv := range m.help() {
		parts = append(parts, m.st().Foreground(t.muted).Bold(true).Render(kv[0])+" "+
			m.st().Foreground(t.subtle).Render(kv[1]))
	}
	sep := m.st().Foreground(t.faint).Render(" • ")
	return xansi.Truncate(" "+strings.Join(parts, sep), m.w, "…")
}

func (m *model) help() [][2]string {
	switch {
	case m.editing:
		return [][2]string{{"esc", "navigate"}, {"tab/⇧tab", "indent"}, {"ctrl+c/x/v", "copy·cut·paste"}, {"ctrl+a", "all"}, {"drag", "select"}, {"right-click", "menu"}, {"ctrl+q", "quit"}}
	case m.inputting:
		return [][2]string{{"enter/esc", "save & navigate"}}
	case m.tab == tabNotes:
		return [][2]string{{"tab", "next pane"}, {"esc", "edit"}, {"n", "new"}, {"d", "delete"}, {"- [ ]", "makes a task"}, {"ctrl+y", "copy"}, {"drag border", "resize"}, {"q", "quit"}}
	case m.tab == tabTasks:
		return [][2]string{{"tab", "next pane"}, {"esc", "edit"}, {"space/click ○", "toggle"}, {"n", "add"}, {"enter", "open note"}, {"d", "delete"}, {"D", "clear done"}, {"q", "quit"}}
	}
	return [][2]string{{"tab", "next pane"}, {"esc", "edit"}, {"right-click", "clipboard"}, {"wheel", "scroll"}, {"drag border", "resize"}, {"q", "quit"}}
}

func (m *model) dialog() string {
	t := m.th
	yes := m.st().Background(t.bad).Foreground(t.onAccent).Bold(true).Padding(0, 2).Render("y  Delete")
	no := m.st().Background(t.selBg).Foreground(t.muted).Padding(0, 2).Render("any key  Cancel")
	q := m.st().Foreground(t.fg).Bold(true).Width(min(50, m.w-10)).Align(lipgloss.Center).Render(m.confirm)
	content := lipgloss.JoinVertical(lipgloss.Center, q, "", lipgloss.JoinHorizontal(lipgloss.Top, yes, "  ", no))
	return m.st().Border(lipgloss.RoundedBorder()).BorderForeground(t.bad).Padding(1, 3).Render(content)
}

// taskRows returns the first body row of the task list and the visible task range.
func (m *model) taskRows(ih int) (top, start, end int) {
	n := len(m.tasks())
	if n > 0 {
		top = 2 // progress bar + spacer
	}
	listH := ih - top
	if m.inputting {
		listH -= 2
	}
	start, end = window(n, m.cur[tabTasks], max(1, listH))
	return top, start, end
}

func window(n, cursor, height int) (int, int) {
	start := 0
	if cursor >= height {
		start = cursor - height + 1
	}
	return start, min(n, start+height)
}
