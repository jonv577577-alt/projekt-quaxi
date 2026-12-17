shader_type spatial;
// Wiese: großflächige Farbflecken, Erde unter dem Berg und am Weg, feine Körnung.

uniform vec3 g1 : source_color = vec3(0.22, 0.47, 0.17);
uniform vec3 g2 : source_color = vec3(0.39, 0.64, 0.25);
uniform vec3 dirt : source_color = vec3(0.36, 0.27, 0.17);
uniform float heap_r = 22.5;

varying vec3 wpos;

float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	return mix(mix(h(i), h(i + vec2(1, 0)), u.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * n2(p); p *= 2.03; a *= 0.5; } return s; }

void vertex() { wpos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }

void fragment() {
	vec2 p = wpos.xz;
	float big = fbm(p * 0.05);
	float fine = fbm(p * 1.7);
	vec3 c = mix(g1, g2, smoothstep(0.3, 0.75, big));
	c *= 0.86 + 0.24 * fine;
	// Erde rund um den Berg (Trampelpfad-Ring)
	float r = length(p);
	float ring = smoothstep(heap_r + 2.5, heap_r - 0.5, r) * (0.6 + 0.4 * fine);
	c = mix(c, dirt * (0.85 + 0.3 * fine), clamp(ring, 0.0, 1.0));
	ALBEDO = c;
	ROUGHNESS = 0.95;
}
