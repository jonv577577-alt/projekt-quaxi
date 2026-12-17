extends Node3D
## Hauptszene der Fliegenjagd: Welt, Kamera, Steuerung, Fressen, Spinnen-Waage.

const HeapScript := preload("res://scripts/heap.gd")
const FrogScript := preload("res://scripts/frog.gd")
const HudScript := preload("res://scripts/hud.gd")
const SpiderScript := preload("res://scripts/spider.gd")

const STA := -0.75
var STP := Vector3(sin(STA) * 33.0, 0.0, cos(STA) * 33.0)   # Spinnen-Waage
const POND := Vector3(37.0, 0.0, -25.0)
const WORLD_R := 62.0

var heap: Node3D
var frog: Node3D
var hud: CanvasLayer
var cam: Camera3D
var arrow: MeshInstance3D
var flies: CPUParticles3D

var cam_yaw := 0.0
var vel := Vector3.ZERO
var bite_t := 0.0
var _full_warned := false
var _rng := RandomNumberGenerator.new()
var spider: Node3D


func _ready() -> void:
	_rng.seed = 42
	_build_env()
	_build_ground()
	heap = HeapScript.new()
	add_child(heap)
	_build_station()
	_build_flies()
	frog = FrogScript.new()
	add_child(frog)
	frog.position = Vector3(0, 0, 26)
	frog.rotation.y = PI
	cam = Camera3D.new()
	cam.fov = 60.0
	cam.far = 400.0
	add_child(cam)
	cam.position = frog.position + Vector3(0, 6.5, 9.5)
	_build_arrow()
	hud = HudScript.new()
	add_child(hud)
	if G.caught == 0:
		hud.toast("Lauf zum Fliegenberg und tippe auf die Zunge!", 5.0)


# ---------- Welt ----------
func _build_env() -> void:
	var env := Environment.new()
	var sky := Sky.new()
	var sm := ProceduralSkyMaterial.new()
	sm.sky_top_color = Color("2f7fd8")
	sm.sky_horizon_color = Color("d6ecf7")
	sm.ground_bottom_color = Color("3c6b2f")
	sm.ground_horizon_color = Color("cfe6d4")
	sm.sun_angle_max = 30.0
	sky.sky_material = sm
	env.background_mode = Environment.BG_SKY
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.ambient_light_energy = 0.55
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	env.tonemap_exposure = 1.05
	env.glow_enabled = true
	env.glow_intensity = 0.4
	env.fog_enabled = true
	env.fog_light_color = Color("cde4ee")
	env.fog_density = 0.006
	env.adjustment_enabled = true
	env.adjustment_saturation = 1.12
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-52, -35, 0)
	sun.light_color = Color("fff3dc")
	sun.light_energy = 1.25
	sun.shadow_enabled = true
	sun.directional_shadow_max_distance = 80.0
	add_child(sun)


func _mat(c: Color, rough := 0.8) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	m.roughness = rough
	return m


func _noise_tex(c0: Color, c1: Color, freq := 0.05, size := 256) -> NoiseTexture2D:
	var nt := NoiseTexture2D.new()
	nt.width = size
	nt.height = size
	nt.seamless = true
	var n := FastNoiseLite.new()
	n.frequency = freq
	n.fractal_octaves = 4
	nt.noise = n
	var g := Gradient.new()
	g.set_color(0, c0)
	g.set_color(1, c1)
	nt.color_ramp = g
	return nt


