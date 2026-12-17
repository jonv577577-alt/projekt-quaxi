extends Node3D
## Frau Wiegebein – die Spinne an der Waage.
## Gestreifter Hinterleib, 8 Beine mit Knie, große Kulleraugen (blinzeln, schauen zu Quaxi),
## eine Balkenwaage mit zwei Schalen an Fäden und ein Netz zwischen zwei Pfosten.
## cheer(): beim Verkaufen kippt die Waage, die Spinne hüpft und winkt.

const INK := Color("22170e")

var look_target := Vector3.ZERO
var _t := 0.0
var _blink := 2.0
var _cheer := 0.0
var _body: Node3D
var _abdomen: MeshInstance3D
var _legs: Array = []      # [hüfte: Node3D, knie: Node3D, ruhewinkel]
var _lids: Array[MeshInstance3D] = []
var _pupils: Array[Node3D] = []
var _beam: Node3D
var _pans: Array[Node3D] = []
var _wave_leg: Node3D


static func _m(c: Color, rough := 0.6, emit := 0.0) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	m.roughness = rough
	if emit > 0.0:
		m.emission_enabled = true
		m.emission = c * emit
	return m


static func _sphere(r: float, h := -1.0, seg := 24) -> SphereMesh:
	var s := SphereMesh.new()
	s.radius = r
	s.height = r * 2.0 if h < 0 else h
	s.radial_segments = seg
	s.rings = seg / 2
	return s


static func _cyl(r1: float, r2: float, h: float, seg := 10) -> CylinderMesh:
	var c := CylinderMesh.new()
	c.top_radius = r1
	c.bottom_radius = r2
	c.height = h
	c.radial_segments = seg
	c.rings = 1
	return c


func _mi(mesh: Mesh, mat: Material, parent: Node3D, pos := Vector3.ZERO) -> MeshInstance3D:
	var m := MeshInstance3D.new()
	m.mesh = mesh
	m.material_override = mat
	m.position = pos
	parent.add_child(m)
	return m


