extends Node
## Spielstand von Quaxi (Autoload "G").
## Speichert sicher in user://: erst in eine Zwischendatei, dann umbenennen,
## dazu eine Sicherungskopie des letzten guten Stands und 5 ältere Stände
## (alle 5 Minuten). Beim Laden gewinnt der Stand mit dem meisten Fortschritt.
##
## Schnittstelle für die Oberfläche:
##   G.export_code() -> String            Spielstand als Text "QG1.…" (zum Sichern/Kopieren)
##   G.import_code(text) -> Dictionary     nimmt "QG1.…" (Godot) oder "QJ1.…"/Link mit #qj= (Web)
##                                         Rückgabe {ok: bool, msg: String}
##   G.import_from_clipboard() -> Dictionary   wie import_code, mit Text aus der Zwischenablage
##   G.undo_import() -> bool               holt den Stand von vor der letzten Übernahme zurück
##   signal imported(msg)                  nach erfolgreicher Übernahme

signal changed
signal imported(msg: String)
## Wiedergeburt: gain = neue Froschperlen. Danach Berg neu aufbauen (wie nach imported).
signal reborn(gain: int)

const SAVE_PATH := "user://quaxi_jagd.json"
const BACKUP_PATH := "user://quaxi_jagd_backup.json"
const SAVE_VERSION := 2
const SNAP_DIR := "user://staende"
const SNAP_COUNT := 5
const SNAP_EVERY := 300.0
const PRE_IMPORT_PATH := "user://quaxi_vor_uebernahme.json"

# [id, Name, Preis, Fliegen pro Bissen, Reichweite]
const TOOLS := [
	["k0", "Bloße Zunge", 0, 1.0, 2.2],
	["k1", "Zeitungsrolle", 100, 1.2, 2.3],
	["k2", "Fliegenklatsche", 160, 1.35, 2.4],
	["k3", "Holzlöffel", 260, 1.5, 2.5],
	["k4", "Gummihammer", 410, 1.7, 2.6],
	["k5", "Reisigbesen", 660, 1.9, 2.7],
	["k6", "Spitzhacke", 1000, 2.1, 2.8],
	["k7", "Kescher", 1700, 2.4, 2.9],
	["k8", "Laubbläser", 2700, 2.7, 3.0],
	["k9", "Holzhammer", 4300, 3.0, 3.1],
	["k10", "Wasserschlauch", 6900, 3.3, 3.2],
	["k11", "Vorschlaghammer", 11000, 3.7, 3.3],
	["k12", "Fliegen-Bumerang", 18000, 4.2, 3.4],
]

# [id, Name, Beschreibung, Grundpreis, Faktor, max. Stufe]
const UPGRADES := [
	["count", "Großes Maul", "+5 % Fliegen pro Bissen", 300, 1.95, 30],
	["speed", "Schnelle Zunge", "+5 % schneller schnappen", 200, 1.9, 20],
	["bag", "Großer Sack", "+40 % Platz im Sack", 150, 1.85, 25],
	["magnet", "Münz-Magnet", "+10 % Münzen", 600, 2.0, 30],
	["move", "Sprungkraft", "Quaxi hüpft schneller", 80, 1.7, 12],
	["belly", "Schlauer Frosch", "+8 % Erfahrung", 300, 1.9, 15],
]

## Talent-Pfade (wie im Web, nur die Talente, deren Wirkung es hier schon gibt)
## [Pfad-ID, Pfad-Name, id, Name, Beschreibung, Grundpreis, Faktor, max. Stufe, Voraussetzung [id, Stufe] oder null]
## Oberfläche: G.TALENTS, G.tal_level(id), G.tal_cost(t), G.tal_lock(t) -> "" oder Grund, G.buy_talent(t) -> bool
const TALENTS := [
	["wg", "Waage-Pfad", "w1", "Schwere Waage", "+3 % Münzen beim Wiegen pro Stufe", 2000, 1.35, 40, null],
	["gl", "Glücks-Pfad", "l1", "Ereignis-Riecher", "Überraschungen kommen 2 % öfter pro Stufe", 2500, 1.4, 30, null],
	["gl", "Glücks-Pfad", "l2", "Weiser Frosch", "+2 % Erfahrung pro Stufe", 3500, 1.38, 40, null],
	["ms", "Meister-Pfad", "m1", "Meister-Zunge", "+2 % Fliegen pro Bissen pro Stufe", 1000000, 1.3, 50, null],
]