func _build_ground() -> void:
	var g := MeshInstance3D.new()
	var pm := PlaneMesh.new()
	pm.size = Vector2(WORLD_R * 2.6, WORLD_R * 2.6)
	g.mesh = pm
	var m := ShaderMaterial.new()
	m.shader = preload("res://shaders/ground.gdshader")
	g.material_override = m
	add_child(g)
	# Teich
	var pond := MeshInstance3D.new()
	var cy := CylinderMesh.new()
	cy.top_radius = 7.5
	cy.bottom_radius = 7.5
	cy.height = 0.1
	cy.radial_segments = 48
	pond.mesh = cy
	var wm := ShaderMaterial.new()
	wm.shader = preload("res://shaders/water.gdshader")
	wm.set_shader_parameter("center", Vector2(POND.x, POND.z))
	pond.material_override = wm
	pond.position = POND + Vector3(0, 0.03, 0)
	add_child(pond)
	var rim := MeshInstance3D.new()
	var tm := TorusMesh.new()
	tm.inner_radius = 7.2
	tm.outer_radius = 8.3
	rim.mesh = tm
	rim.scale = Vector3(1, 0.35, 1)
	rim.material_override = _mat(Color("8a8a7a"))
	rim.position = POND
	add_child(rim)
	_scatter_trees()
	_build_grass()
	_build_lilies_and_flowers()


## Seerosenblätter auf dem Teich und bunte Blumen auf der Wiese
func _build_lilies_and_flowers() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 11
	var pad := CylinderMesh.new()
	pad.top_radius = 0.75
	pad.bottom_radius = 0.75
	pad.height = 0.04
	pad.radial_segments = 14
	var pm := _mat(Color("3f9a3a"), 0.5)
	for i in 9:
		var a := rng.randf() * TAU
		var r := rng.randf_range(1.5, 6.2)
		var m := MeshInstance3D.new()
		m.mesh = pad
		m.material_override = pm
		var s := rng.randf_range(0.7, 1.3)
		m.scale = Vector3(s, 1, s)
		m.position = POND + Vector3(sin(a) * r, 0.1, cos(a) * r)
		m.rotation.y = rng.randf() * TAU
		add_child(m)
		if i % 3 == 0:
			var fl := MeshInstance3D.new()
			var sp := SphereMesh.new()
			sp.radius = 0.22
			sp.height = 0.3
			fl.mesh = sp
			fl.material_override = _mat(Color("ffb3d0"), 0.4)
			fl.position = m.position + Vector3(0.2, 0.12, 0.1)
			add_child(fl)
	# Blumen: ein MultiMesh je Farbe
	var head := SphereMesh.new()
	head.radius = 0.13
	head.height = 0.18
	head.radial_segments = 8
	head.rings = 4
	for col in [Color("ffe066"), Color("ffffff"), Color("ff7aa8"), Color("b48cff")]:
		var xf: Array[Transform3D] = []
		while xf.size() < 160:
			var a := rng.randf() * TAU
			var r := rng.randf_range(24.0, WORLD_R - 3.0)
			var p := Vector3(sin(a) * r, 0.42, cos(a) * r)
			if p.distance_to(POND) < 9.0 or p.distance_to(STP) < 5.0:
				continue
			xf.append(Transform3D(Basis.from_scale(Vector3.ONE * rng.randf_range(0.8, 1.3)), p))
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.mesh = head
		mm.instance_count = xf.size()
		for i in xf.size():
			mm.set_instance_transform(i, xf[i])
		var mmi := MultiMeshInstance3D.new()
		mmi.multimesh = mm
		var fm := _mat(col, 0.6)
		fm.emission_enabled = true
		fm.emission = col * 0.15
		mmi.material_override = fm
		mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(mmi)


