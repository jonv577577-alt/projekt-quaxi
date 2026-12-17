extends CanvasLayer
## Bedienoberfläche: Joystick, Zungen-Knopf, Anzeigen, Laden. Mehrfinger-tauglich.

signal shop_closed

const PAN := Color("163f31")
const PAN2 := Color("0f2f24")
const CREAM := Color("fff1cf")
const GOLD := Color("ffd24a")
const INK := Color("22170e")
const PINK := Color("ff6f91")

var move_vec := Vector2.ZERO
var tongue_held := false
var cam_drag := 0.0

var _joy_id := -1
var _joy_center := Vector2.ZERO
var _joy_pos := Vector2.ZERO
var _rot_id := -1
var _rot_last := Vector2.ZERO
var _tongue_id := -1

var root: Control
var draw_layer: Control
var coins_lbl: Label
var bag_lbl: Label
var bag_bar: ProgressBar
var heap_lbl: Label
var heap_bar: ProgressBar
var toast_lbl: Label
var snd_btn: Button
var menu_btn: Button
var menu_panel: PanelContainer
var lvl_lbl: Label
var ev_panel: PanelContainer
var _ev_icon: TextureRect
var _ev_lbl: Label
var _ev_bar: ProgressBar
var _ev_t := 0.0
var pearl_lbl: Label
var _pearl_box: HBoxContainer
var _rb_btn: Button
var confirm_panel: PanelContainer
var _confirm_lbl: Label
var _confirm_cb: Callable
var lvl_bar: ProgressBar
var ach_panel: PanelContainer
var _ach_body: VBoxContainer
const ACH_ICONS := {"🪰": "fly", "👅": "tongue", "⚒️": "tools", "🏔️": "mount", "⏱️": "watch", "⚖️": "scale", "💪": "fist"}
var _code_edit: LineEdit
var _sfx_btn: Button
var _mus_btn: Button
var shop_btn: Button
var shop_panel: PanelContainer
var shop_list: VBoxContainer
var shop_tab := 0
var _toast_t := 0.0


func _box(bg: Color, radius := 18, border := INK, bw := 3) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.set_corner_radius_all(radius)
	sb.border_color = border
	sb.set_border_width_all(bw)
	sb.shadow_color = Color(0, 0, 0, 0.35)
	sb.shadow_size = 6
	sb.shadow_offset = Vector2(0, 4)
	sb.content_margin_left = 14
	sb.content_margin_right = 14
	sb.content_margin_top = 8
	sb.content_margin_bottom = 8
	return sb


func _label(txt: String, size := 22, col := CREAM) -> Label:
	var l := Label.new()
	l.text = txt
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", col)
	l.add_theme_color_override("font_outline_color", INK)
	l.add_theme_constant_override("outline_size", 6)
	return l


const TOOL_ICONS := ["tongue", "news", "swatter", "spoon", "mallet", "broom", "pick", "net", "wind", "hammer", "drops", "fist", "boomer"]
const UP_ICONS := {"count": "fly", "speed": "bolt", "bag": "bag", "magnet": "magnet", "move": "leg", "belly": "brain"}
const TAL_ICONS := {"w1": "scale", "l1": "party", "l2": "brain", "m1": "crown"}
const EV_ICONS := {"waage": "scale", "xp": "star"}
const PATH_ICONS := {"wg": "scale", "gl": "sparkles", "ms": "crown"}
var _tab_btns: Array[Button] = []
var _icon_cache := {}


## Eigene, von Hand gezeichnete Symbole (aus dem Symbol-Set der Web-Version)
func icon_tex(n: String) -> Texture2D:
	if not _icon_cache.has(n):
		var path := "res://icons/%s.svg" % n
		_icon_cache[n] = load(path) if ResourceLoader.exists(path) else null
	return _icon_cache[n]


func _icon(n: String, size := 40.0) -> TextureRect:
	var t := TextureRect.new()
	t.texture = icon_tex(n)
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	t.custom_minimum_size = Vector2(size, size)
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return t


func _icon_line(n: String, lbl: Label, size := 34.0) -> HBoxContainer:
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 6)
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.add_child(_icon(n, size))
	lbl.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	h.add_child(lbl)
	return h