const HEAP_TOTAL := 250000.0

var coins: float = 0.0
var bag: int = 0
var caught: int = 0
var tool_idx: int = 0
var owned: Dictionary = {"k0": true}
var ups: Dictionary = {}
var tal: Dictionary = {}
## Wiedergeburt (wie im Web): Froschperlen = +10 % Fliegen pro Bissen, für immer.
## Neue Perlen gibt es für jeden Berg über der bisherigen Bestmarke (mbest) hinaus.
## Oberfläche: G.rb_gain() -> int, G.rebirth() -> bool, G.rbp, G.rb, G.rb_info() -> String
var rbp := 0
var rb := 0
var rb_cash := 0
var mbest := 0
var mountains_total := 0
var _last_md := -1
var heap_left: float = HEAP_TOTAL
var heap_cells: PackedFloat32Array = PackedFloat32Array()
var mountains_done: int = 0
var play_time: float = 0.0
var music_on := true
var sfx_on := true
## Erfolge & Statistik (Logik in scripts/sys/achievements.gd, erreichbar als G.ach)
var ach_done: Dictionary = {}
var stats: Dictionary = {}
var mt_best := 0.0
var mt_last := 0.0
var mt_run: Dictionary = {}
var ach: Node
## Level & Erfahrung (Logik in scripts/sys/level.gd, erreichbar als G.lv)
var lvl := 1
var xp := 0
var mt_q := 0
var lv: Node
## Ereignisse (Logik in scripts/sys/events.gd, erreichbar als G.evs)
var ev: Dictionary = {}
var evc: Dictionary = {}
var evs: Node
## Roh-Spielstand aus der Web-Version (für spätere Systeme: Talente, Haustiere …)
var web: Dictionary = {}

var _dirty := false
var _save_t := 0.0
var _snap_t := 0.0


func _ready() -> void:
	load_game()
	ach = preload("res://scripts/sys/achievements.gd").new()
	ach.name = "Ach"
	ach.setup(self)
	add_child(ach)
	lv = preload("res://scripts/sys/level.gd").new()
	lv.name = "Lv"
	lv.setup(self)
	add_child(lv)
	evs = preload("res://scripts/sys/events.gd").new()
	evs.name = "Evs"
	evs.setup(self)
	add_child(evs)


func _process(dt: float) -> void:
	play_time += dt
	_save_t += dt
	_snap_t += dt
	if _last_md >= 0 and mountains_done > _last_md:
		mountains_total += mountains_done - _last_md
		mbest = maxi(mbest, mountains_done)
		touch()
	_last_md = mountains_done
	if _dirty and _save_t > 3.0:
		save_game()


func _notification(what: int) -> void:
	# beim Wechsel in den Hintergrund (iPhone/iPad) sofort speichern
	if what == NOTIFICATION_APPLICATION_PAUSED or what == NOTIFICATION_APPLICATION_FOCUS_OUT or what == NOTIFICATION_WM_CLOSE_REQUEST:
		save_game()


func touch() -> void:
	_dirty = true
	changed.emit()


func up_level(id: String) -> int:
	return int(ups.get(id, 0))


func up_cost(u: Array) -> int:
	return int(round(u[3] * pow(u[4], up_level(u[0]))))


func tool_now() -> Array:
	return TOOLS[tool_idx]


func flies_per_bite() -> float:
	return tool_now()[3] * (1.0 + 0.05 * up_level("count")) * (1.0 + 0.02 * tal_level("m1")) * (1.0 + 0.1 * rbp)


func rb_gain() -> int:
	return maxi(0, mbest - rb_cash)


func rb_info() -> String:
	return "Münzen, Werkzeuge und Upgrades starten neu, der Berg auch. Level, Erfolge, Talente und Bestzeiten bleiben. Du bekommst +%d Froschperle(n) = +%d %% Fliegen pro Bissen – für immer." % [rb_gain(), rb_gain() * 10]