## Tausende Grashalme, die sich im Wind wiegen (ein MultiMesh = ein Zeichenaufruf)
func _build_grass() -> void:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var w := 0.09
	var pts := [[-w, 0.0, 0.0], [w, 0.0, 0.0], [-w * 0.6, 0.45, 0.45], [w * 0.6, 0.45, 0.45], [0.0, 1.0, 1.0]]
	for tri in [[0, 1, 2], [1, 3, 2], [2, 3, 4]]:
		for k in tri:
			var q = pts[k]
			st.set_normal(Vector3(0, 0.3, 1).normalized())
			st.set_uv(Vector2(0.5, q[2]))
			st.add_vertex(Vector3(q[0], q[1], 0))
	var blade := st.commit()
	var mat := ShaderMaterial.new()
	mat.shader = preload("res://shaders/grass.gdshader")
	var xf: Array[Transform3D] = []
	var rng := RandomNumberGenerator.new()
	rng.seed = 7
	while xf.size() < 14000:
		var a := rng.randf() * TAU
		var r := sqrt(rng.randf_range(23.5 * 23.5, (WORLD_R - 2.0) * (WORLD_R - 2.0)))
		var p := Vector3(sin(a) * r, 0, cos(a) * r)
		if p.distance_to(POND) < 8.6 or p.distance_to(STP) < 4.5:
			continue
		# Büschel: dichter, wo das Rauschen hoch ist
		if sin(p.x * 0.21) * cos(p.z * 0.17) < -0.45 and rng.randf() < 0.7:
			continue
		var s := rng.randf_range(0.55, 1.25)
		var b := Basis.from_euler(Vector3(rng.randf_range(-0.2, 0.2), rng.randf() * TAU, 0)).scaled(Vector3(s, s * rng.randf_range(0.8, 1.5), s))
		xf.append(Transform3D(b, p))
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = blade
	mm.instance_count = xf.size()
	for i in xf.size():
		mm.set_instance_transform(i, xf[i])
	var mmi := MultiMeshInstance3D.new()
	mmi.multimesh = mm
	mmi.material_override = mat
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mmi)


func _scatter_trees() -> void:
	# Bäume, Büsche und Steine über MultiMesh: viele Objekte, wenige Zeichenaufrufe
	var trunk := CylinderMesh.new()
	trunk.top_radius = 0.22
	trunk.bottom_radius = 0.32
	trunk.height = 2.2
	var crown := SphereMesh.new()
	crown.radius = 1.6
	crown.height = 3.0
	var pine := CylinderMesh.new()
	pine.top_radius = 0.0
	pine.bottom_radius = 1.5
	pine.height = 3.6
	var bush := SphereMesh.new()
	bush.radius = 0.8
	bush.height = 1.2
	var rock := SphereMesh.new()
	rock.radius = 0.7
	rock.height = 0.9
	rock.radial_segments = 7
	rock.rings = 4
	var mm := {
		"trunk": [trunk, _mat(Color("6b4a2f"))],
		"crown": [crown, _mat(Color("3f8f3a"))],
		"pine": [pine, _mat(Color("2f6e3c"))],
		"bush": [bush, _mat(Color("4f9a40"))],
		"rock": [rock, _mat(Color("8d8f86"))],
	}
	var xf := {"trunk": [], "crown": [], "pine": [], "bush": [], "rock": []}
	for i in 140:
		var a := _rng.randf() * TAU
		var r := _rng.randf_range(35.0, WORLD_R)
		var p := Vector3(sin(a) * r, 0, cos(a) * r)
		if p.distance_to(POND) < 10.0 or p.distance_to(STP) < 7.0:
			continue
		var s := _rng.randf_range(0.8, 1.4)
		var kind := _rng.randi() % 5
		if kind <= 1:
			xf["trunk"].append(Transform3D(Basis.from_scale(Vector3.ONE * s), p + Vector3(0, 1.1 * s, 0)))
			xf["crown"].append(Transform3D(Basis.from_scale(Vector3.ONE * s), p + Vector3(0, 3.2 * s, 0)))
		elif kind == 2:
			xf["trunk"].append(Transform3D(Basis.from_scale(Vector3(0.8, 0.6, 0.8) * s), p + Vector3(0, 0.6 * s, 0)))
			xf["pine"].append(Transform3D(Basis.from_scale(Vector3.ONE * s), p + Vector3(0, 2.6 * s, 0)))
			xf["pine"].append(Transform3D(Basis.from_scale(Vector3.ONE * s * 0.75), p + Vector3(0, 3.9 * s, 0)))
		elif kind == 3:
			xf["bush"].append(Transform3D(Basis.from_scale(Vector3.ONE * s), p + Vector3(0, 0.4 * s, 0)))
		else:
			var b := Basis.from_euler(Vector3(0, _rng.randf() * TAU, 0)).scaled(Vector3(s, s * 0.7, s))
			xf["rock"].append(Transform3D(b, p + Vector3(0, 0.2, 0)))
	for k in mm:
		var mmi := MultiMeshInstance3D.new()
		var multi := MultiMesh.new()
		multi.transform_format = MultiMesh.TRANSFORM_3D
		multi.mesh = mm[k][0]
		multi.instance_count = xf[k].size()
		for i in xf[k].size():
			multi.set_instance_transform(i, xf[k][i])
		mmi.multimesh = multi
		mmi.material_override = mm[k][1]
		add_child(mmi)


