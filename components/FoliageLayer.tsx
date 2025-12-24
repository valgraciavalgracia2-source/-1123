
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MorphState, CONFIG, COLORS } from '../constants';

const vertexShader = `
  uniform float uTime;
  uniform float uProgress;
  attribute vec3 aTreePos;
  attribute vec3 aScatterPos;
  attribute float aScale;
  varying float vHighlight;
  varying float vRandom;

  float hash(float n) { return fract(sin(n) * 43758.5453123); }

  void main() {
    vRandom = hash(aScale * 100.0);
    vec3 mixedPos = mix(aScatterPos, aTreePos, uProgress);
    
    // Subtle physical jitter
    float jitter = sin(uTime * 2.0 + vRandom * 10.0) * 0.02 * uProgress;
    mixedPos += jitter;

    vec4 mvPosition = modelViewMatrix * vec4(mixedPos, 1.0);
    
    // Size based on scale and distance - Reverted to 260
    float baseSize = 260.0; 
    gl_PointSize = (baseSize * aScale) * (1.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
    
    vHighlight = smoothstep(-1.0, 1.0, sin(aTreePos.y * 1.5 + uTime * 1.0));
  }
`;

const fragmentShader = `
  varying float vHighlight;
  varying float vRandom;
  uniform vec3 uEmerald;
  uniform vec3 uGold;

  void main() {
    vec2 cxy = 2.0 * gl_PointCoord - 1.0;
    float diamond = abs(cxy.x) + abs(cxy.y);
    if (diamond > 1.0) discard;
    
    // Reverted mask for a slightly softer but still solid look
    float mask = smoothstep(1.0, 0.7, diamond); 
    
    vec3 baseColor = mix(uEmerald * 1.2, uGold * 0.7, vRandom * 0.4);
    vec3 color = mix(baseColor, uGold * 1.3, vHighlight * 0.4);
    
    // Practically opaque for high saturation and solidity
    gl_FragColor = vec4(color * (1.0 + vHighlight * 0.2), mask * 0.99);
  }
`;

export const FoliageLayer: React.FC<{ morphState: MorphState }> = ({ morphState }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const targetProgress = useRef(0);
  const currentProgress = useRef(0);

  const attributes = useMemo(() => {
    const treePositions = new Float32Array(CONFIG.PARTICLE_COUNT * 3);
    const scatterPositions = new Float32Array(CONFIG.PARTICLE_COUNT * 3);
    const scales = new Float32Array(CONFIG.PARTICLE_COUNT);

    for (let i = 0; i < CONFIG.PARTICLE_COUNT; i++) {
      const h = Math.random() * CONFIG.TREE_HEIGHT;
      const radiusAtH = (CONFIG.TREE_RADIUS * (CONFIG.TREE_HEIGHT - h)) / CONFIG.TREE_HEIGHT;
      const angle = Math.random() * Math.PI * 2;
      
      const r = Math.pow(Math.random(), 0.9) * radiusAtH;
      
      treePositions[i * 3] = Math.cos(angle) * r;
      treePositions[i * 3 + 1] = h;
      treePositions[i * 3 + 2] = Math.sin(angle) * r;

      const dist = 7 + Math.random() * CONFIG.SCATTER_RADIUS;
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.random() * Math.PI;
      
      scatterPositions[i * 3] = dist * Math.sin(theta) * Math.cos(phi);
      scatterPositions[i * 3 + 1] = dist * Math.sin(theta) * Math.sin(phi) + 5;
      scatterPositions[i * 3 + 2] = dist * Math.cos(theta);

      scales[i] = 0.5 + Math.random() * 1.0; 
    }

    return { treePositions, scatterPositions, scales };
  }, []);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uEmerald: { value: new THREE.Color(COLORS.EMERALD_BRIGHT) },
    uGold: { value: new THREE.Color(COLORS.GOLD_METAL) }
  }), []);

  useFrame((state, delta) => {
    if (pointsRef.current) {
      targetProgress.current = morphState === MorphState.TREE_SHAPE ? 1 : 0;
      currentProgress.current = THREE.MathUtils.lerp(currentProgress.current, targetProgress.current, delta * 2.0);
      const mat = pointsRef.current.material as THREE.ShaderMaterial;
      mat.uniforms.uProgress.value = currentProgress.current;
      mat.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={CONFIG.PARTICLE_COUNT} array={attributes.scatterPositions} itemSize={3} />
        <bufferAttribute attach="attributes-aTreePos" count={CONFIG.PARTICLE_COUNT} array={attributes.treePositions} itemSize={3} />
        <bufferAttribute attach="attributes-aScatterPos" count={CONFIG.PARTICLE_COUNT} array={attributes.scatterPositions} itemSize={3} />
        <bufferAttribute attach="attributes-aScale" count={CONFIG.PARTICLE_COUNT} array={attributes.scales} itemSize={1} />
      </bufferGeometry>
      <shaderMaterial 
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