func rebirth() -> bool:
	var gn := rb_gain()
	if gn < 1:
		return false
	# Stand davor aufheben (wie im Web KEY_rb)
	var f := FileAccess.open("user://quaxi_vor_wiedergeburt.json", FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(to_dict()))
		f.close()
	rbp += gn
	rb += 1
	rb_cash = mbest
	coins = 0.0
	owned = {"k0": true}
	tool_idx = 0
	ups = {}
	bag = 0
	mountains_done = 0
	_last_md = 0
	heap_left = HEAP_TOTAL
	heap_cells = PackedFloat32Array()
	mt_run = {}
	mt_q = 0
	if ach:
		ach.resync()
	if lv:
		lv.resync()
	touch()
	save_game()
	reborn.emit(gn)
	return true


## Erfahrungs-Faktor für Bissen (Upgrade) und für alles (Talent)
func xp_bite_mult() -> float:
	return 1.0 + 0.08 * up_level("belly")


func xp_mult() -> float:
	return (1.0 + 0.02 * tal_level("l2")) * (2.0 if evs and evs.is_on("xp") else 1.0)


func tal_level(id: String) -> int:
	return int(tal.get(id, 0))


func tal_cost(t: Array) -> int:
	return int(round(t[5] * pow(t[6], tal_level(t[2]))))


func tal_lock(t: Array) -> String:
	var r = t[8]
	if r == null:
		return ""
	if tal_level(r[0]) >= r[1]:
		return ""
	for o in TALENTS:
		if o[2] == r[0]:
			return "Erst %s auf Stufe %d" % [o[3], r[1]]
	return "Gesperrt"


func buy_talent(t: Array) -> bool:
	if tal_level(t[2]) >= t[7] or tal_lock(t) != "":
		return false
	var c := tal_cost(t)
	if coins < c:
		return false
	coins -= c
	tal[t[2]] = tal_level(t[2]) + 1
	touch()
	return true


func bite_cooldown() -> float:
	return 0.55 / (1.0 + 0.05 * up_level("speed"))


func bag_cap() -> int:
	return int(round(40.0 * pow(1.4, up_level("bag"))))


func coins_per_fly() -> float:
	return 1.0 * (1.0 + 0.1 * up_level("magnet")) * (1.0 + 0.5 * mountains_done) * (1.0 + 0.03 * tal_level("w1")) * (1.5 if evs and evs.is_on("waage") else 1.0)


func move_speed() -> float:
	return 6.0 * (1.0 + 0.06 * up_level("move"))


func heap_progress() -> float:
	return clampf(1.0 - heap_left / HEAP_TOTAL, 0.0, 1.0)


func buy_tool(i: int) -> bool:
	var t: Array = TOOLS[i]
	if owned.get(t[0], false):
		tool_idx = i
		touch()
		return true
	if coins < t[2]:
		return false
	coins -= t[2]
	owned[t[0]] = true
	tool_idx = i
	touch()
	return true


func buy_upgrade(u: Array) -> bool:
	if up_level(u[0]) >= u[5]:
		return false
	var c := up_cost(u)
	if coins < c:
		return false
	coins -= c
	ups[u[0]] = up_level(u[0]) + 1
	touch()
	return true


func to_dict() -> Dictionary:
	return {
		"v": SAVE_VERSION,
		"coins": coins, "bag": bag, "caught": caught,
		"tool_idx": tool_idx, "owned": owned, "ups": ups, "tal": tal,
		"heap_left": heap_left, "heap_cells": Array(heap_cells),
		"mountains_done": mountains_done, "play_time": play_time,
		"music_on": music_on, "sfx_on": sfx_on,
		"ach_done": ach_done, "stats": stats,
		"mt_best": mt_best, "mt_last": mt_last, "mt_run": mt_run,
		"lvl": lvl, "xp": xp, "mt_q": mt_q, "ev": ev, "evc": evc,
		"rbp": rbp, "rb": rb, "rb_cash": rb_cash, "mbest": mbest, "mountains_total": mountains_total,
		"web": web,
		"saved_at": Time.get_unix_time_from_system(),
	}


func _num(v, def: float) -> float:
	if v is float or v is int:
		var f := float(v)
		if is_nan(f) or is_inf(f):
			return def
		return f
	if v is String and v.is_valid_float():
		return float(v)
	return def


func _dict(v) -> Dictionary:
	return v if v is Dictionary else {}


func migrate(d: Dictionary) -> Dictionary:
	var v := int(_num(d.get("v", 1), 1))
	if v < 2:
		# v1 -> v2: neues Feld "web", sonst gleich
		d["web"] = {}
	d["v"] = SAVE_VERSION
	return d


