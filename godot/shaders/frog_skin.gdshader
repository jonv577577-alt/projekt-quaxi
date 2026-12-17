shader_type spatial;
// Froschhaut: oben dunkler, an den Seiten heller, weiche Flecken, feiner Glanz (feucht), Rand-Licht.
uniform vec3 top_col : source_color = vec3(0.24, 0.62, 0.26);
uniform vec3 side_col : source_color = vec3(0.50, 0.86, 0.38);
uniform vec3 spot_col : source_color = vec3(0.14, 0.42, 0.18);
uniform float spots = 1.0;

varying vec3 lp;
varying vec3 ln;

float h(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float cell(vec3 p) {
	vec3 g = floor(p), f = fract(p);
	float md = 9.0;
	for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
		vec3 o = vec3(float(x), float(y), float(z));
		vec3 r = o + vec3(h(g + o), h(g + o + 3.1), h(g + o + 7.7)) - f;
		md = min(md, dot(r, r));
	}
	return md;
}

void vertex() { lp = VERTEX; ln = NORMAL; }

void fragment() {
	float up = clamp(ln.y * 0.5 + 0.5, 0.0, 1.0);
	vec3 c = mix(side_col, top_col, smoothstep(0.35, 0.9, up));
	float sp = smoothstep(0.16, 0.08, cell(lp * 3.2)) * smoothstep(0.45, 0.75, up) * spots;
	c = mix(c, spot_col, sp * 0.85);
	// feine Körnung
	c *= 0.93 + 0.1 * h(floor(lp * 40.0));
	ALBEDO = c;
	ROUGHNESS = 0.32;
	SPECULAR = 0.6;
	RIM = 0.45;
	RIM_TINT = 0.5;
	SSS_STRENGTH = 0.0;
}