func _bar(col: Color) -> ProgressBar:
	var b := ProgressBar.new()
	b.show_percentage = false
	b.custom_minimum_size = Vector2(220, 14)
	var bg := StyleBoxFlat.new()
	bg.bg_color = Color(0, 0, 0, 0.45)
	bg.set_corner_radius_all(7)
	var fg := StyleBoxFlat.new()
	fg.bg_color = col
	fg.set_corner_radius_all(7)
	b.add_theme_stylebox_override("background", bg)
	b.add_theme_stylebox_override("fill", fg)
	return b


func _button(txt: String, bg := PAN, size := 22) -> Button:
	var b := Button.new()
	b.text = txt
	b.add_theme_font_size_override("font_size", size)
	b.add_theme_color_override("font_color", CREAM)
	b.add_theme_stylebox_override("normal", _box(bg, 16))
	b.add_theme_stylebox_override("hover", _box(bg.lightened(0.12), 16))
	b.add_theme_stylebox_override("pressed", _box(bg.darkened(0.2), 16))
	b.add_theme_stylebox_override("disabled", _box(bg.darkened(0.35), 16))
	b.add_theme_color_override("font_disabled_color", CREAM.darkened(0.4))
	b.focus_mode = Control.FOCUS_NONE
	return b


func _ready() -> void:
	root = Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(root)

	draw_layer = Control.new()
	draw_layer.set_anchors_preset(Control.PRESET_FULL_RECT)
	draw_layer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	draw_layer.draw.connect(_draw_controls)
	root.add_child(draw_layer)

	# Anzeige oben links
	var top := PanelContainer.new()
	top.add_theme_stylebox_override("panel", _box(PAN))
	top.position = Vector2(16, 12)
	top.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(top)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 4)
	top.add_child(v)
	coins_lbl = _label("0", 30, GOLD)
	v.add_child(_icon_line("coin", coins_lbl, 40))
	bag_lbl = _label("Sack 0 / 40", 18)
	v.add_child(_icon_line("bag", bag_lbl, 26))
	bag_bar = _bar(Color("c99a5b"))
	v.add_child(bag_bar)
	heap_lbl = _label("Fliegenberg 0 %", 18)
	v.add_child(_icon_line("mount", heap_lbl, 26))
	heap_bar = _bar(Color("7dff8a"))
	v.add_child(heap_bar)
	lvl_lbl = _label("Level 1", 18, GOLD)
	var lrow := _icon_line("star", lvl_lbl, 26)
	lvl_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	pearl_lbl = _label("0", 18, Color("c8f7ff"))
	_pearl_box = _icon_line("pearl", pearl_lbl, 24)
	lrow.add_child(_pearl_box)
	v.add_child(lrow)
	lvl_bar = _bar(GOLD)
	lvl_bar.custom_minimum_size.y = 8
	lvl_bar.max_value = 1.0
	v.add_child(lvl_bar)
	var l = G.get("lv")
	if l:
		l.level_up.connect(func(n: int):
			S.play("fanfare", 1.05, -2.0)
			toast("Level %d erreicht!" % n, 3.0)
			refresh())
		l.xp_gain.connect(func(x, why: String):
			if why == "viertel":
				S.play("coin")
				toast("Ein Viertel vom Berg geschafft! +%s Erfahrung" % fmt(x), 3.0))

	# Laden-Knopf oben rechts
	shop_btn = _button("Laden", PAN, 24)
	shop_btn.icon = icon_tex("shop")
	shop_btn.expand_icon = true
	shop_btn.add_theme_constant_override("icon_max_width", 40)
	shop_btn.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	shop_btn.position = Vector2(-186, 14)
	shop_btn.custom_minimum_size = Vector2(170, 60)
	shop_btn.pressed.connect(open_shop)
	root.add_child(shop_btn)

	# Musik-Knopf neben dem Laden
	snd_btn = _button("", PAN, 20)
	snd_btn.icon = icon_tex("sound")
	snd_btn.expand_icon = true
	snd_btn.add_theme_constant_override("icon_max_width", 36)
	snd_btn.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	snd_btn.position = Vector2(-262, 14)
	snd_btn.custom_minimum_size = Vector2(64, 60)
	snd_btn.pressed.connect(_toggle_music)
	root.add_child(snd_btn)

	menu_btn = _button("", PAN, 20)
	menu_btn.icon = icon_tex("menu")
	menu_btn.expand_icon = true
	menu_btn.add_theme_constant_override("icon_max_width", 36)
	menu_btn.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	menu_btn.position = Vector2(-338, 14)
	menu_btn.custom_minimum_size = Vector2(64, 60)
	menu_btn.pressed.connect(open_menu)
	root.add_child(menu_btn)
	_build_menu()
	_build_ach()
	_apply_sound()
	G.imported.connect(func(m): toast(m, 4.0); refresh())

	# Hinweis unten
	toast_lbl = _label("", 22)
	toast_lbl.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	toast_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	toast_lbl.position = Vector2(-300, -120)
	toast_lbl.custom_minimum_size = Vector2(600, 40)
	toast_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	toast_lbl.add_theme_stylebox_override("normal", _box(Color(PAN2, 0.92), 16, INK, 2))
	toast_lbl.visible = false
	root.add_child(toast_lbl)

	_build_shop()
	_build_event_bar()
	G.changed.connect(refresh)
	refresh()