func from_dict(d: Dictionary) -> void:
	d = migrate(d.duplicate())
	coins = maxf(0.0, _num(d.get("coins"), 0.0))
	bag = maxi(0, int(_num(d.get("bag"), 0)))
	caught = maxi(0, int(_num(d.get("caught"), 0)))
	tool_idx = clampi(int(_num(d.get("tool_idx"), 0)), 0, TOOLS.size() - 1)
	owned = _dict(d.get("owned"))
	owned["k0"] = true
	ups = {}
	var u := _dict(d.get("ups"))
	for up in UPGRADES:
		var lv := clampi(int(_num(u.get(up[0]), 0)), 0, up[5])
		if lv > 0:
			ups[up[0]] = lv
	tal = {}
	var tl := _dict(d.get("tal"))
	for t in TALENTS:
		var lv := clampi(int(_num(tl.get(t[2]), 0)), 0, t[7])
		if lv > 0:
			tal[t[2]] = lv
	if not owned.get(TOOLS[tool_idx][0], false):
		tool_idx = 0
	heap_left = clampf(_num(d.get("heap_left"), HEAP_TOTAL), 0.0, HEAP_TOTAL)
	var hc = d.get("heap_cells", [])
	heap_cells = PackedFloat32Array(hc) if hc is Array else PackedFloat32Array()
	mountains_done = maxi(0, int(_num(d.get("mountains_done"), 0)))
	play_time = maxf(0.0, _num(d.get("play_time"), 0.0))
	music_on = bool(d.get("music_on", true))
	sfx_on = bool(d.get("sfx_on", true))
	web = _dict(d.get("web"))
	ach_done = _dict(d.get("ach_done"))
	stats = {}
	var st := _dict(d.get("stats"))
	for k in st:
		stats[k] = maxi(0, int(_num(st[k], 0)))
	mt_best = maxf(0.0, _num(d.get("mt_best"), 0.0))
	mt_last = maxf(0.0, _num(d.get("mt_last"), 0.0))
	mt_run = _dict(d.get("mt_run"))
	lvl = maxi(1, int(_num(d.get("lvl"), 1)))
	xp = maxi(0, int(_num(d.get("xp"), 0)))
	mt_q = clampi(int(_num(d.get("mt_q"), int(floor(heap_progress() * 4.0)))), 0, 3)
	ev = _dict(d.get("ev"))
	if not ev.is_empty():
		ev = {"id": String(ev.get("id", "")), "end": _num(ev.get("end"), 0.0), "nxt": _num(ev.get("nxt"), play_time + 300.0), "n": int(_num(ev.get("n"), 0))}
	evc = _dict(d.get("evc"))
	rbp = maxi(0, int(_num(d.get("rbp"), 0)))
	rb = maxi(0, int(_num(d.get("rb"), 0)))
	mountains_total = maxi(mountains_done, int(_num(d.get("mountains_total"), mountains_done)))
	mbest = maxi(mountains_done, int(_num(d.get("mbest"), mountains_done)))
	rb_cash = clampi(int(_num(d.get("rb_cash"), 0)), 0, mbest)
	_last_md = mountains_done
	# Beobachter neu ansetzen, sonst zählt ein geladener Stand als riesiger Bissen
	if ach:
		ach.resync()
	if lv:
		lv.resync()


func save_game() -> void:
	_dirty = false
	_save_t = 0.0
	var txt := JSON.stringify(to_dict())
	var tmp := SAVE_PATH + ".tmp"
	var f := FileAccess.open(tmp, FileAccess.WRITE)
	if f == null:
		push_warning("Speichern fehlgeschlagen: %s" % FileAccess.get_open_error())
		return
	f.store_string(txt)
	f.close()
	var dir := DirAccess.open("user://")
	if dir.file_exists(SAVE_PATH.get_file()):
		dir.copy(SAVE_PATH, BACKUP_PATH)
	dir.rename(tmp.get_file(), SAVE_PATH.get_file())
	if _snap_t >= SNAP_EVERY:
		_snap_t = 0.0
		_snapshot(txt)