func _ready() -> void:
	var dark := _m(Color("3a2a4a"), 0.45)
	var dark2 := _m(Color("2a1f36"), 0.5)
	var stripe := _m(Color("f2b640"), 0.5)
	var fur := _m(Color("4b3760"), 0.7)
	_body = Node3D.new()
	_body.position = Vector3(0, 0.8, 0)
	add_child(_body)
	# Hinterleib mit Streifen und Glanz
	_abdomen = _mi(_sphere(0.85, 1.5), dark, _body, Vector3(0, 0.25, -0.75))
	_abdomen.rotation.x = -0.35
	for i in 3:
		var y := -0.32 + i * 0.3
		var rr := 0.85 * sqrt(maxf(0.0, 1.0 - pow(y / 0.75, 2.0))) + 0.015
		_mi(_cyl(rr, rr, 0.1, 28), stripe, _abdomen, Vector3(0, y, 0))
	# Herz-Muster oben auf dem Hinterleib
	var heart := _mi(_sphere(0.22), _m(Color("ff6b8f"), 0.4, 0.15), _abdomen, Vector3(0, 0.55, 0.42))
	heart.scale = Vector3(1.2, 0.5, 1.0)
	# Vorderkörper und Kopf
	_mi(_sphere(0.55, 0.9), dark2, _body, Vector3(0, 0.05, 0.25))
	var head := _mi(_sphere(0.48), fur, _body, Vector3(0, 0.25, 0.7))
	# Wangen
	for sx in [-1.0, 1.0]:
		var ch := _mi(_sphere(0.12), _m(Color("ff8fb0"), 0.6), head, Vector3(0.3 * sx, -0.12, 0.33))
		ch.scale = Vector3(1, 0.6, 0.5)
	# Augen: zwei große, zwei kleine
	var white := _m(Color("fffaf0"), 0.15)
	var black := _m(Color("120c10"), 0.1)
	var lidm := _m(Color("4b3760"), 0.7)
	for e in [[-0.19, 0.12, 0.17], [0.19, 0.12, 0.17], [-0.3, 0.32, 0.08], [0.3, 0.32, 0.08]]:
		var ey := _mi(_sphere(e[2]), white, head, Vector3(e[0], e[1], 0.36))
		var pv := Node3D.new()
		ey.add_child(pv)
		_pupils.append(pv)
		var pu := _mi(_sphere(e[2] * 0.55), black, pv, Vector3(0, 0, e[2] * 0.62))
		_mi(_sphere(e[2] * 0.2), _m(Color.WHITE, 0.1, 0.6), pu, Vector3(-e[2] * 0.2, e[2] * 0.22, e[2] * 0.4))
		var lid := _mi(_sphere(e[2] * 1.06), lidm, ey)
		lid.scale = Vector3(1, 0.05, 1)
		lid.position.y = e[2] * 0.75
		_lids.append(lid)
	# kleiner Mund
	var mouth := _mi(_cyl(0.07, 0.07, 0.03, 12), _m(Color("2a0f18")), head, Vector3(0, -0.2, 0.44))
	mouth.rotation.x = PI / 2
	mouth.scale = Vector3(1.4, 1, 0.6)
	# Beine: Hüfte → Oberschenkel → Knie → Unterschenkel mit Fuß
	for sx in [-1.0, 1.0]:
		for i in 4:
			var hip := Node3D.new()
			hip.position = Vector3(0.38 * sx, 0.0, 0.45 - i * 0.28)
			var base_yaw: float = sx * (0.9 - i * 0.55) + (PI if sx < 0 else 0.0)
			hip.rotation = Vector3(0, base_yaw, 0)
			_body.add_child(hip)
			var thigh := Node3D.new()
			thigh.rotation.z = 0.75
			hip.add_child(thigh)
			var up := _mi(_cyl(0.06, 0.08, 0.9), fur, thigh, Vector3(0.45, 0, 0))
			up.rotation.z = PI / 2
			_mi(_sphere(0.1), stripe, thigh, Vector3(0.9, 0, 0))
			var knee := Node3D.new()
			knee.position = Vector3(0.9, 0, 0)
			knee.rotation.z = -2.0
			thigh.add_child(knee)
			var low := _mi(_cyl(0.035, 0.06, 1.3), dark2, knee, Vector3(0.65, 0, 0))
			low.rotation.z = PI / 2
			_mi(_sphere(0.06), dark2, knee, Vector3(1.3, 0, 0))
			_legs.append([hip, thigh, knee, 0.75, -2.0, i, sx])
			if sx > 0 and i == 0:
				_wave_leg = thigh
	_build_scale()
	_build_web()


func _build_scale() -> void:
	var wood := _m(Color("9a6b3f"), 0.8)
	var brass := _m(Color("e0b04a"), 0.3)
	brass.metallic = 0.7
	var post := _mi(_cyl(0.09, 0.12, 2.6), wood, self, Vector3(1.9, 1.3, 0.4))
	_mi(_sphere(0.14), brass, post, Vector3(0, 1.32, 0))
	_beam = Node3D.new()
	_beam.position = Vector3(1.9, 2.55, 0.4)
	add_child(_beam)
	var b := _mi(_cyl(0.05, 0.05, 2.0), brass, _beam)
	b.rotation.z = PI / 2
	for sx in [-1.0, 1.0]:
		var hang := Node3D.new()
		hang.position = Vector3(0.95 * sx, 0, 0)
		_beam.add_child(hang)
		var pan := Node3D.new()
		hang.add_child(pan)
		_pans.append(pan)
		for k in 3:
			var a := k * TAU / 3.0
			var th := _mi(_cyl(0.008, 0.008, 0.9, 4), _m(Color("f5f0e0"), 0.4), pan, Vector3(cos(a) * 0.16, -0.45, sin(a) * 0.16))
			th.rotation = Vector3(sin(a) * 0.17, 0, -cos(a) * 0.17)
		var bowl := _mi(_sphere(0.36, 0.3), brass, pan, Vector3(0, -0.95, 0))
		bowl.scale = Vector3(1, 0.5, 1)
		if sx < 0:
			# Fliegenhaufen in der linken Schale
			for f in 5:
				_mi(_sphere(0.07, -1, 8), _m(Color("1c1c22"), 0.4), pan, Vector3(randf_range(-0.15, 0.15), -0.84, randf_range(-0.15, 0.15)))
		else:
			# Goldmünzen in der rechten
			for f in 3:
				var c := _mi(_cyl(0.09, 0.09, 0.025, 16), _m(Color("ffc93c"), 0.25, 0.2), pan, Vector3(randf_range(-0.1, 0.1), -0.86 + f * 0.03, randf_range(-0.1, 0.1)))
				c.rotation.x = randf_range(-0.2, 0.2)


