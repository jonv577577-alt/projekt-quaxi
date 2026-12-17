shader_type spatial;
// Fliegenberg: Tausende kleine Fliegen – Körper, schimmernde Flügel, rote Augen und Glitzern.
render_mode cull_disabled;

varying vec3 wpos;
varying vec3 wnrm;

void vertex() {
	wpos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	wnrm = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
}

vec2 hash2(vec2 p) {
	return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453);
}
float hash1(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 15731.743); }

// Zellen-Muster: Abstand zur nächsten „Fliege“ und ihre Kennung
vec3 cells(vec2 uv) {
	vec2 g = floor(uv), f = fract(uv);
	float md = 9.0; vec2 id = vec2(0.0); vec2 rel = vec2(0.0);
	for (int y = -1; y <= 1; y++) {
		for (int x = -1; x <= 1; x++) {
			vec2 o = vec2(float(x), float(y));
			vec2 r = o + hash2(g + o) * 0.8 + 0.1 - f;
			float d = dot(r, r);
			if (d < md) { md = d; id = g + o; rel = r; }
		}
	}
	return vec3(md, hash1(id), atan(rel.y, rel.x));
}

void fragment() {
	// Triplanar: oben xz, an steilen Hängen auch xy/zy
	vec3 n = abs(wnrm);
	vec2 uv = (n.y > 0.6) ? wpos.xz : ((n.x > n.z) ? wpos.zy : wpos.xy);
	vec3 a = cells(uv * 4.0);
	vec3 b = cells(uv * 9.0 + 17.0);
	float body = smoothstep(0.16, 0.06, a.x);
	float small = smoothstep(0.14, 0.05, b.x) * (1.0 - body);
	float wing = smoothstep(0.42, 0.18, a.x) * (1.0 - body) * step(0.35, a.y);
	vec3 deep = vec3(0.02, 0.018, 0.017);
	vec3 fly = mix(vec3(0.03, 0.03, 0.035), vec3(0.16, 0.12, 0.08), a.y);
	vec3 col = deep;
	col = mix(col, fly * 0.8, small);
	col = mix(col, fly, body);
	col += vec3(0.10, 0.12, 0.15) * wing * 0.4;
	// rote Augen bei manchen Fliegen
	float eye = step(0.82, a.y) * smoothstep(0.03, 0.0, a.x - 0.0) ;
	col = mix(col, vec3(0.55, 0.06, 0.04), eye * 0.8);
	// Tiefe: Mulden dunkler, Kanten etwas heller
	col *= 0.75 + 0.35 * clamp(wnrm.y, 0.0, 1.0);
	ALBEDO = col;
	ROUGHNESS = mix(0.92, 0.42, body + wing * 0.4);
	SPECULAR = 0.3;
	// Flügel-Schimmern (Regenbogen, je nach Blickwinkel) und seltenes Glitzern
	float fres = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 2.0);
	vec3 iri = 0.5 + 0.5 * cos(6.2831 * (a.y + fres + vec3(0.0, 0.33, 0.67)));
	float glint = step(0.985, hash1(floor(uv * 4.0) + floor(TIME * 1.7 + a.y * 9.0)));
	EMISSION = iri * wing * fres * 0.35 + vec3(0.9, 0.95, 1.0) * glint * body * 0.8;
}