func _snapshot(txt: String) -> void:
	DirAccess.make_dir_recursive_absolute(SNAP_DIR)
	var dir := DirAccess.open(SNAP_DIR)
	if dir == null:
		return
	# älteste weg, Rest eins nach hinten
	for i in range(SNAP_COUNT, 1, -1):
		var src := "stand_%d.json" % (i - 1)
		if dir.file_exists(src):
			dir.rename(src, "stand_%d.json" % i)
	var f := FileAccess.open(SNAP_DIR + "/stand_1.json", FileAccess.WRITE)
	if f:
		f.store_string(txt)
		f.close()


func _read(path: String) -> Dictionary:
	if not FileAccess.file_exists(path):
		return {}
	var f := FileAccess.open(path, FileAccess.READ)
	if f == null:
		return {}
	return _parse(f.get_as_text())


static func _parse(txt: String) -> Dictionary:
	var j := JSON.new()
	if j.parse(txt) != OK:
		return {}
	return j.data if j.data is Dictionary else {}


static func progress_of(d: Dictionary) -> float:
	# Fortschritt wächst nur: Wiedergeburten, dann Berge insgesamt, dann gefangene Fliegen
	var md := float(d.get("mountains_done", 0))
	var mt := maxf(md, float(d.get("mountains_total", md)))
	return float(d.get("rb", 0)) * 1.0e15 + mt * 1.0e11 + float(d.get("caught", 0))


func load_game() -> void:
	var paths := [SAVE_PATH, BACKUP_PATH]
	for i in range(1, SNAP_COUNT + 1):
		paths.append(SNAP_DIR + "/stand_%d.json" % i)
	var best := {}
	var best_p := -1.0
	for p in paths:
		var d := _read(p)
		if d.is_empty() or not d.has("coins"):
			continue
		var pr := progress_of(d)
		# bei Gleichstand gewinnt der zuerst gefundene (= neueste Datei)
		if pr > best_p:
			best_p = pr
			best = d
	if not best.is_empty():
		from_dict(best)


# ---------- Spielstand als Text (sichern / übernehmen) ----------

static func _b64url_enc(txt: String) -> String:
	var b := Marshalls.raw_to_base64(txt.to_utf8_buffer())
	return b.replace("+", "-").replace("/", "_").replace("=", "")


static func _b64url_dec(s: String) -> String:
	var b := s.replace("-", "+").replace("_", "/")
	while b.length() % 4 != 0:
		b += "="
	var raw := Marshalls.base64_to_raw(b)
	return raw.get_string_from_utf8() if raw.size() > 0 else ""


func export_code() -> String:
	# ohne heap_cells: der Berg wird beim Laden aus heap_left nachgebaut (hält den Code klein)
	var d := to_dict()
	d.erase("heap_cells")
	return "QG1." + _b64url_enc(JSON.stringify(d))


static func _find_code(text: String, prefix: String) -> String:
	var re := RegEx.new()
	re.compile(prefix + "\\.([A-Za-z0-9_-]+)")
	var m := re.search(text)
	return m.get_string(1) if m else ""


func import_code(text: String) -> Dictionary:
	text = text.strip_edges()
	var g := _find_code(text, "QG1")
	if g != "":
		var d := _parse(_b64url_dec(g))
		if not d.has("coins"):
			return {"ok": false, "msg": "Der Code ist kaputt oder unvollständig."}
		_keep_pre_import()
		from_dict(d)
		return _after_import("Spielstand übernommen!")
	var w := _find_code(text, "QJ1")
	if w == "":
		var re := RegEx.new()
		re.compile("#qj=([A-Za-z0-9_.-]+)")
		var m := re.search(text)
		if m:
			w = _find_code(m.get_string(1), "QJ1")
	if w != "":
		var d := _parse(_b64url_dec(w))
		if d.is_empty():
			return {"ok": false, "msg": "Der Web-Code ist kaputt oder unvollständig."}
		_keep_pre_import()
		from_web(d)
		return _after_import("Web-Spielstand übernommen: %d Münzen, %d Berge." % [int(coins), mountains_done])
	return {"ok": false, "msg": "Kein Spielstand-Code gefunden (er beginnt mit QJ1. oder QG1.)."}


func import_from_clipboard() -> Dictionary:
	return import_code(DisplayServer.clipboard_get())


func _keep_pre_import() -> void:
	var f := FileAccess.open(PRE_IMPORT_PATH, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(to_dict()))
		f.close()


