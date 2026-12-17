shader_type spatial;
// Grashalme: wiegen sich im Wind, unten dunkler, oben hell.
render_mode cull_disabled;

uniform vec3 root_col : source_color = vec3(0.09, 0.26, 0.07);
uniform vec3 tip_col : source_color = vec3(0.40, 0.66, 0.20);

varying float hgt;
varying float tint;

void vertex() {
	hgt = UV.y;
	vec3 wp = (MODEL_MATRIX * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
	tint = fract(sin(dot(floor(wp.xz * 0.7), vec2(12.9, 78.2))) * 437.5);
	float w = sin(TIME * 1.6 + wp.x * 0.35 + wp.z * 0.27) * 0.5 + sin(TIME * 3.1 + wp.x * 1.3) * 0.18;
	VERTEX.x += w * 0.28 * hgt * hgt;
	VERTEX.z += w * 0.12 * hgt * hgt;
}

void fragment() {
	vec3 c = mix(root_col, tip_col, hgt);
	c *= 0.82 + 0.36 * tint;
	ALBEDO = c;
	ROUGHNESS = 0.8;
	BACKLIGHT = vec3(0.35, 0.5, 0.15);
}
