extends Node3D
## Der Fliegenberg: ein Höhenfeld, das beim Fressen Stück für Stück abgetragen wird.

const N := 80            # Zellen pro Seite
const EXT := 26.0        # halbe Kantenlänge des Feldes
const HR := 21.0         # Radius des Berges
const HH := 8.5          # Höhe des Berges

var cell := EXT * 2.0 / N
var h: PackedFloat32Array
var flies_per_unit := 1.0
var _mesh_inst: MeshInstance3D
var _dirty := true
var _rebuild_t := 0.0


func _ready() -> void:
	_mesh_inst = MeshInstance3D.new()
	_mesh_inst.material_override = _make_material()
	add_child(_mesh_inst)
	var full := _initial_heights()
	var vol := 0.0
	for v in full:
		vol += v
	flies_per_unit = G.HEAP_TOTAL / maxf(vol, 0.001)
	if G.heap_cells.size() == full.size():
		h = G.heap_cells
	else:
		h = full
	_rebuild()


func _initial_heights() -> PackedFloat32Array:
	var a := PackedFloat32Array()
	a.resize((N + 1) * (N + 1))
	var noise := FastNoiseLite.new()
	noise.seed = 7
	noise.frequency = 0.09
	for iz in N + 1:
		for ix in N + 1:
			var x := -EXT + ix * cell
			var z := -EXT + iz * cell
			var r := Vector2(x, z).length()
			var v := 0.0
			if r < HR:
				var k := 1.0 - pow(r / HR, 2.0)
				v = HH * pow(k, 0.85) + noise.get_noise_2d(x, z) * 0.9 * k
			a[iz * (N + 1) + ix] = maxf(v, 0.0)
	return a


func _make_material() -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(1, 1, 1)
	var nt := NoiseTexture2D.new()
	nt.width = 256
	nt.height = 256
	nt.seamless = true
	var n := FastNoiseLite.new()
	n.frequency = 0.25
	n.noise_type = FastNoiseLite.TYPE_CELLULAR
	nt.noise = n
	var g := Gradient.new()
	g.set_color(0, Color(0.03, 0.03, 0.035))
	g.set_color(1, Color(0.24, 0.2, 0.17))
	nt.color_ramp = g
	m.albedo_texture = nt
	m.uv1_triplanar = true
	m.uv1_scale = Vector3(0.6, 0.6, 0.6)
	m.roughness = 0.75
	m.metallic_specular = 0.6
	return m


func _process(dt: float) -> void:
	_rebuild_t -= dt
	if _dirty and _rebuild_t <= 0.0:
		_rebuild()
		_rebuild_t = 0.25


func height_at(x: float, z: float) -> float:
	var fx := (x + EXT) / cell
	var fz := (z + EXT) / cell
	if fx < 0.0 or fz < 0.0 or fx >= N or fz >= N:
		return 0.0
	var ix := int(fx)
	var iz := int(fz)
	var ax := fx - ix
	var az := fz - iz
	var k := iz * (N + 1) + ix
	var a := lerpf(h[k], h[k + 1], ax)
	var b := lerpf(h[k + N + 1], h[k + N + 2], ax)
	return lerpf(a, b, az)


## Nimmt bis zu `want` Fliegen im Umkreis `radius` um `pos`. Gibt die Anzahl zurück.
func take(pos: Vector3, radius: float, want: float) -> int:
	if want <= 0.0 or G.heap_left <= 0.0:
		return 0
	var i0 := maxi(0, int((pos.x - radius + EXT) / cell))
	var i1 := mini(N, int(ceil((pos.x + radius + EXT) / cell)))
	var j0 := maxi(0, int((pos.z - radius + EXT) / cell))
	var j1 := mini(N, int(ceil((pos.z + radius + EXT) / cell)))
	var ids: Array[int] = []
	var weights: Array[float] = []
	var avail := 0.0
	for iz in range(j0, j1 + 1):
		for ix in range(i0, i1 + 1):
			var k := iz * (N + 1) + ix
			if h[k] <= 0.0:
				continue
			var d := Vector2(-EXT + ix * cell - pos.x, -EXT + iz * cell - pos.z).length()
			if d > radius:
				continue
			var w := 1.0 - d / radius
			ids.append(k)
			weights.append(w)
			avail += h[k] * w
	if avail <= 0.0:
		return 0
	var want_units := want / flies_per_unit
	var f := minf(1.0, want_units / avail)
	var removed := 0.0
	for i in ids.size():
		var k := ids[i]
		var dv := h[k] * weights[i] * f
		h[k] -= dv
		removed += dv
	var got := int(round(removed * flies_per_unit))
	G.heap_left = maxf(0.0, G.heap_left - got)
	G.heap_cells = h
	_dirty = true
	return got


func reset_heap() -> void:
	h = _initial_heights()
	G.heap_cells = h
	G.heap_left = G.HEAP_TOTAL
	_dirty = true


func _rebuild() -> void:
	_dirty = false
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var c := Vector2(EXT, EXT)
	for iz in N:
		for ix in N:
			var k := iz * (N + 1) + ix
			# nur Quadrate zeichnen, an denen noch etwas liegt
			if h[k] + h[k + 1] + h[k + N + 1] + h[k + N + 2] <= 0.02:
				continue
			var p := [
				_v(ix, iz), _v(ix + 1, iz), _v(ix, iz + 1), _v(ix + 1, iz + 1)
			]
			st.add_vertex(p[0]); st.add_vertex(p[1]); st.add_vertex(p[2])
			st.add_vertex(p[1]); st.add_vertex(p[3]); st.add_vertex(p[2])
	st.generate_normals()
	_mesh_inst.mesh = st.commit()


func _v(ix: int, iz: int) -> Vector3:
	var hv := h[iz * (N + 1) + ix]
	# leere Ränder leicht unter den Boden ziehen, damit keine Kante sichtbar ist
	return Vector3(-EXT + ix * cell, hv if hv > 0.01 else -0.08, -EXT + iz * cell)