# ---------------------------------------------------------------- Ereignis-Leiste

func _build_event_bar() -> void:
	ev_panel = PanelContainer.new()
	ev_panel.add_theme_stylebox_override("panel", _box(Color("5b3a8c"), 18, GOLD, 3))
	ev_panel.set_anchors_preset(Control.PRESET_CENTER_TOP)
	ev_panel.position = Vector2(-190, 12)
	ev_panel.custom_minimum_size = Vector2(380, 0)
	ev_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ev_panel.visible = false
	root.add_child(ev_panel)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 2)
	ev_panel.add_child(v)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 8)
	h.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_child(h)
	_ev_icon = _icon("party", 32)
	h.add_child(_ev_icon)
	_ev_lbl = _label("", 20, GOLD)
	h.add_child(_ev_lbl)
	_ev_bar = _bar(GOLD)
	_ev_bar.custom_minimum_size = Vector2(0, 8)
	v.add_child(_ev_bar)
	var e = G.get("evs")
	if e:
		e.started.connect(func(id: String, d: Array):
			S.play("fanfare", 1.2, -3.0)
			S.pulse(0.6)
			toast("%s! %s" % [d[1], d[2]], 4.0)
			_ev_t = 0.0)
		e.ended.connect(func(_id: String, d: Array):
			S.play("tap", 0.7)
			toast("%s ist vorbei." % d[1], 2.5)
			_ev_t = 0.0)


func _event_step(dt: float) -> void:
	_ev_t -= dt
	if _ev_t > 0.0:
		return
	_ev_t = 0.5
	var e = G.get("evs")
	var id: String = e.active() if e else ""
	ev_panel.visible = id != ""
	if id == "":
		return
	var d: Array = e.EV[id]
	var r: int = e.remaining()
	_ev_icon.texture = icon_tex(EV_ICONS.get(id, "party"))
	_ev_lbl.text = "%s · %d:%02d" % [d[1], r / 60, r % 60]
	_ev_bar.max_value = float(d[3])
	_ev_bar.value = r
	# sanftes Pulsieren
	ev_panel.modulate = Color(1, 1, 1, 0.85 + 0.15 * sin(Time.get_ticks_msec() / 300.0))


func _build_shop() -> void:
	shop_panel = PanelContainer.new()
	shop_panel.add_theme_stylebox_override("panel", _box(PAN2, 24, INK, 4))
	shop_panel.set_anchors_preset(Control.PRESET_CENTER)
	shop_panel.custom_minimum_size = Vector2(640, 560)
	shop_panel.position = Vector2(-320, -280)
	shop_panel.visible = false
	root.add_child(shop_panel)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 10)
	shop_panel.add_child(v)
	var head := HBoxContainer.new()
	v.add_child(head)
	var title := _label("Brummers Laden", 30, GOLD)
	title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	head.add_child(title)
	var x := _button("X", Color("7a2b2b"), 24)
	x.custom_minimum_size = Vector2(56, 52)
	x.pressed.connect(close_shop)
	head.add_child(x)
	var tabs := HBoxContainer.new()
	tabs.add_theme_constant_override("separation", 8)
	v.add_child(tabs)
	for i in 3:
		var tb := _button(["Werkzeuge", "Verbesserungen", "Talente"][i], PAN, 20)
		tb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		tb.pressed.connect(func(): S.play("tap"); shop_tab = i; _fill_shop())
		tabs.add_child(tb)
		_tab_btns.append(tb)
	var sc := ScrollContainer.new()
	sc.size_flags_vertical = Control.SIZE_EXPAND_FILL
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	v.add_child(sc)
	shop_list = VBoxContainer.new()
	shop_list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	shop_list.add_theme_constant_override("separation", 8)
	sc.add_child(shop_list)


