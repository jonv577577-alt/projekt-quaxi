extends Node
## Spielstand von Quaxi (Autoload "G").
## Speichert sicher in user://: erst in eine Zwischendatei, dann umbenennen,
## dazu eine Sicherungskopie des letzten guten Stands.

signal changed

const SAVE_PATH := "user://quaxi_jagd.json"
const BACKUP_PATH := "user://quaxi_jagd_backup.json"
const SAVE_VERSION := 1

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
]

const HEAP_TOTAL := 250000.0

var coins: float = 0.0
var bag: int = 0
var caught: int = 0
var tool_idx: int = 0
var owned: Dictionary = {"k0": true}
var ups: Dictionary = {}
var heap_left: float = HEAP_TOTAL
var heap_cells: PackedFloat32Array = PackedFloat32Array()
var mountains_done: int = 0
var play_time: float = 0.0
var music_on := true
var sfx_on := true

var _dirty := false
var _save_t := 0.0


func _ready() -> void:
	load_game()


func _process(dt: float) -> void:
	play_time += dt
	_save_t += dt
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
	return tool_now()[3] * (1.0 + 0.05 * up_level("count"))


func bite_cooldown() -> float:
	return 0.55 / (1.0 + 0.05 * up_level("speed"))


func bag_cap() -> int:
	return int(round(40.0 * pow(1.4, up_level("bag"))))


func coins_per_fly() -> float:
	return 1.0 * (1.0 + 0.1 * up_level("magnet")) * (1.0 + 0.5 * mountains_done)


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
		"tool_idx": tool_idx, "owned": owned, "ups": ups,
		"heap_left": heap_left, "heap_cells": Array(heap_cells),
		"mountains_done": mountains_done, "play_time": play_time,
		"music_on": music_on, "sfx_on": sfx_on,
		"saved_at": Time.get_unix_time_from_system(),
	}


func from_dict(d: Dictionary) -> void:
	coins = float(d.get("coins", 0.0))
	bag = int(d.get("bag", 0))
	caught = int(d.get("caught", 0))
	tool_idx = clampi(int(d.get("tool_idx", 0)), 0, TOOLS.size() - 1)
	owned = d.get("owned", {"k0": true})
	ups = d.get("ups", {})
	heap_left = float(d.get("heap_left", HEAP_TOTAL))
	heap_cells = PackedFloat32Array(d.get("heap_cells", []))
	mountains_done = int(d.get("mountains_done", 0))
	play_time = float(d.get("play_time", 0.0))
	music_on = bool(d.get("music_on", true))
	sfx_on = bool(d.get("sfx_on", true))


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


func _read(path: String) -> Dictionary:
	if not FileAccess.file_exists(path):
		return {}
	var f := FileAccess.open(path, FileAccess.READ)
	if f == null:
		return {}
	var data = JSON.parse_string(f.get_as_text())
	return data if data is Dictionary else {}


func load_game() -> void:
	var d := _read(SAVE_PATH)
	if d.is_empty():
		d = _read(BACKUP_PATH)
	if not d.is_empty():
		from_dict(d)
