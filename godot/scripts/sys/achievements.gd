extends Node
## Erfolge, Titel, Statistik und Bestzeiten pro Berg (läuft als Kind von G: G.ach).
## Beobachtet nur den Spielstand, braucht keine Aufrufe aus main.gd.
##
## Schnittstelle für die Oberfläche:
##   G.ach.LIST                      Array von {id, ic, n, d, goal}
##   G.ach.progress(id) -> int       aktueller Wert (für Balken: min(progress, goal) / goal)
##   G.ach.is_done(id) -> bool
##   G.ach.count() -> int            freigeschaltete Erfolge
##   G.ach.title() -> String         Titel nach Anzahl Erfolge
##   G.ach.next_title() -> Array     [benötigte Anzahl, Titel] oder [] wenn alles erreicht
##   G.ach.best_time() -> float      beste Zeit für einen frisch begonnenen Berg in s (0 = noch keine)
##   G.ach.last_time() -> float      Zeit des zuletzt geschafften Bergs in s (0 = keine)
##   G.ach.eta() -> float            geschätzte Restzeit für den aktuellen Berg in s (0 = noch unbekannt)
##   G.ach.fmt_time(s) -> String     "3 Std. 12 Min."
##   signal unlocked(a: Dictionary)  neuer Erfolg (a = Eintrag aus LIST)
##   signal new_best(sec, first)    neue Bestzeit (first = erste gemessene Zeit)
## Gespeichert wird in G: G.ach_done, G.stats {bites, loads}, G.mt_best, G.mt_last, G.mt_run.

signal unlocked(a: Dictionary)
signal new_best(sec: float, first: bool)

const TITLES := [
	[0, "Kaulquappe"], [4, "Fliegen-Schnapper"], [8, "Zungen-Profi"], [13, "Berg-Fresser"],
	[18, "Fliegen-Meister"], [24, "Sumpf-König"], [30, "Legende vom Teich"],
]

var LIST: Array = []
var _g: Node
var _last_caught := -1
var _last_bag := 0
var _last_coins := 0.0
var _last_mt := -1
var _check_t := 0.0
var _eta: Array = []
var _eta_t := 0.0


func _init() -> void:
	# gleiche IDs wie im Web, damit Erfolge bei der Übernahme mitkommen
	var A := func(id: String, ic: String, n: String, d: String, goal: int) -> void:
		LIST.append({"id": id, "ic": ic, "n": n, "d": d, "goal": goal})
	var f := [[1, "Erster Bissen"], [100, "Kleiner Hunger"], [1000, "Fliegenfreund"], [10000, "Vielfraß"],
		[100000, "Nimmersatt"], [1000000, "Millionen-Maul"], [10000000, "Berg-Verschlinger"]]
	for i in f.size():
		A.call("f%d" % i, "🪰", f[i][1], "%s Fliegen gefressen" % _num(f[i][0]), f[i][0])
	var b := [[100, "Zungen-Training"], [1000, "Schnapp-Profi"], [10000, "Zungen-Marathon"], [100000, "Zunge aus Stahl"], [1000000, "Ewiger Schnapper"]]
	for i in b.size():
		A.call("b%d" % i, "👅", b[i][1], "%s Mal geschnappt" % _num(b[i][0]), b[i][0])
	var t := [[1, "Erstes Werkzeug"], [5, "Werkzeugkiste"], [10, "Handwerker"]]
	for i in t.size():
		A.call("t%d" % i, "⚒️", t[i][1], "%d Werkzeug%s gekauft" % [t[i][0], "e" if t[i][0] > 1 else ""], t[i][0])
	A.call("tg", "⚒️", "Alle Werkzeuge", "Jedes Werkzeug im Laden gekauft", 12)
	var m := [[1, "Gipfelstürmer"], [3, "Bergsammler"], [5, "Gebirgsfresser"], [7, "Riesenbezwinger"]]
	for i in m.size():
		A.call("m%d" % i, "🏔️", m[i][1], "%d Berg%s ganz abgefressen" % [m[i][0], "e" if m[i][0] > 1 else ""], m[i][0])
	var p := [[3600, "Eine Stunde"], [36000, "Zehn Stunden"], [360000, "Hundert Stunden"]]
	for i in p.size():
		A.call("p%d" % i, "⏱️", p[i][1], "%d Std. gespielt" % (p[i][0] / 3600), p[i][0])
	var w := [[10, "Wiege-Anfänger"], [100, "Waagen-Stammgast"], [1000, "Spinnen-Freund"], [10000, "Waagen-Legende"]]
	for i in w.size():
		A.call("w%d" % i, "⚖️", w[i][1], "%s Ladungen gewogen" % _num(w[i][0]), w[i][0])
	A.call("ug", "💪", "Voll trainiert", "Ein Upgrade auf höchster Stufe", 1)
	A.call("r0", "⏱️", "Stoppuhr-Frosch", "Einen frisch begonnenen Berg ganz abgefressen (Zeit gemessen)", 1)
	A.call("r1", "⏱️", "Schneller als gestern", "Die eigene Bestzeit einmal geschlagen", 1)
	A.call("r2", "⏱️", "Rekordjäger", "Die eigene Bestzeit 5 Mal geschlagen", 5)