func open_shop() -> void:
	S.play("tap")
	menu_panel.visible = false
	_fill_shop()
	shop_panel.visible = true
	_release_all()


func close_shop() -> void:
	S.play("tap", 0.8)
	shop_panel.visible = false
	shop_closed.emit()


func _row(icon_txt: String, name_txt: String, sub: String, btn_txt: String, can: bool, cb: Callable) -> void:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", _box(Color(1, 1, 1, 0.06), 14, Color(CREAM, 0.2), 2))
	shop_list.add_child(p)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 12)
	p.add_child(h)
	var ib := PanelContainer.new()
	ib.add_theme_stylebox_override("panel", _box(Color(CREAM, 0.12), 14, Color(CREAM, 0.25), 2))
	ib.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ib.add_child(_icon(icon_txt, 56))
	h.add_child(ib)
	var t := VBoxContainer.new()
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	h.add_child(t)
	t.add_child(_label(name_txt, 20))
	var s := _label(sub, 15, CREAM.darkened(0.2))
	s.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	t.add_child(s)
	var b := _button(btn_txt, Color("2f7d3f") if can else PAN, 18)
	b.custom_minimum_size = Vector2(140, 50)
	b.disabled = not can
	b.pressed.connect(cb)
	h.add_child(b)


func _fill_shop() -> void:
	for c in shop_list.get_children():
		c.queue_free()
	for i in _tab_btns.size():
		var on := i == shop_tab
		_tab_btns[i].add_theme_stylebox_override("normal", _box(Color("2f7d3f") if on else PAN, 16))
		_tab_btns[i].add_theme_color_override("font_color", GOLD if on else CREAM)
	if shop_tab == 2:
		_fill_talents()
		return
	if shop_tab == 0:
		for i in G.TOOLS.size():
			var t: Array = G.TOOLS[i]
			var own: bool = G.owned.get(t[0], false)
			var cur: bool = G.tool_idx == i
			var txt := "Aktiv" if cur else ("Benutzen" if own else fmt(t[2]) + " M.")
			_row(TOOL_ICONS[i] if i < TOOL_ICONS.size() else "tools", t[1], "%s Fliegen pro Bissen" % str(snappedf(t[3] * 4.0, 0.1)), txt, not cur and (own or G.coins >= t[2]),
				func(): _buy(G.buy_tool(i)))
	else:
		for u in G.UPGRADES:
			var lv := G.up_level(u[0])
			var maxed: bool = lv >= u[5]
			var c := G.up_cost(u)
			_row(UP_ICONS.get(u[0], "star"), "%s  (Stufe %d)" % [u[1], lv], u[2], "Max" if maxed else fmt(c) + " M.", not maxed and G.coins >= c,
				func(): _buy(G.buy_upgrade(u)))


func _fill_talents() -> void:
	if not "TALENTS" in G:
		shop_list.add_child(_label("Talente kommen bald.", 18))
		return
	var intro := _label("Talente sind dauerhafte Stärken. Jede Stufe wird teurer, lohnt sich aber für immer.", 15, CREAM.darkened(0.15))
	intro.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	shop_list.add_child(intro)
	var last_path := ""
	for t in G.TALENTS:
		if t[0] != last_path:
			last_path = t[0]
			var hd := _label(t[1], 22, GOLD)
			shop_list.add_child(_icon_line(PATH_ICONS.get(t[0], "star"), hd, 30))
		var lv: int = G.tal_level(t[2])
		var maxed: bool = lv >= t[7]
		var lock: String = G.tal_lock(t)
		var c: int = G.tal_cost(t)
		var sub: String = t[4] if lock == "" else lock
		var btn := "Max" if maxed else ("Gesperrt" if lock != "" else fmt(c) + " M.")
		_row(TAL_ICONS.get(t[2], "star"), "%s  (%d/%d)" % [t[3], lv, t[7]], sub, btn, not maxed and lock == "" and G.coins >= c,
			func(): _buy(G.buy_talent(t)))
		# Stufen-Balken unter der Zeile
		var b := _bar(GOLD)
		b.custom_minimum_size = Vector2(0, 8)
		b.max_value = t[7]
		b.value = lv
		shop_list.add_child(b)


