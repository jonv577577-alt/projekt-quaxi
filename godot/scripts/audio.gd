extends Node
## Quaxis Klangwelt – alles selbst erzeugt (keine fremden Audiodateien):
## Geräusche (Schmatzen, Knuspern, Münzen, Kasse …), Teich-Kulisse (Grillen, Vögel, Quaken)
## und eine eigene Musik mit zwei Teilen (A/B), die sich abwechseln.
## Eine Schlagzeug-Spur blendet sich ein, solange Quaxi frisst – die Musik wird dann lebhafter.

const RATE := 22050
const BPM := 108.0

var sfx_on := true
var music_on := true

var _sfx := {}
var _pool: Array[AudioStreamPlayer] = []
var _pool_i := 0
var _music: AudioStreamPlayer
var _drums: AudioStreamPlayer
var _amb: AudioStreamPlayer
var _thread: Thread
var _energy := 0.0
var _amb_t := 3.0
var _rng := RandomNumberGenerator.new()


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_rng.seed = 5
	for i in 8:
		var p := AudioStreamPlayer.new()
		add_child(p)
		_pool.append(p)
	_music = AudioStreamPlayer.new()
	_music.volume_db = -9.0
	add_child(_music)
	_drums = AudioStreamPlayer.new()
	_drums.volume_db = -60.0
	add_child(_drums)
	_amb = AudioStreamPlayer.new()
	_amb.volume_db = -14.0
	add_child(_amb)
	_build_sfx()
	# Musik im Hintergrund berechnen, damit der Start nicht ruckelt
	_thread = Thread.new()
	_thread.start(_render_music)


func _exit_tree() -> void:
	if _thread and _thread.is_started():
		_thread.wait_to_finish()


# ---------------------------------------------------------------- Abspielen

func play(n: String, pitch := 1.0, vol_db := 0.0) -> void:
	if not sfx_on or not _sfx.has(n):
		return
	var p := _pool[_pool_i]
	_pool_i = (_pool_i + 1) % _pool.size()
	p.stream = _sfx[n]
	p.pitch_scale = pitch * _rng.randf_range(0.96, 1.04)
	p.volume_db = vol_db
	p.play()


## Quaxi frisst gerade: die Musik wird lebhafter
func pulse(amount := 0.35) -> void:
	_energy = minf(1.0, _energy + amount)


func set_music(on: bool) -> void:
	music_on = on
	_music.stream_paused = not on
	_drums.stream_paused = not on


func _process(dt: float) -> void:
	_energy = maxf(0.0, _energy - dt * 0.12)
	var target := lerpf(-40.0, -11.0, clampf(_energy * 1.6, 0.0, 1.0))
	_drums.volume_db = lerpf(_drums.volume_db, target, clampf(dt * 2.0, 0.0, 1.0))
	# Teich-Kulisse: ab und zu ein Vogel oder ein Quaken
	_amb_t -= dt
	if _amb_t <= 0.0 and sfx_on:
		_amb_t = _rng.randf_range(3.5, 9.0)
		var r := _rng.randf()
		if r < 0.55:
			play("bird", _rng.randf_range(0.85, 1.25), -16.0)
		elif r < 0.8:
			play("croak", _rng.randf_range(0.8, 1.1), -18.0)
		else:
			play("bird2", _rng.randf_range(0.9, 1.1), -17.0)


# ---------------------------------------------------------------- Bausteine

static func _to_wav(buf: PackedFloat32Array, loop := false) -> AudioStreamWAV:
	var bytes := PackedByteArray()
	bytes.resize(buf.size() * 2)
	for i in buf.size():
		bytes.encode_s16(i * 2, int(clampf(buf[i], -1.0, 1.0) * 32000.0))
	var w := AudioStreamWAV.new()
	w.format = AudioStreamWAV.FORMAT_16_BITS
	w.mix_rate = RATE
	w.stereo = false
	w.data = bytes
	if loop:
		w.loop_mode = AudioStreamWAV.LOOP_FORWARD
		w.loop_begin = 0
		w.loop_end = buf.size()
	return w