static func _num(n: int) -> String:
	var s := str(n)
	var out := ""
	while s.length() > 3:
		out = "." + s.substr(s.length() - 3) + out
		s = s.substr(0, s.length() - 3)
	return s + out


static func fmt_time(sec: float) -> String:
	var s := int(sec)
	var h := s / 3600
	var mi := (s % 3600) / 60
	return ("%d Std. %d Min." % [h, mi]) if h > 0 else ("%d Min." % mi)


## nach Laden/Übernahme: Vergleichswerte neu setzen
func resync() -> void:
	_last_caught = -1
	_last_mt = -1
	_last_bag = 0
	_eta.clear()


func setup(g: Node) -> void:
	_g = g


func progress(id: String) -> int:
	var g := _g
	match id.substr(0, 1):
		"f": return g.caught
		"b": return int(g.stats.get("bites", 0))
		"t": return g.owned.size() - 1
		"m": return g.mountains_total
		"p": return int(g.play_time)
		"w": return int(g.stats.get("loads", 0))
		"u":
			for u in g.UPGRADES:
				if g.up_level(u[0]) >= u[5]:
					return 1
			return 0
		"r":
			if id == "r0":
				return 1 if g.mt_best > 0.0 else 0
			return int(g.stats.get("beat", 0))
	return 0


func is_done(id: String) -> bool:
	return _g.ach_done.has(id)


func count() -> int:
	var n := 0
	for a in LIST:
		if _g.ach_done.has(a["id"]):
			n += 1
	return n


func title() -> String:
	var n := count()
	var t: String = TITLES[0][1]
	for x in TITLES:
		if n >= x[0]:
			t = x[1]
	return t


func next_title() -> Array:
	var n := count()
	for x in TITLES:
		if x[0] > n:
			return x
	return []


func best_time() -> float:
	return _g.mt_best


func last_time() -> float:
	return _g.mt_last


func eta() -> float:
	if _eta.size() < 2:
		return 0.0
	var a: Array = _eta[0]
	var z: Array = _eta[_eta.size() - 1]
	var dt: float = z[0] - a[0]
	var d: float = a[1] - z[1]
	if dt < 180.0 or d <= 0.0:
		return 0.0
	return _g.heap_left / (d / dt)


func check() -> void:
	var neu := false
	for a in LIST:
		if _g.ach_done.has(a["id"]):
			continue
		if progress(a["id"]) >= a["goal"]:
			_g.ach_done[a["id"]] = true
			neu = true
			unlocked.emit(a)
	if neu:
		_g.touch()


func _process(dt: float) -> void:
	if _g == null:
		return
	var g := _g
	# Bissen: jede Zunahme der gefangenen Fliegen ist ein erfolgreicher Bissen
	if _last_caught >= 0 and g.caught > _last_caught:
		g.stats["bites"] = int(g.stats.get("bites", 0)) + 1
	_last_caught = g.caught
	# Ladung gewogen: Sack geht auf 0 und Münzen steigen
	if _last_bag > 0 and g.bag == 0 and g.coins > _last_coins:
		g.stats["loads"] = int(g.stats.get("loads", 0)) + 1
	_last_bag = g.bag
	_last_coins = g.coins
	# Berg-Zeit
	if _last_mt >= 0 and g.mountains_done > _last_mt:
		_mountain_finished()
	_last_mt = g.mountains_done
	var run: Dictionary = g.mt_run
	if run.is_empty() or int(run.get("n", -1)) != g.mountains_done:
		g.mt_run = {"n": g.mountains_done, "s": g.play_time, "f": g.heap_left >= g.HEAP_TOTAL * 0.995}
		_eta.clear()
	# Tempo-Messung für die Restzeit (alle 10 s, Fenster 10 Min.)
	_eta_t += dt
	if _eta_t >= 10.0:
		_eta_t = 0.0
		_eta.append([g.play_time, g.heap_left])
		while _eta.size() > 61:
			_eta.pop_front()
	_check_t += dt
	if _check_t >= 1.0:
		_check_t = 0.0
		check()


func _mountain_finished() -> void:
	var g := _g
	var run: Dictionary = g.mt_run
	g.mt_run = {}
	if run.is_empty() or not run.get("f", false):
		return
	var d: float = g.play_time - float(run.get("s", g.play_time))
	if d < 60.0:
		return
	g.mt_last = d
	var first: bool = g.mt_best <= 0.0
	if first or d < g.mt_best:
		if not first:
			g.stats["beat"] = int(g.stats.get("beat", 0)) + 1
		g.mt_best = d
		new_best.emit(d, first)
	g.touch()
	check()