# ---------------------------------------------------------------- Menü

func _dialog(title_txt: String, w := 600.0, h := 560.0) -> Array:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", _box(PAN2, 24, INK, 4))
	p.set_anchors_preset(Control.PRESET_CENTER)
	p.custom_minimum_size = Vector2(w, h)
	p.position = Vector2(-w / 2, -h / 2)
	p.visible = false
	root.add_child(p)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 12)
	p.add_child(v)
	var head := HBoxContainer.new()
	v.add_child(head)
	var title := _label(title_txt, 30, GOLD)
	title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	head.add_child(title)
	var x := _button("X", Color("7a2b2b"), 24)
	x.custom_minimum_size = Vector2(56, 52)
	x.pressed.connect(func(): S.play("tap", 0.8); p.visible = false)
	head.add_child(x)
	var sc := ScrollContainer.new()
	sc.size_flags_vertical = Control.SIZE_EXPAND_FILL
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	v.add_child(sc)
	var body := VBoxContainer.new()
	body.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	body.add_theme_constant_override("separation", 10)
	sc.add_child(body)
	return [p, body]


func _menu_btn(txt: String, icon_n: String, col: Color, cb: Callable) -> Button:
	var b := _button(txt, col, 20)
	b.icon = icon_tex(icon_n)
	b.expand_icon = true
	b.add_theme_constant_override("icon_max_width", 34)
	b.alignment = HORIZONTAL_ALIGNMENT_LEFT
	b.custom_minimum_size = Vector2(0, 60)
	b.pressed.connect(cb)
	return b


func _build_menu() -> void:
	var d := _dialog("Menü")
	menu_panel = d[0]
	var body: VBoxContainer = d[1]
	body.add_child(_label("Ton", 20, GOLD))
	_mus_btn = _menu_btn("", "sound", PAN, _toggle_music)
	body.add_child(_mus_btn)
	_sfx_btn = _menu_btn("", "sound", PAN, _toggle_sfx)
	body.add_child(_sfx_btn)
	body.add_child(_label("Fortschritt", 20, GOLD))
	body.add_child(_menu_btn("Erfolge & Bestzeiten", "trophy", Color("6b4f1d"), open_ach))
	_rb_btn = _menu_btn("Wiedergeburt", "herb", Color("2f6d5a"), _rebirth_ask)
	body.add_child(_rb_btn)
	body.add_child(_label("Spielstand", 20, GOLD))
	var hint := _label("Spielstand aus der Web-Version holen: Im Web-Spiel Menü öffnen, „Spielstand-Link kopieren“ tippen, dann hier auf den grünen Knopf.", 16, CREAM.darkened(0.15))
	hint.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	body.add_child(hint)
	body.add_child(_menu_btn("Web-Spielstand übernehmen", "folder", Color("2f7d3f"), func():
		_import_result(G.import_from_clipboard())))
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 8)
	body.add_child(row)
	_code_edit = LineEdit.new()
	_code_edit.placeholder_text = "oder Code hier einfügen …"
	_code_edit.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_code_edit.custom_minimum_size = Vector2(0, 56)
	_code_edit.add_theme_font_size_override("font_size", 18)
	_code_edit.add_theme_stylebox_override("normal", _box(Color(1, 1, 1, 0.08), 14, Color(CREAM, 0.3), 2))
	_code_edit.add_theme_stylebox_override("focus", _box(Color(1, 1, 1, 0.12), 14, GOLD, 2))
	_code_edit.add_theme_color_override("font_color", CREAM)
	row.add_child(_code_edit)
	var ok := _button("Übernehmen", Color("2f7d3f"), 18)
	ok.custom_minimum_size = Vector2(150, 56)
	ok.pressed.connect(func():
		_import_result(G.import_code(_code_edit.text))
		_code_edit.text = "")
	row.add_child(ok)
	body.add_child(_menu_btn("Spielstand-Code kopieren", "save", PAN, func():
		DisplayServer.clipboard_set(G.export_code())
		S.play("coin")
		toast("Code kopiert – gut aufheben!", 2.4)))
	body.add_child(_menu_btn("Letzte Übernahme rückgängig", "x", Color("5a3a2a"), func():
		if G.undo_import():
			S.play("buy")
			toast("Alter Spielstand ist zurück.", 2.6)
			refresh()
		else:
			S.play("bonk")
			toast("Es gibt nichts rückgängig zu machen.", 2.4)))