static func _buf(secs: float) -> PackedFloat32Array:
	var b := PackedFloat32Array()
	b.resize(int(secs * RATE))
	return b


## Ein Ton in den Puffer mischen. kind: mar (Marimba), bass, pad, pluck, bell
static func _note(b: PackedFloat32Array, start: float, dur: float, f: float, vol: float, kind: String) -> void:
	var i0 := int(start * RATE)
	var tail := 0.5
	if kind == "pad":
		tail = 0.4
	elif kind == "bell":
		tail = 1.2
	var n := int((dur + tail) * RATE)
	var w := TAU * f / RATE
	for k in n:
		var i := i0 + k
		if i >= b.size():
			break
		var t := float(k) / RATE
		var v := 0.0
		match kind:
			"mar":
				v = (sin(w * k) + 0.35 * sin(w * 4.0 * k) * exp(-t * 28.0)) * exp(-t * 6.0) * minf(1.0, t * 400.0)
			"bass":
				v = (sin(w * k) + 0.25 * sin(w * 2.0 * k)) * exp(-t * 3.2) * minf(1.0, t * 300.0)
				if t > dur:
					v *= exp(-(t - dur) * 18.0)
			"pad":
				var a := minf(1.0, t / 0.35)
				if t > dur:
					a *= exp(-(t - dur) * 7.0)
				v = (sin(w * k) + 0.18 * sin(w * 3.0 * k) + 0.5 * sin(w * 1.003 * k)) * a
			"pluck":
				v = (sin(w * k) + 0.5 * sin(w * 2.0 * k) * exp(-t * 15.0)) * exp(-t * 9.0) * minf(1.0, t * 500.0)
			"bell":
				v = (sin(w * k) + 0.4 * sin(w * 2.76 * k) * exp(-t * 6.0) + 0.2 * sin(w * 5.4 * k) * exp(-t * 12.0)) * exp(-t * 3.0) * minf(1.0, t * 600.0)
		b[i] += v * vol


static func _drum(b: PackedFloat32Array, start: float, kind: String, vol: float, rng: RandomNumberGenerator) -> void:
	var i0 := int(start * RATE)
	var n := int(0.35 * RATE)
	var ph := 0.0
	var last := 0.0
	for k in n:
		var i := i0 + k
		if i >= b.size():
			break
		var t := float(k) / RATE
		var v := 0.0
		match kind:
			"kick":
				ph += TAU * (48.0 + 110.0 * exp(-t * 32.0)) / RATE
				v = sin(ph) * exp(-t * 8.0)
			"snare":
				var nz := rng.randf_range(-1.0, 1.0)
				v = nz * exp(-t * 20.0) * 0.55 + sin(TAU * 190.0 * t) * exp(-t * 25.0) * 0.4
			"hat":
				var nz2 := rng.randf_range(-1.0, 1.0)
				v = (nz2 - last) * exp(-t * 55.0) * 0.5
				last = nz2
			"shaker":
				var nz3 := rng.randf_range(-1.0, 1.0)
				v = (nz3 - last) * minf(1.0, t * 60.0) * exp(-t * 30.0) * 0.35
				last = nz3
		b[i] += v * vol


static func _hz(midi: float) -> float:
	return 440.0 * pow(2.0, (midi - 69.0) / 12.0)


# ---------------------------------------------------------------- Geräusche

