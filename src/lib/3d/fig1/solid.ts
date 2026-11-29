import { Color, ShaderMaterial } from 'three';

/**
 * Flat paper shading with pencil hatching on the side faces. `uSweep` is the
 * "compile" wipe: nothing is drawn (or written to depth) to the right of it.
 */
export function solidMaterial() {
	return new ShaderMaterial({
		uniforms: {
			uColor: { value: new Color() },
			uShade: { value: new Color() },
			uSweep: { value: -1000 },
			uHatch: { value: 6 },
		},
		polygonOffset: true,
		polygonOffsetFactor: 2,
		polygonOffsetUnits: 2,
		vertexShader: /* glsl */ `
			varying vec3 vNormalW;
			varying float vAcross;
			void main() {
				vec4 world = modelMatrix * vec4(position, 1.0);
				vNormalW = normalize(mat3(modelMatrix) * normal);
				vAcross = (world.x - world.z) * 0.7071;
				gl_Position = projectionMatrix * viewMatrix * world;
			}
		`,
		fragmentShader: /* glsl */ `
			uniform vec3 uColor;
			uniform vec3 uShade;
			uniform float uSweep;
			uniform float uHatch;
			varying vec3 vNormalW;
			varying float vAcross;
			void main() {
				if (vAcross > uSweep) discard;
				float side = 1.0 - step(0.5, vNormalW.y);
				float facing = step(0.5, abs(vNormalW.x));
				float hatch = step(mod(gl_FragCoord.x + gl_FragCoord.y, uHatch), uHatch * 0.18);
				float amount = side * (0.08 + 0.1 * facing + 0.28 * hatch);
				gl_FragColor = vec4(mix(uColor, uShade, amount), 1.0);
				#include <colorspace_fragment>
			}
		`,
	});
}