# ---------------------------------------------------------------- Erfolge

func _build_ach() -> void:
	var d := _dialog("Erfolge", 680.0, 600.0)
	ach_panel = d[0]
	_ach_body = d[1]
	var a = G.get("ach")
	if a:
		if true:
			a.unlocked.connect(func(e: Dictionary):
				S.play("fanfare", 1.15, -4.0)
				toast("Erfolg: %s – %s" % [e.n, e.d], 3.5))
			a.new_best.connect(func(sec: float, first: bool):
				S.play("cash")
				toast(("Erste Berg-Zeit: %s" if first else "Neue Bestzeit: %s!") % a.fmt_time(sec), 4.0))


func open_ach() -> void:
	S.play("tap")
	menu_panel.visible = false
	_fill_ach()
	ach_panel.visible = true
	_release_all()


func _fill_ach() -> void:
	for c in _ach_body.get_children():
		c.queue_free()
	var a = G.get("ach")
	if a == null:
		_ach_body.add_child(_label("Noch nicht verfügbar.", 18))
		return
	# Kopf: Titel, Anzahl, nächster Titel
	var top := PanelContainer.new()
	top.add_theme_stylebox_override("panel", _box(Color("6b4f1d"), 16, INK, 3))
	_ach_body.add_child(top)
	var tv := VBoxContainer.new()
	top.add_child(tv)
	var tl := HBoxContainer.new()
	tl.add_theme_constant_override("separation", 10)
	tv.add_child(tl)
	tl.add_child(_icon("medal", 56))
	var tt := VBoxContainer.new()
	tl.add_child(tt)
	tt.add_child(_label(a.title(), 28, GOLD))
	tt.add_child(_label("%d von %d Erfolgen" % [a.count(), a.LIST.size()], 17))
	var nt: Array = a.next_title()
	if nt.size() == 2:
		var b := _bar(GOLD)
		b.max_value = nt[0]
		b.value = a.count()
		tv.add_child(b)
		tv.add_child(_label("Nächster Titel bei %d: %s" % [nt[0], nt[1]], 15, CREAM.darkened(0.15)))
	# Zeiten
	var times := HBoxContainer.new()
	times.add_theme_constant_override("separation", 8)
	_ach_body.add_child(times)
	for e in [["Bestzeit", a.best_time()], ["Letzter Berg", a.last_time()], ["Rest (geschätzt)", a.eta()]]:
		var p := PanelContainer.new()
		p.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		p.add_theme_stylebox_override("panel", _box(Color(1, 1, 1, 0.06), 14, Color(CREAM, 0.2), 2))
		var v := VBoxContainer.new()
		p.add_child(v)
		v.add_child(_icon_line("watch", _label(e[0], 15, CREAM.darkened(0.15)), 24))
		v.add_child(_label(a.fmt_time(e[1]) if e[1] > 0 else "–", 22, GOLD))
		times.add_child(p)
	# Liste: offene zuerst nach Fortschritt, erledigte unten
	var items: Array = a.LIST.duplicate()
	items.sort_custom(func(x, y):
		var dx: bool = a.is_done(x.id)
		var dy: bool = a.is_done(y.id)
		if dx != dy:
			return not dx
		return float(a.progress(x.id)) / x.goal > float(a.progress(y.id)) / y.goal)
	for e in items:
		var done: bool = a.is_done(e.id)
		var p := PanelContainer.new()
		p.add_theme_stylebox_override("panel", _box(Color(0.3, 0.6, 0.25, 0.25) if done else Color(1, 1, 1, 0.06), 14, Color(GOLD, 0.6) if done else Color(CREAM, 0.2), 2))
		_ach_body.add_child(p)
		var h := HBoxContainer.new()
		h.add_theme_constant_override("separation", 12)
		p.add_child(h)
		var ic := _icon(ACH_ICONS.get(e.ic, "star"), 48)
		if not done:
			ic.modulate = Color(1, 1, 1, 0.55)
		h.add_child(ic)
		var v := VBoxContainer.new()
		v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		h.add_child(v)
		v.add_child(_label(e.n, 19, GOLD if done else CREAM))
		var dl := _label(e.d, 14, CREAM.darkened(0.2))
		dl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		v.add_child(dl)
		if not done:
			var b := _bar(Color("7dff8a"))
			b.max_value = e.goal
			b.value = mini(a.progress(e.id), e.goal)
			v.add_child(b)
		h.add_child(_icon("check" if done else "lock", 36))


