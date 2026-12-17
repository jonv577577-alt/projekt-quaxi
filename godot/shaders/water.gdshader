shader_type spatial;
// Teich: Wellen, Glanz an den Rändern (Fresnel), Farbverlauf nach Tiefe.
render_mode blend_mix, cull_back, depth_draw_opaque;

uniform vec3 shallow : source_color = vec3(0.35, 0.72, 0.78);
uniform vec3 deep : source_color = vec3(0.07, 0.30, 0.40);
uniform vec2 center = vec2(37.0, -25.0);
uniform float radius = 7.5;

varying vec3 wpos;

float wave(vec2 p, float t) {
	return sin(p.x * 1.7 + t * 1.3) * 0.5 + sin(p.y * 2.1 - t * 1.1) * 0.5 + sin((p.x + p.y) * 3.3 + t * 2.0) * 0.25;
}

void vertex() {
	wpos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	vec2 p = wpos.xz;
	float t = TIME;
	float e = 0.05;
	float h0 = wave(p, t);
	vec3 nrm = normalize(vec3(wave(p - vec2(e, 0.0), t) - wave(p + vec2(e, 0.0), t), 8.0, wave(p - vec2(0.0, e), t) - wave(p + vec2(0.0, e), t)));
	NORMAL = normalize((VIEW_MATRIX * vec4(nrm, 0.0)).xyz);
	float r = length(p - center) / radius;
	vec3 col = mix(deep, shallow, smoothstep(0.35, 1.0, r));
	float fres = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 3.0);
	ALBEDO = col + vec3(0.6, 0.75, 0.8) * fres * 0.35;
	ALPHA = mix(0.78, 0.95, fres);
	ROUGHNESS = 0.06;
	METALLIC = 0.1;
	SPECULAR = 0.9;
	// kleine helle Wellenkämme
	EMISSION = vec3(0.9, 1.0, 1.0) * smoothstep(1.05, 1.2, h0) * 0.12;
}
