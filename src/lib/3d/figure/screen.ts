import { Color, ShaderMaterial } from 'three';

/**
 * A screenshot on a device. Shares the compile wipe with the solids. `uWipe`
 * slides from `uMap` to `uNext`; comic style prints a light dot screen over it.
 */
export function screenMaterial() {
	return new ShaderMaterial({
		uniforms: {
			uMap: { value: null },
			uNext: { value: null },
			uWipe: { value: 0 },
			uSweep: { value: -1000 },
			uComic: { value: 0 },
			uCell: { value: 7 },
			uEdge: { value: new Color() },
		},
		polygonOffset: true,
		polygonOffsetFactor: 2,
		polygonOffsetUnits: 2,
		vertexShader: /* glsl */ `
			varying vec2 vUv;
			varying float vAcross;
			void main() {
				vec4 world = modelMatrix * vec4(position, 1.0);
				vUv = uv;
				vAcross = (world.x - world.z) * 0.7071;
				gl_Position = projectionMatrix * viewMatrix * world;
			}
		`,
		fragmentShader: /* glsl */ `
			uniform sampler2D uMap;
			uniform sampler2D uNext;
			uniform float uWipe;
			uniform float uSweep;
			uniform float uComic;
			uniform float uCell;
			uniform vec3 uEdge;
			varying vec2 vUv;
			varying float vAcross;
			void main() {
				if (vAcross > uSweep) discard;
				vec3 colour = vUv.x < uWipe ? texture2D(uNext, vUv).rgb : texture2D(uMap, vUv).rgb;
				if (uComic > 0.5) {
					vec2 grid = mat2(0.7071, -0.7071, 0.7071, 0.7071) * gl_FragCoord.xy / (uCell * 0.7);
					colour *= 1.0 - 0.16 * step(length(fract(grid) - 0.5), 0.3);
				}
				if (uWipe > 0.0 && uWipe < 1.0 && abs(vUv.x - uWipe) < 0.012) colour = uEdge;
				gl_FragColor = vec4(colour, 1.0);
				#include <colorspace_fragment>
			}
		`,
	});
}
