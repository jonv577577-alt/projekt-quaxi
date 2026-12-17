extends Node
## Level & Erfahrung wie im Web (läuft als Kind von G: G.lv). Beobachtet nur den Spielstand.
## Erfahrung gibt es für: jeden Bissen, jeden neuen Erfolg (10 % vom nächsten Level),
## jedes Viertel vom Berg (8 %) und den ganzen Berg (60 %). Keine Münzen – nur Erfahrung.
##
## Schnittstelle für die Oberfläche:
##   G.lvl, G.xp                     aktuelles Level und Erfahrung im Level
##   G.lv.need(l) -> int             Erfahrung für Level l → l+1
##   G.lv.frac() -> float            Fortschritt im Level 0..1 (für den Balken)
##   G.lv.add_xp(x)                  Erfahrung geben (für spätere Systeme)
##   signal level_up(l: int)         neues Level erreicht
##   signal xp_gain(x: int, why: String)   why = "bite" | "erfolg" | "viertel" | "berg"

signal level_up(l: int)
signal xp_gain(x: int, why: String)

const BM := 12.0

var _g: Node
var _last_caught := -1
var _last_mt := -1


static func need(l: int) -> int:
	return int(round(30.0 * pow(float(maxi(1, l)), 1.55)))


## nach Laden/Übernahme: Vergleichswerte neu setzen
func resync() -> void:
	_last_caught = -1
	_last_mt = -1


func setup(g: Node) -> void:
	_g = g
	if g.ach:
		g.ach.unlocked.connect(_on_ach)


func frac() -> float:
	return clampf(float(_g.xp) / float(need(_g.lvl)), 0.0, 1.0)


func add_xp(x: float, why := "") -> void:
	var n := int(round(x * _g.xp_mult()))
	if n <= 0:
		return
	_g.xp += n
	var up := false
	while _g.xp >= need(_g.lvl):
		_g.xp -= need(_g.lvl)
		_g.lvl += 1
		up = true
	xp_gain.emit(n, why)
	if up:
		level_up.emit(_g.lvl)
	_g.touch()


func _on_ach(_a: Dictionary) -> void:
	add_xp(maxf(1.0, need(_g.lvl) * 0.1), "erfolg")


func _process(_dt: float) -> void:
	if _g == null:
		return
	var g := _g
	if _last_caught >= 0 and g.caught > _last_caught:
		var flies := float(g.caught - _last_caught)
		add_xp(maxf(1.0, round(sqrt(flies / BM) / 4.0 * _g.xp_bite_mult())), "bite")
	_last_caught = g.caught
	# ganzer Berg
	if _last_mt >= 0 and g.mountains_done > _last_mt:
		add_xp(need(g.lvl) * 0.6, "berg")
		g.mt_q = 0
	_last_mt = g.mountains_done
	# Viertel vom Berg (25/50/75 %)
	var q := int(floor(g.heap_progress() * 4.0))
	if q > g.mt_q and q < 4:
		g.mt_q = q
		add_xp(maxf(1.0, need(g.lvl) * 0.08), "viertel")
	elif q < g.mt_q:
		g.mt_q = q