func _build_web() -> void:
	# Netz zwischen zwei Pfosten hinter der Spinne
	var wood := _m(Color("7a5332"), 0.85)
	var silk := _m(Color(1, 1, 1, 0.55), 0.3, 0.25)
	silk.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	var c := Vector3(0, 2.4, -1.9)
	for sx in [-1.0, 1.0]:
		_mi(_cyl(0.1, 0.13, 4.2), wood, self, Vector3(1.9 * sx, 2.1, -1.9))
	var spokes := 12
	var rmax := 1.75
	for k in spokes:
		var a := k * TAU / spokes
		var th := _mi(_cyl(0.012, 0.012, rmax, 4), silk, self, c + Vector3(cos(a), sin(a), 0) * rmax * 0.5)
		th.rotation.z = a - PI / 2
	for ring in range(1, 6):
		var r := rmax * ring / 5.5
		for k in spokes:
			var a0 := k * TAU / spokes
			var a1 := (k + 1) * TAU / spokes
			var p0 := c + Vector3(cos(a0), sin(a0), 0) * r
			var p1 := c + Vector3(cos(a1), sin(a1), 0) * r
			var th := _mi(_cyl(0.01, 0.01, p0.distance_to(p1), 4), silk, self, (p0 + p1) * 0.5)
			th.rotation.z = atan2(p1.y - p0.y, p1.x - p0.x) - PI / 2
	# Tautropfen
	var dew := _m(Color(0.8, 0.95, 1.0, 0.8), 0.05, 0.4)
	dew.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	for i in 7:
		var a := randf() * TAU
		var r := randf_range(0.4, rmax * 0.9)
		_mi(_sphere(0.045, -1, 8), dew, self, c + Vector3(cos(a), sin(a), 0.02) * r)


func cheer() -> void:
	_cheer = 1.6


func _process(dt: float) -> void:
	_t += dt
	_cheer = maxf(0.0, _cheer - dt)
	var ch := _cheer / 1.6
	# Atmen und Hüpfen
	var hop := absf(sin(_t * 9.0)) * 0.35 * ch
	_body.position.y = 0.8 + sin(_t * 2.0) * 0.04 + hop
	_abdomen.scale = Vector3.ONE * (1.0 + sin(_t * 2.0) * 0.03)
	# Beine tippeln leicht, beim Jubel mehr
	for L in _legs:
		var ph: float = _t * (3.0 + ch * 10.0) + L[5] * 1.3 + (0.0 if L[6] > 0 else 0.7)
		L[1].rotation.z = L[3] + sin(ph) * (0.04 + 0.18 * ch)
		L[2].rotation.z = L[4] + cos(ph) * (0.03 + 0.12 * ch)
	# vorderes rechtes Bein winkt beim Jubel
	if _wave_leg and ch > 0.0:
		_wave_leg.rotation.z = 1.4 + sin(_t * 14.0) * 0.4
	# Waage pendelt; beim Jubel kippt sie Richtung Münzen
	var tilt := sin(_t * 1.3) * 0.05 + ch * 0.35 * sin(_t * 6.0)
	_beam.rotation.z = tilt
	for p in _pans:
		p.rotation.z = -tilt
	# Blinzeln
	_blink -= dt
	var lid_s := 0.05
	if _blink < 0.0:
		lid_s = 1.0
		if _blink < -0.12:
			_blink = randf_range(2.0, 5.0)
	for l in _lids:
		l.scale.y = lid_s
	# Pupillen schauen zu Quaxi
	if look_target != Vector3.ZERO:
		var local := to_local(look_target)
		var d := (local - Vector3(0, 1.5, 0.7)).normalized()
		for p in _pupils:
			p.rotation = Vector3(clampf(-d.y * 0.6, -0.4, 0.4), clampf(d.x * 0.7, -0.6, 0.6), 0)