func _build_sfx() -> void:
	var r := RandomNumberGenerator.new()
	r.seed = 9
	# Zunge: schnelles „Schlpp“ (fallender Ton mit Rauschen)
	var b := _buf(0.16)
	var ph := 0.0
	for i in b.size():
		var t := float(i) / RATE
		ph += TAU * (900.0 - 4200.0 * t) / RATE
		b[i] = (sin(ph) * 0.5 + r.randf_range(-1, 1) * 0.25) * exp(-t * 22.0) * minf(1.0, t * 300.0)
	_sfx["slurp"] = _to_wav(b)
	# Knuspern: drei kurze Rausch-Klicks
	b = _buf(0.2)
	for c in 3:
		var s := int((0.015 + c * 0.05 + r.randf() * 0.01) * RATE)
		var last := 0.0
		for k in int(0.05 * RATE):
			var t := float(k) / RATE
			var nz := r.randf_range(-1, 1)
			var lp := last + (nz - last) * 0.35
			last = lp
			if s + k < b.size():
				b[s + k] += lp * exp(-t * 70.0) * (0.9 - c * 0.2)
	_sfx["crunch"] = _to_wav(b)
	# Münze: zwei helle Glöckchen
	b = _buf(0.7)
	_note(b, 0.0, 0.08, _hz(83), 0.4, "bell")
	_note(b, 0.07, 0.3, _hz(88), 0.45, "bell")
	_sfx["coin"] = _to_wav(b)
	# Kasse an der Waage: Münz-Regen nach oben
	b = _buf(1.4)
	var arp := [72, 76, 79, 84, 88, 91]
	for i in arp.size():
		_note(b, i * 0.07, 0.1, _hz(arp[i]), 0.3, "bell")
	for i in 10:
		_note(b, 0.45 + i * 0.05, 0.05, _hz(88 + r.randi_range(0, 7)), 0.12, "bell")
	_sfx["cash"] = _to_wav(b)
	# Kaufen: fröhlicher Dreiklang
	b = _buf(0.9)
	for i in 3:
		_note(b, i * 0.08, 0.12, _hz([67, 71, 74][i]), 0.35, "mar")
	_note(b, 0.24, 0.3, _hz(79), 0.4, "mar")
	_sfx["buy"] = _to_wav(b)
	# Geht nicht / Sack voll: dumpfes „Bonk“
	b = _buf(0.35)
	_note(b, 0.0, 0.1, _hz(43), 0.6, "pluck")
	_note(b, 0.09, 0.12, _hz(38), 0.6, "pluck")
	_sfx["bonk"] = _to_wav(b)
	# Knopf-Tipp
	b = _buf(0.12)
	_note(b, 0.0, 0.03, _hz(79), 0.35, "pluck")
	_sfx["tap"] = _to_wav(b)
	# Berg geschafft: Fanfare
	b = _buf(2.2)
	var fan := [[0.0, 67], [0.15, 72], [0.3, 76], [0.45, 79], [0.7, 84]]
	for e in fan:
		_note(b, e[0], 0.18 if e[1] != 84 else 0.8, _hz(e[1]), 0.35, "mar")
		_note(b, e[0], 0.18, _hz(e[1] - 12), 0.2, "pad")
	_note(b, 0.7, 1.0, _hz(48), 0.3, "bass")
	_sfx["fanfare"] = _to_wav(b)
	# Vogel: zwei schnelle Pfiffe
	b = _buf(0.45)
	ph = 0.0
	for i in b.size():
		var t := float(i) / RATE
		var seg := fmod(t, 0.16)
		var on := 1.0 if t < 0.32 else 0.0
		ph += TAU * (2600.0 + 1400.0 * sin(seg * 40.0)) / RATE
		b[i] = sin(ph) * on * sin(PI * clampf(seg / 0.13, 0.0, 1.0)) * 0.35
	_sfx["bird"] = _to_wav(b)
	# zweiter Vogel: Triller
	b = _buf(0.6)
	ph = 0.0
	for i in b.size():
		var t := float(i) / RATE
		ph += TAU * (3200.0 + 500.0 * sin(t * 90.0) - 900.0 * t) / RATE
		b[i] = sin(ph) * sin(PI * t / 0.6) * 0.3
	_sfx["bird2"] = _to_wav(b)
	# Quaken: tiefes, raues „Quaak“
	b = _buf(0.5)
	ph = 0.0
	for i in b.size():
		var t := float(i) / RATE
		ph += TAU * (110.0 + 40.0 * sin(t * 9.0)) / RATE
		var saw := fmod(ph / TAU, 1.0) * 2.0 - 1.0
		var am := 0.6 + 0.4 * sin(t * TAU * 28.0)
		b[i] = saw * am * sin(PI * clampf(t / 0.45, 0.0, 1.0)) * 0.4
	_sfx["croak"] = _to_wav(b)