func _build_station() -> void:
	var st := Node3D.new()
	st.position = STP
	st.rotation.y = STA + PI
	add_child(st)
	var plat := MeshInstance3D.new()
	var cy := CylinderMesh.new()
	cy.top_radius = 2.6
	cy.bottom_radius = 2.8
	cy.height = 0.4
	plat.mesh = cy
	plat.material_override = _mat(Color("9a6b3f"))
	plat.position.y = 0.2
	st.add_child(plat)
	# Spinne mit Waage und Netz (eigenes Skript)
	spider = SpiderScript.new()
	spider.position = Vector3(0, 0.4, -0.6)
	spider.scale = Vector3.ONE * 1.25
	st.add_child(spider)
	var lbl := Label3D.new()
	lbl.text = "Spinnen-Waage"
	lbl.font_size = 96
	lbl.outline_size = 24
	lbl.modulate = Color("fff1cf")
	lbl.outline_modulate = Color("22170e")
	lbl.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	lbl.position = Vector3(0, 5.2, -1.0)
	lbl.pixel_size = 0.01
	st.add_child(lbl)


func _build_flies() -> void:
	flies = CPUParticles3D.new()
	flies.amount = 260
	flies.lifetime = 5.0
	flies.preprocess = 5.0
	flies.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE
	flies.emission_sphere_radius = 14.0
	flies.position = Vector3(0, 4.5, 0)
	flies.scale = Vector3(1, 0.4, 1)
	flies.direction = Vector3(1, 0.3, 0)
	flies.spread = 180.0
	flies.gravity = Vector3.ZERO
	flies.initial_velocity_min = 0.6
	flies.initial_velocity_max = 1.8
	flies.orbit_velocity_min = 0.05
	flies.orbit_velocity_max = 0.15
	var q := QuadMesh.new()
	q.size = Vector2(0.28, 0.18)
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(0.08, 0.08, 0.1)
	m.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	q.material = m
	flies.mesh = q
	add_child(flies)


func _build_arrow() -> void:
	arrow = MeshInstance3D.new()
	var pm := PrismMesh.new()
	pm.size = Vector3(0.9, 1.2, 0.25)
	arrow.mesh = pm
	var m := _mat(Color("ffd24a"), 0.3)
	m.emission_enabled = true
	m.emission = Color("ffb000")
	m.emission_energy_multiplier = 0.8
	arrow.material_override = m
	arrow.visible = false
	add_child(arrow)


# ---------- Spiel-Schleife ----------
func ground_y(x: float, z: float) -> float:
	return heap.height_at(x, z)


