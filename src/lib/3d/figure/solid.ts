import { Color, ShaderMaterial } from 'three';

/**
 * Flat paper shading with pencil hatching on the side faces. `uSweep` is the
 * "compile" wipe: nothing is drawn (or written to depth) to the right of it.
 * With `uComic` the shading is printed as halftone dots instead, `uTint` on one side.
 */
export function solidMaterial(flatFront = false, plain = false) {
	return new ShaderMaterial({
		uniforms: {
			uColor: { value: new Color() },
			uShade: { value: new Color() },
			uSweep: { value: -1000 },
			uHatch: { value: 6 },
			uComic: { value: 0 },
			uFlatFront: { value: flatFront ? 1 : 0 },
			uCell: { value: 7 },
			uPlain: { value: plain ? 1 : 0 },
			uTint: { value: new Color() },
		},
		polygonOffset: true,
		polygonOffsetFactor: 2,
		polygonOffsetUnits: 2,
		vertexShader: /* glsl */ `
			varying vec3 vFace;
			varying float vAcross;
			void main() {
				vec4 world = modelMatrix * vec4(position, 1.0);
				vFace = normal;
				vAcross = (world.x - world.z) * 0.7071;
				gl_Position = projectionMatrix * viewMatrix * world;
			}
		`,
		fragmentShader: /* glsl */ `
			uniform vec3 uColor;
			uniform vec3 uShade;
			uniform float uSweep;
			uniform float uHatch;
			uniform float uComic;
			uniform float uFlatFront;
			uniform float uCell;
			uniform float uPlain;
			uniform vec3 uTint;
			varying vec3 vFace;
			varying float vAcross;
			void main() {
				if (vAcross > uSweep) discard;
				float side = 1.0 - max(step(0.5, vFace.y), uFlatFront * step(0.5, vFace.z));
				// Balls take no side shading, so only a firing neuron stands out.
				side *= 1.0 - uPlain;
				float facing = step(0.5, abs(vFace.x));
				float hatch = step(mod(gl_FragCoord.x + gl_FragCoord.y, uHatch), uHatch * 0.18);
				float amount = side * (0.08 + 0.1 * facing + 0.28 * hatch);
				vec3 colour = mix(uColor, uShade, amount);
				if (uComic > 0.5) {
					// Dots on a grid turned 45 degrees; their size carries the tone.
					vec2 grid = mat2(0.7071, -0.7071, 0.7071, 0.7071) * gl_FragCoord.xy / uCell;
					float tone = mix(clamp(0.1 - vAcross * 0.0012, 0.02, 0.2), 0.28 + 0.3 * facing, side);
					float radius = sqrt(tone / 3.1416);
					float ink = 1.0 - smoothstep(radius - 0.7 / uCell, radius + 0.7 / uCell, length(fract(grid) - 0.5));
					vec3 flatColour = mix(uColor, uTint, side * facing * 0.85);
					colour = mix(flatColour, uShade, ink * 0.9);
				}
				gl_FragColor = vec4(colour, 1.0);
				#include <colorspace_fragment>
			}
		`,
	});
}