# ---------------------------------------------------------------- Musik

func _render_music() -> void:
	var beat := 60.0 / BPM
	var bar := beat * 4.0
	var bars := 8
	var len_s := bar * bars
	# Akkorde (MIDI-Grundton, Dur/Moll) – Teil A fröhlich, Teil B träumerisch
	var prog_a := [[53, 0], [50, 1], [46, 0], [48, 0], [53, 0], [50, 1], [46, 0], [48, 0]]
	var prog_b := [[46, 0], [48, 0], [45, 1], [50, 1], [46, 0], [48, 0], [53, 0], [48, 0]]
	var parts: Array[AudioStreamWAV] = []
	var drums_parts: Array[AudioStreamWAV] = []
	for pi in 2:
		var prog: Array = prog_a if pi == 0 else prog_b
		var b := _buf(len_s)
		var d := _buf(len_s)
		var r := RandomNumberGenerator.new()
		r.seed = 77 + pi
		for bi in bars:
			var root: int = prog[bi][0]
			var minor: int = prog[bi][1]
			var third := 3 if minor == 1 else 4
			var t0 := bi * bar
			# Fläche
			for iv in [0, third, 7]:
				_note(b, t0, bar * 0.95, _hz(root + 12 + iv), 0.05, "pad")
			# Bass: Grundton und Quinte
			_note(b, t0, beat * 1.6, _hz(root - 12), 0.32, "bass")
			_note(b, t0 + beat * 2.0, beat * 0.8, _hz(root - 5), 0.24, "bass")
			_note(b, t0 + beat * 3.0, beat * 0.8, _hz(root - 12), 0.2, "bass")
			# Melodie: Akkordtöne und Pentatonik, mit Pausen
			var tones := [0, 2, third, 7, 9, 12]
			var last_i := 2
			for e in 8:
				if r.randf() < (0.35 if pi == 0 else 0.5):
					continue
				last_i = clampi(last_i + r.randi_range(-2, 2), 0, tones.size() - 1)
				var len_n := beat * (0.5 if r.randf() < 0.7 else 1.0)
				_note(b, t0 + e * beat * 0.5, len_n, _hz(root + 24 + tones[last_i]), 0.16 if pi == 0 else 0.13, "mar")
			# Glöckchen am Ende jeder zweiten Takt-Gruppe
			if bi % 4 == 3:
				_note(b, t0 + beat * 3.5, beat, _hz(root + 36), 0.06, "bell")
			# Schlagzeug-Spur (wird bei Aktivität eingeblendet)
			for s in 8:
				var ts := t0 + s * beat * 0.5
				if s % 4 == 0:
					_drum(d, ts, "kick", 0.55, r)
				if s % 4 == 2:
					_drum(d, ts, "snare", 0.35, r)
				_drum(d, ts, "hat" if s % 2 == 0 else "shaker", 0.25, r)
		# sanft normalisieren
		var peak := 0.001
		for v in b:
			peak = maxf(peak, absf(v))
		var g := 0.85 / peak
		for i in b.size():
			b[i] *= g
		parts.append(_to_wav(b))
		drums_parts.append(_to_wav(d))
	call_deferred("_start_music", parts, drums_parts)


func _start_music(parts: Array, drums_parts: Array) -> void:
	if _thread and _thread.is_started():
		_thread.wait_to_finish()
	# Reihenfolge A A B A – dann von vorn
	var order := [0, 0, 1, 0]
	var pl := AudioStreamPlaylist.new()
	var pd := AudioStreamPlaylist.new()
	pl.stream_count = order.size()
	pd.stream_count = order.size()
	for i in order.size():
		pl.set_list_stream(i, parts[order[i]])
		pd.set_list_stream(i, drums_parts[order[i]])
	pl.loop = true
	pd.loop = true
	pl.fade_time = 0.0
	pd.fade_time = 0.0
	_music.stream = pl
	_drums.stream = pd
	_music.play()
	_drums.play()
	_music.stream_paused = not music_on
	_drums.stream_paused = not music_on
