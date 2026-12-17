extends Node3D
## Quaxi der Frosch: aus einfachen Formen gebaut, mit Hüpfen, Blinzeln, Kehlsack und Zunge.

var body: Node3D
var eyes: Array[Node3D] = []
var lids: Array[MeshInstance3D] = []
var throat: MeshInstance3D
var tongue: MeshInstance3D
var tongue_tip: MeshInstance3D
var legs: Array[Node3D] = []

var hop := 0.0
var moving := 0.0
var _blink_t := 2.0
var _tongue_t := 0.0
var _tongue_target := Vector3.ZERO

const GREEN := Color(0.36, 0.78, 0.35)
const BELLY := Color(0.93, 0.95, 0.72)
const INK := Color(0.13, 0.09, 0.06)
const SKIN := preload("res://shaders/frog_skin.gdshader")


func _mat(c: Color, rough := 0.45) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	m.roughness = rough
	m.rim_enabled = true
	m.rim = 0.35
	m.rim_tint = 0.6
	return m


func _sphere(r: float, c: Color, parent: Node3D, pos := Vector3.ZERO, scl := Vector3.ONE) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var s := SphereMesh.new()
	s.radius = r
	s.height = r * 2.0
	s.radial_segments = 24
	s.rings = 14
	mi.mesh = s
	mi.material_override = _mat(c)
	mi.position = pos
	mi.scale = scl
	parent.add_child(mi)
	return mi


func _skin(parent: Node3D, r: float, pos: Vector3, scl: Vector3, spots := 1.0) -> MeshInstance3D:
	var mi := _sphere(r, GREEN, parent, pos, scl)
	var m := ShaderMaterial.new()
	m.shader = SKIN
	m.set_shader_parameter("spots", spots)
	mi.material_override = m
	return mi


func _part(mesh: Mesh, c: Color, parent: Node3D, pos := Vector3.ZERO, rot := Vector3.ZERO, scl := Vector3.ONE, rough := 0.45) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = mesh
	mi.material_override = _mat(c, rough)
	mi.position = pos
	mi.rotation = rot
	mi.scale = scl
	parent.add_child(mi)
	return mi


## Fuß mit drei Zehen und Schwimmhaut
func _foot(parent: Node3D, pos: Vector3, yaw: float, size := 1.0) -> void:
	var f := Node3D.new()
	f.position = pos
	f.rotation.y = yaw
	f.scale = Vector3.ONE * size
	parent.add_child(f)
	var web := CylinderMesh.new()
	web.top_radius = 0.2
	web.bottom_radius = 0.2
	web.height = 0.03
	web.radial_segments = 12
	_part(web, Color(0.42, 0.78, 0.36), f, Vector3(0, 0, 0.1), Vector3.ZERO, Vector3(1.1, 1, 0.9))
	for k in 3:
		var a := (k - 1) * 0.55
		var toe := Node3D.new()
		toe.rotation.y = a
		f.add_child(toe)
		_sphere(0.05, Color(0.42, 0.78, 0.36), toe, Vector3(0, 0, 0.16), Vector3(1, 0.6, 2.2))
		_sphere(0.055, Color(0.96, 0.85, 0.55), toe, Vector3(0, 0.005, 0.27))