# ---------------------------------------------------------------- Rückfrage & Wiedergeburt

func _build_confirm() -> void:
	confirm_panel = PanelContainer.new()
	confirm_panel.add_theme_stylebox_override("panel", _box(PAN2, 24, GOLD, 4))
	confirm_panel.set_anchors_preset(Control.PRESET_CENTER)
	confirm_panel.custom_minimum_size = Vector2(560, 300)
	confirm_panel.position = Vector2(-280, -150)
	confirm_panel.visible = false
	root.add_child(confirm_panel)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 16)
	confirm_panel.add_child(v)
	_confirm_lbl = _label("", 20)
	_confirm_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_confirm_lbl.size_flags_vertical = Control.SIZE_EXPAND_FILL
	v.add_child(_confirm_lbl)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 12)
	v.add_child(h)
	var no := _button("Abbrechen", Color("7a2b2b"), 20)
	no.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	no.custom_minimum_size.y = 60
	no.pressed.connect(func(): S.play("tap", 0.8); confirm_panel.visible = false)
	h.add_child(no)
	var yes := _button("Ja", Color("2f7d3f"), 20)
	yes.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	yes.custom_minimum_size.y = 60
	yes.pressed.connect(func():
		confirm_panel.visible = false
		S.play("tap")
		if _confirm_cb.is_valid():
			_confirm_cb.call())
	h.add_child(yes)


func ask(txt: String, cb: Callable) -> void:
	if confirm_panel == null:
		_build_confirm()
	_confirm_lbl.text = txt
	_confirm_cb = cb
	menu_panel.visible = false
	shop_panel.visible = false
	confirm_panel.visible = true
	_release_all()


func _rebirth_ask() -> void:
	if G.rb_gain() < 1:
		S.play("bonk")
		return
	ask(G.rb_info(), func():
		ask("Ganz sicher? Das kann man nicht rückgängig machen.", func():
			if G.rebirth():
				S.play("fanfare", 0.9)
				toast("Wiedergeburt! Jetzt %d Froschperlen." % G.rbp, 4.0)
				refresh()
			else:
				S.play("bonk")))


func _import_result(r: Dictionary) -> void:
	if r.get("ok", false):
		S.play("fanfare")
		menu_panel.visible = false
	else:
		S.play("bonk")
		toast(str(r.get("msg", "Das hat nicht geklappt.")), 3.5)


func open_menu() -> void:
	S.play("tap")
	_apply_sound()
	var g: int = G.rb_gain() if G.has_method("rb_gain") else 0
	_rb_btn.visible = g >= 1
	_rb_btn.text = "Wiedergeburt (+%d Perlen)" % g
	shop_panel.visible = false
	ach_panel.visible = false
	menu_panel.visible = true
	_release_all()


func _toggle_sfx() -> void:
	G.sfx_on = not G.sfx_on
	_apply_sound()
	S.play("tap")
	G.touch()


func _toggle_music() -> void:
	G.music_on = not G.music_on
	_apply_sound()
	S.play("tap")
	toast("Musik an" if G.music_on else "Musik aus", 1.4)
	G.touch()


func _apply_sound() -> void:
	S.set_music(G.music_on)
	S.sfx_on = G.sfx_on
	snd_btn.modulate = Color.WHITE if G.music_on else Color(1, 1, 1, 0.45)
	if _mus_btn:
		_mus_btn.text = "Musik: an" if G.music_on else "Musik: aus"
		_sfx_btn.text = "Geräusche: an" if G.sfx_on else "Geräusche: aus"


func _buy(ok: bool) -> void:
	if ok:
		S.play("buy")
		_fill_shop()
	else:
		S.play("bonk")


static func fmt(n: float) -> String:
	if n >= 1e9:
		return "%.1f Mrd" % (n / 1e9)
	if n >= 1e6:
		return "%.1f Mio" % (n / 1e6)
	if n >= 1e4:
		return "%dk" % int(n / 1000.0)
	return str(int(n))


