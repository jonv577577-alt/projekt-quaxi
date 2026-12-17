extends Node
## Zufalls-Ereignisse am Berg wie im Web (läuft als Kind von G: G.evs).
## Alle 10–16 Min. Spielzeit (erstes nach 5 Min.) startet ein zufälliges Ereignis.
## Nur Ereignisse, deren Wirkung es hier schon gibt. Talent l1 „Ereignis-Riecher“: 2 % öfter pro Stufe.
##
## Schnittstelle für die Oberfläche:
##   G.evs.EV                         {id: [Emoji, Name, Text, Dauer s]}
##   G.evs.active() -> String         laufendes Ereignis ("" = keins)
##   G.evs.is_on(id) -> bool
##   G.evs.remaining() -> int         Restsekunden des laufenden Ereignisses
##   G.evs.label() -> String          z. B. "⚖️ Waage-Glückstag · 1:12" ("" = keins) – für eine Leiste
##   signal started(id, d)            d = Eintrag aus EV → Toast "⚖️ Waage-Glückstag! …"
##   signal ended(id, d)              → Toast "… ist vorbei."
## Gespeichert in G.ev = {id, end, nxt, n} (Zeiten in G.play_time) und G.evc = {id: Anzahl}.

signal started(id: String, d: Array)
signal ended(id: String, d: Array)

const EV := {
	"waage": ["⚖️", "Waage-Glückstag", "Die Spinne zahlt ×1,5 Münzen fürs Wiegen!", 90],
	"xp": ["⭐", "Zungen-Rausch", "Doppelte Erfahrung für alles!", 60],
}

var _g: Node
var _t := 0.0


func setup(g: Node) -> void:
	_g = g


func active() -> String:
	var e: Dictionary = _g.ev
	if e.is_empty() or String(e.get("id", "")) == "":
		return ""
	return e["id"] if _g.play_time < float(e.get("end", 0)) else ""


func is_on(id: String) -> bool:
	return active() == id


func remaining() -> int:
	if active() == "":
		return 0
	return int(ceil(float(_g.ev["end"]) - _g.play_time))


func label() -> String:
	var id := active()
	if id == "":
		return ""
	var r := remaining()
	return "%s %s · %d:%02d" % [EV[id][0], EV[id][1], r / 60, r % 60]


func start(id: String) -> void:
	if not EV.has(id):
		return
	var d: Array = EV[id]
	var pl: float = _g.play_time
	var gap: float = (600.0 + randf() * 360.0) / (1.0 + 0.02 * _g.tal_level("l1"))
	_g.ev = {"id": id, "end": pl + d[3], "nxt": pl + d[3] + gap, "n": int(_g.ev.get("n", 0)) + 1}
	_g.evc[id] = int(_g.evc.get(id, 0)) + 1
	_g.touch()
	started.emit(id, d)


func _process(dt: float) -> void:
	if _g == null:
		return
	_t += dt
	if _t < 1.0:
		return
	_t = 0.0
	var e: Dictionary = _g.ev
	var pl: float = _g.play_time
	if e.is_empty():
		_g.ev = {"id": "", "end": 0.0, "nxt": pl + 300.0, "n": 0}
		return
	var id := String(e.get("id", ""))
	if id != "" and pl >= float(e.get("end", 0)):
		e["id"] = ""
		_g.touch()
		if EV.has(id):
			ended.emit(id, EV[id])
	if String(e.get("id", "")) == "" and pl >= float(e.get("nxt", 0)):
		var ks := EV.keys()
		start(ks[randi() % ks.size()])