func _ready() -> void:
	body = Node3D.new()
	add_child(body)
	# Körper (Haut-Shader) und heller Bauch
	_skin(body, 0.75, Vector3(0, 0.62, 0), Vector3(1.0, 0.82, 1.1))
	_skin(body, 0.58, Vector3(0, 0.92, 0.3), Vector3(1.12, 0.72, 0.95), 0.6)
	_sphere(0.6, BELLY, body, Vector3(0, 0.5, 0.28), Vector3(0.92, 0.7, 0.8))
	# Kehlsack
	throat = _sphere(0.3, Color(0.98, 0.9, 0.65), body, Vector3(0, 0.42, 0.62), Vector3(1.1, 0.75, 0.7))
	# Lächeln: dunkler Bogen um die Schnauze
	var smile := TorusMesh.new()
	smile.inner_radius = 0.52
	smile.outer_radius = 0.56
	smile.rings = 32
	smile.ring_segments = 6
	_part(smile, INK, body, Vector3(0, 0.76, 0.32), Vector3(0.18, 0, 0), Vector3(0.97, 0.5, 0.97), 0.6)
	# Nasenlöcher
	for sx in [-1.0, 1.0]:
		_sphere(0.035, INK, body, Vector3(0.11 * sx, 1.0, 0.84), Vector3(1, 0.6, 0.6))
	# Augen mit goldener Iris
	for sx in [-1.0, 1.0]:
		var e := Node3D.new()
		e.position = Vector3(0.36 * sx, 1.2, 0.36)
		body.add_child(e)
		_skin(e, 0.28, Vector3.ZERO, Vector3.ONE, 0.0)
		_sphere(0.215, Color(1.0, 0.98, 0.92), e, Vector3(0, 0.04, 0.11))
		_sphere(0.14, Color(0.95, 0.72, 0.2), e, Vector3(0, 0.05, 0.22), Vector3(1, 1, 0.6))
		_sphere(0.09, INK, e, Vector3(0, 0.05, 0.29), Vector3(1.25, 0.9, 0.6))
		var hl := _sphere(0.04, Color.WHITE, e, Vector3(0.05, 0.12, 0.34))
		var hm: StandardMaterial3D = hl.material_override
		hm.emission_enabled = true
		hm.emission = Color(1, 1, 1) * 0.5
		_sphere(0.018, Color.WHITE, e, Vector3(-0.04, 0.0, 0.34))
		var lid := _sphere(0.295, GREEN.darkened(0.1), e, Vector3(0, 0.02, 0.0), Vector3(1, 0.05, 1))
		lid.position.y = 0.2
		lids.append(lid)
		eyes.append(e)
	# Bäckchen
	for sx in [-1.0, 1.0]:
		_sphere(0.1, Color(1.0, 0.58, 0.65), body, Vector3(0.44 * sx, 0.84, 0.6), Vector3(1, 0.6, 0.45))
	# Vorderbeine: Arm und Fuß
	for sx in [-1.0, 1.0]:
		var leg := Node3D.new()
		leg.position = Vector3(0.5 * sx, 0.32, 0.42)
		body.add_child(leg)
		_skin(leg, 0.14, Vector3(0, 0.0, 0), Vector3(0.9, 1.6, 0.9), 0.0)
		_foot(leg, Vector3(0.04 * sx, -0.26, 0.05), 0.25 * sx, 0.85)
		legs.append(leg)
	# Hinterbeine: Oberschenkel, eingeklappter Unterschenkel, großer Fuß
	for sx in [-1.0, 1.0]:
		var leg := Node3D.new()
		leg.position = Vector3(0.62 * sx, 0.32, -0.35)
		body.add_child(leg)
		_skin(leg, 0.3, Vector3(0, 0.05, 0), Vector3(0.85, 0.75, 1.35))
		_skin(leg, 0.13, Vector3(0.1 * sx, -0.15, 0.25), Vector3(1, 0.8, 2.2), 0.0)
		_foot(leg, Vector3(0.12 * sx, -0.27, 0.42), 0.35 * sx, 1.15)
		legs.append(leg)
	# Zunge
	tongue = MeshInstance3D.new()
	var cyl := CylinderMesh.new()
	cyl.top_radius = 0.07
	cyl.bottom_radius = 0.09
	cyl.height = 1.0
	tongue.mesh = cyl
	tongue.material_override = _mat(Color(1.0, 0.42, 0.55), 0.3)
	tongue.visible = false
	add_child(tongue)
	tongue_tip = _sphere(0.16, Color(1.0, 0.35, 0.5), self)
	tongue_tip.visible = false


func shoot(target: Vector3) -> void:
	_tongue_t = 0.28
	_tongue_target = target


func _process(dt: float) -> void:
	# Hüpfen beim Laufen mit Stauchen und Strecken
	if moving > 0.05 or hop > 0.0:
		hop += dt * 3.2 * (0.6 + maxf(moving, 0.4) * 0.6)
		if hop >= 1.0:
			hop = hop - 1.0 if moving > 0.05 else 0.0
	var s := sin(hop * PI)
	body.position.y = s * 0.55 * minf(1.0, moving + 0.3)
	var squash := 1.0 + (s - 0.5) * 0.12 * minf(1.0, moving)
	body.scale = Vector3(1.0 / sqrt(squash), squash, 1.0 / sqrt(squash))
	for i in legs.size():
		var back := i >= 2
		legs[i].rotation.x = (-0.9 if back else 0.5) * s * minf(1.0, moving)
	# Kehlsack pumpt
	var t := Time.get_ticks_msec() / 1000.0
	throat.scale = Vector3(1.1, 0.75, 0.7) * (1.0 + maxf(0.0, sin(t * 2.4)) * 0.18)
	# Blinzeln
	_blink_t -= dt
	var lid_k := 0.05
	if _blink_t < 0.12:
		lid_k = 1.0
	if _blink_t <= 0.0:
		_blink_t = randf_range(2.0, 5.0)
	for l in lids:
		l.scale.y = lerpf(l.scale.y, lid_k, minf(1.0, dt * 30.0))
	# Zunge
	if _tongue_t > 0.0:
		_tongue_t -= dt
		var k := sin(clampf(1.0 - _tongue_t / 0.28, 0.0, 1.0) * PI)
		var mouth := global_transform * Vector3(0, 0.55, 0.75)
		var tip := mouth.lerp(_tongue_target, k)
		var dir := tip - mouth
		var len := maxf(0.05, dir.length())
		tongue.visible = true
		tongue_tip.visible = true
		tongue.global_position = mouth + dir * 0.5
		if dir.length() > 0.01:
			var up := dir.normalized()
			var side := up.cross(Vector3.FORWARD)
			if side.length() < 0.01:
				side = up.cross(Vector3.RIGHT)
			side = side.normalized()
			tongue.global_basis = Basis(side, up * len, side.cross(up))
		tongue_tip.global_position = tip
	else:
		tongue.visible = false
		tongue_tip.visible = false