func _physics_process(dt: float) -> void:
	if spider:
		spider.look_target = frog.global_position + Vector3(0, 0.6, 0)
	if hud == null:
		return
	if hud.shop_panel.visible:
		frog.moving = 0.0
		return
	# Eingabe: Joystick oder Tastatur
	var mv: Vector2 = hud.move_vec
	var kb := Vector2(
		Input.get_axis("ui_left", "ui_right"),
		Input.get_axis("ui_up", "ui_down"))
	if kb.length() > 0.1:
		mv = kb.limit_length(1.0)
	cam_yaw -= hud.cam_drag
	hud.cam_drag = 0.0
	var fwd := Vector3(-sin(cam_yaw), 0, -cos(cam_yaw))
	var right := Vector3(cos(cam_yaw), 0, -sin(cam_yaw))
	var want := (right * mv.x - fwd * mv.y) * G.move_speed()
	vel = vel.lerp(want, minf(1.0, dt * 10.0))
	var p := frog.position + vel * dt
	var r := Vector2(p.x, p.z).length()
	if r > WORLD_R:
		p.x *= WORLD_R / r
		p.z *= WORLD_R / r
	if Vector2(p.x - POND.x, p.z - POND.z).length() < 7.4:
		p = frog.position
	var gy := ground_y(p.x, p.z)
	p.y = lerpf(frog.position.y, gy, minf(1.0, dt * 14.0))
	frog.position = p
	frog.moving = clampf(vel.length() / G.move_speed(), 0.0, 1.0)
	if vel.length() > 0.3:
		var a := atan2(vel.x, vel.z)
		frog.rotation.y = lerp_angle(frog.rotation.y, a, minf(1.0, dt * 10.0))
	# Kamera folgt sanft
	var tgt := frog.position + Vector3(0, 1.0, 0)
	var cp := tgt - fwd * 9.5 + Vector3(0, 5.5, 0)
	cp.y = maxf(cp.y, ground_y(cp.x, cp.z) + 1.5)
	cam.position = cam.position.lerp(cp, minf(1.0, dt * 6.0))
	cam.look_at(tgt, Vector3.UP)
	# Fressen
	bite_t -= dt
	if (hud.tongue_held or Input.is_action_pressed("ui_accept")) and bite_t <= 0.0:
		_bite()
	_station_check()
	_arrow_step(dt)


func _bite() -> void:
	bite_t = G.bite_cooldown()
	var cap := G.bag_cap()
	if G.bag >= cap:
		if not _full_warned:
			hud.toast("Dein Sack ist voll! Bring ihn zur Spinnen-Waage (Pfeil folgen).", 3.5)
			_full_warned = true
			S.play("bonk")
		return
	var reach: float = G.tool_now()[4]
	var dir := Vector3(sin(frog.rotation.y), 0, cos(frog.rotation.y))
	var tp := frog.position + dir * reach
	tp.y = ground_y(tp.x, tp.z) + 0.2
	frog.shoot(tp)
	S.play("slurp", 1.0, -6.0)
	if heap.height_at(tp.x, tp.z) < 0.05:
		return
	var want := minf(G.flies_per_bite() * 4.0, float(cap - G.bag))
	var got: int = heap.take(tp, 1.3, want)
	if got <= 0:
		return
	G.bag += got
	G.caught += got
	_puff(tp)
	_fly_stream(tp, mini(7, 2 + got / 4))
	S.play("crunch", randf_range(0.9, 1.2), -3.0)
	S.pulse(0.12)
	if G.heap_left <= 0.0:
		_mountain_done()
	G.touch()


var _fs_mesh: SphereMesh
var _fs_wing: QuadMesh
var _fs_mat: StandardMaterial3D
var _fs_wmat: StandardMaterial3D