## Nach Übernahme/Rückgängig gilt der neue Stand, auch wenn er weniger Fortschritt hat:
## alte Sicherungen weg (der Stand davor liegt in PRE_IMPORT_PATH).
func _clear_history() -> void:
	var dir := DirAccess.open("user://")
	if dir and dir.file_exists(BACKUP_PATH.get_file()):
		dir.remove(BACKUP_PATH.get_file())
	var sd := DirAccess.open(SNAP_DIR)
	if sd:
		for i in range(1, SNAP_COUNT + 1):
			var f := "stand_%d.json" % i
			if sd.file_exists(f):
				sd.remove(f)


func _after_import(msg: String) -> Dictionary:
	touch()
	save_game()
	_clear_history()
	imported.emit(msg)
	return {"ok": true, "msg": msg}


func undo_import() -> bool:
	var d := _read(PRE_IMPORT_PATH)
	if d.is_empty():
		return false
	from_dict(d)
	touch()
	save_game()
	_clear_history()
	return true


## Web-Spielstand (localStorage "quaxijagd1") auf die Godot-Werte abbilden.
func from_web(w: Dictionary) -> void:
	var d := {}
	d["coins"] = _num(w.get("coins"), 0.0)
	d["caught"] = _num(w.get("caught"), 0.0)
	d["bag"] = _num(w.get("bag"), 0.0)
	# Werkzeuge: gleiche IDs k1..k12; das beste gekaufte wird ausgerüstet
	var items := _dict(w.get("items"))
	var own := {"k0": true}
	var best := 0
	for i in TOOLS.size():
		var id: String = TOOLS[i][0]
		if items.get(id, 0):
			own[id] = true
			best = i
	d["owned"] = own
	d["tool_idx"] = best
	# Upgrades: Web "tspeed" heißt hier "speed"
	var wu := _dict(w.get("up"))
	var names := {"speed": "tspeed", "count": "count", "bag": "bag", "magnet": "magnet", "move": "move", "belly": "belly"}
	var u := {}
	for k in names:
		u[k] = _num(wu.get(names[k]), 0.0)
	d["ups"] = u
	d["tal"] = _dict(w.get("tal"))
	# Web: hp.n = Berg in diesem Leben, mdone = alle Berge, mbest = Bestmarke
	var whp := _dict(w.get("hp"))
	d["mountains_done"] = _num(whp.get("n"), 0.0)
	d["mountains_total"] = _num(w.get("mdone"), 0.0)
	d["mbest"] = _num(w.get("mbest"), 0.0)
	d["rbp"] = _num(w.get("rbp"), 0.0)
	d["rb"] = _num(w.get("rb"), 0.0)
	d["rb_cash"] = _num(w.get("rbCash"), 0.0)
	# Berg-Fortschritt anteilig übernehmen
	var hp := _dict(w.get("hp"))
	var tot := _num(hp.get("total"), 0.0)
	if tot > 0.0:
		d["heap_left"] = HEAP_TOTAL * clampf(_num(hp.get("left"), tot) / tot, 0.0, 1.0)
	d["heap_cells"] = []
	var wst := _dict(w.get("st"))
	d["play_time"] = maxf(play_time, _num(wst.get("play"), 0.0))
	# Erfolge mit gleicher ID und Statistik mitnehmen
	var wa := _dict(w.get("ach"))
	var ad := ach_done.duplicate()
	if ach:
		for a in ach.LIST:
			if wa.get(a["id"], false):
				ad[a["id"]] = true
	d["ach_done"] = ad
	d["stats"] = {
		"bites": maxi(int(stats.get("bites", 0)), int(_num(wst.get("bites"), 0))),
		"loads": int(stats.get("loads", 0)),
		"beat": maxi(int(stats.get("beat", 0)), int(_num(w.get("mtbI"), 0))),
	}
	d["lvl"] = maxi(lvl, int(_num(w.get("lvl"), 1)))
	d["xp"] = int(_num(w.get("xp"), 0)) if int(_num(w.get("lvl"), 1)) >= lvl else xp
	d["mt_best"] = mt_best
	d["mt_last"] = mt_last
	d["music_on"] = music_on
	d["sfx_on"] = sfx_on
	d["web"] = w
	d["v"] = SAVE_VERSION
	from_dict(d)
	bag = mini(bag, bag_cap())