func refresh() -> void:
	coins_lbl.text = fmt(G.coins)
	var rbp = G.get("rbp")
	_pearl_box.visible = rbp != null and rbp > 0
	if rbp != null:
		pearl_lbl.text = str(rbp)
	if G.get("lv"):
		lvl_lbl.text = "Level %d" % G.lvl
		lvl_bar.value = G.lv.frac()
	var cap := G.bag_cap()
	bag_lbl.text = "Sack %s / %s" % [fmt(G.bag), fmt(cap)]
	bag_bar.max_value = cap
	bag_bar.value = G.bag
	heap_lbl.text = "Fliegenberg %.1f %%" % (G.heap_progress() * 100.0)
	heap_bar.max_value = 1.0
	heap_bar.value = G.heap_progress()


func toast(txt: String, secs := 2.6) -> void:
	toast_lbl.text = txt
	toast_lbl.visible = true
	_toast_t = secs


func _process(dt: float) -> void:
	if _toast_t > 0.0:
		_toast_t -= dt
		if _toast_t <= 0.0:
			toast_lbl.visible = false
	draw_layer.queue_redraw()
	_event_step(dt)


# ---------- Steuerung (Mehrfinger) ----------
func _vp() -> Vector2:
	return root.get_viewport_rect().size


func _joy_home() -> Vector2:
	var s := _vp()
	return Vector2(150, s.y - 150)


func _tongue_center() -> Vector2:
	var s := _vp()
	return Vector2(s.x - 140, s.y - 140)


func _release_all() -> void:
	_joy_id = -1
	_rot_id = -1
	_tongue_id = -1
	move_vec = Vector2.ZERO
	tongue_held = false


func _over_ui(p: Vector2) -> bool:
	if shop_panel.visible or menu_panel.visible or ach_panel.visible or (confirm_panel and confirm_panel.visible):
		return true
	for b in [shop_btn, snd_btn, menu_btn]:
		if b.get_global_rect().has_point(p):
			return true
	return false


func _input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		var p: Vector2 = event.position
		if event.pressed:
			if _over_ui(p):
				return
			if p.distance_to(_tongue_center()) < 110.0 and _tongue_id == -1:
				_tongue_id = event.index
				tongue_held = true
			elif p.x < _vp().x * 0.45 and _joy_id == -1:
				_joy_id = event.index
				_joy_center = p
				_joy_pos = p
			elif _rot_id == -1:
				_rot_id = event.index
				_rot_last = p
		else:
			if event.index == _joy_id:
				_joy_id = -1
				move_vec = Vector2.ZERO
			elif event.index == _tongue_id:
				_tongue_id = -1
				tongue_held = false
			elif event.index == _rot_id:
				_rot_id = -1
	elif event is InputEventScreenDrag:
		if event.index == _joy_id:
			_joy_pos = event.position
			var d: Vector2 = _joy_pos - _joy_center
			var m := 70.0
			if d.length() > m:
				d = d.normalized() * m
			move_vec = d / m
		elif event.index == _rot_id:
			cam_drag += (event.position.x - _rot_last.x) * 0.008
			_rot_last = event.position


func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT or what == NOTIFICATION_APPLICATION_PAUSED:
		_release_all()


func _draw_controls() -> void:
	if shop_panel.visible or menu_panel.visible or ach_panel.visible or (confirm_panel and confirm_panel.visible):
		return
	var c := _joy_home() if _joy_id == -1 else _joy_center
	var a := 0.45 if _joy_id == -1 else 0.85
	draw_layer.draw_circle(c, 78.0, Color(0, 0, 0, 0.22 * a))
	draw_layer.draw_arc(c, 78.0, 0.0, TAU, 48, Color(CREAM, 0.55 * a), 4.0, true)
	var k := c + move_vec * 70.0
	draw_layer.draw_circle(k, 36.0, Color(CREAM, 0.75 * a))
	# Zungen-Knopf
	var tc := _tongue_center()
	var r := 74.0 if not tongue_held else 68.0
	draw_layer.draw_circle(tc + Vector2(0, 7), r, Color("9c3352"))
	draw_layer.draw_circle(tc, r, PINK)
	draw_layer.draw_arc(tc, r, 0.0, TAU, 48, INK, 5.0, true)
	draw_layer.draw_circle(tc + Vector2(-22, -24), 14, Color(1, 1, 1, 0.35))
	# Zungen-Symbol aus dem eigenen Symbol-Set
	var it := icon_tex("tongue")
	if it:
		var sz := r * 1.25
		draw_layer.draw_texture_rect(it, Rect2(tc - Vector2(sz, sz) * 0.5, Vector2(sz, sz)), false)