## Kleine Fliegen schwirren aus dem Biss-Krater in Quaxis Maul
func _fly_stream(from: Vector3, count: int) -> void:
	if _fs_mesh == null:
		_fs_mesh = SphereMesh.new()
		_fs_mesh.radius = 0.07
		_fs_mesh.height = 0.1
		_fs_mesh.radial_segments = 8
		_fs_mesh.rings = 4
		_fs_mat = _mat(Color(0.08, 0.08, 0.1), 0.3)
		_fs_wing = QuadMesh.new()
		_fs_wing.size = Vector2(0.14, 0.08)
		_fs_wmat = StandardMaterial3D.new()
		_fs_wmat.albedo_color = Color(0.85, 0.95, 1.0, 0.6)
		_fs_wmat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		_fs_wmat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		_fs_wmat.cull_mode = BaseMaterial3D.CULL_DISABLED
	for i in count:
		var f := MeshInstance3D.new()
		f.mesh = _fs_mesh
		f.material_override = _fs_mat
		var w := MeshInstance3D.new()
		w.mesh = _fs_wing
		w.material_override = _fs_wmat
		w.position.y = 0.05
		w.rotation.x = -PI / 2
		f.add_child(w)
		add_child(f)
		var start := from + Vector3(randf_range(-0.6, 0.6), randf_range(0.0, 0.3), randf_range(-0.6, 0.6))
		f.position = start
		var mid := start.lerp(frog.position, 0.5) + Vector3(randf_range(-0.6, 0.6), randf_range(0.8, 1.6), randf_range(-0.6, 0.6))
		var tw := create_tween()
		var dur := randf_range(0.28, 0.45)
		tw.tween_method(func(k: float):
			if not is_instance_valid(f):
				return
			var mouth := frog.global_transform * Vector3(0, 0.6, 0.7)
			var a := start.lerp(mid, k)
			var b := mid.lerp(mouth, k)
			f.position = a.lerp(b, k)
			w.scale.x = 0.4 + absf(sin(k * 40.0)) * 0.8
			f.scale = Vector3.ONE * (1.0 - k * 0.6), 0.0, 1.0, dur).set_delay(i * 0.035)
		tw.tween_callback(f.queue_free)


func _puff(p: Vector3) -> void:
	var cp := CPUParticles3D.new()
	cp.one_shot = true
	cp.amount = 14
	cp.lifetime = 0.6
	cp.explosiveness = 1.0
	cp.spread = 180.0
	cp.initial_velocity_min = 1.5
	cp.initial_velocity_max = 3.5
	cp.gravity = Vector3(0, -6, 0)
	var q := SphereMesh.new()
	q.radius = 0.06
	q.height = 0.12
	q.radial_segments = 6
	q.rings = 3
	q.material = _mat(Color(0.1, 0.1, 0.1))
	cp.mesh = q
	cp.position = p
	add_child(cp)
	cp.emitting = true
	get_tree().create_timer(1.0).timeout.connect(cp.queue_free)


func _station_check() -> void:
	if G.bag <= 0:
		return
	if Vector2(frog.position.x - STP.x, frog.position.z - STP.z).length() < 4.0:
		var c := G.bag * G.coins_per_fly()
		G.coins += c
		hud.toast("Spinnen-Waage: %s Fliegen = +%s Münzen" % [HudScript.fmt(G.bag), HudScript.fmt(c)])
		G.bag = 0
		_full_warned = false
		S.play("cash")
		spider.cheer()
		G.touch()
		G.save_game()


func _arrow_step(dt: float) -> void:
	var show := G.bag >= G.bag_cap()
	arrow.visible = show
	if not show:
		return
	var d := STP - frog.position
	d.y = 0
	var a := atan2(d.x, d.z)
	var t := Time.get_ticks_msec() / 1000.0
	arrow.position = frog.position + Vector3(0, 3.2 + sin(t * 4.0) * 0.2, 0) + d.normalized() * 1.2
	arrow.rotation = Vector3(PI / 2, a, 0)
	arrow.rotation_order = EULER_ORDER_YXZ


func _mountain_done() -> void:
	G.mountains_done += 1
	hud.toast("Der Fliegenberg ist geschafft! Ab jetzt gibt jede Fliege mehr Münzen.", 6.0)
	S.play("fanfare")
	heap.reset_heap()
	G.save_game()
