
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MorphState, CONFIG, COLORS } from '../constants';

const tempObject = new THREE.Object3D();

export const OrnamentSystem: React.FC<{ morphState: MorphState }> = ({ morphState }) => {
  const baubleRef = useRef<THREE.InstancedMesh>(null);
  const giftRef = useRef<THREE.InstancedMesh>(null);
  const starRef = useRef<THREE.InstancedMesh>(null);
  const lightRef = useRef<THREE.InstancedMesh>(null);
  const topStarRef = useRef<THREE.Mesh>(null);
  const progressRef = useRef(0);

  // Define a 5-pointed star shape once
  const starGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const points = 5;
    const outerRadius = 1;
    const innerRadius = 0.45;
    for (let i = 0; i < points * 2; i++) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = (i * Math.PI) / points - Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1 });
  }, []);

  const data = useMemo(() => {
    const baubles = [];
    const gifts = [];
    const stars = [];
    const lights = [];

    const getTreePosition = (hRange: [number, number], rFactor = 1.0, isCore = false) => {
      const h = hRange[0] + Math.random() * (hRange[1] - hRange[0]);
      const radiusAtH = (CONFIG.TREE_RADIUS * (CONFIG.TREE_HEIGHT - h)) / CONFIG.TREE_HEIGHT;
      const angle = Math.random() * Math.PI * 2;
      const r = isCore ? (Math.pow(Math.random(), 0.6) * radiusAtH) : (radiusAtH * rFactor);
      return new THREE.Vector3(Math.cos(angle) * r, h, Math.sin(angle) * r);
    };

    const getScatterPosition = () => {
      return new THREE.Vector3().setFromSphericalCoords(
        7 + Math.random() * CONFIG.SCATTER_RADIUS,
        Math.random() * Math.PI,
        Math.random() * Math.PI * 2
      ).add(new THREE.Vector3(0, 5, 0));
    };

    // Reverted scales
    for (let i = 0; i < CONFIG.GIFT_COUNT; i++) {
      const isRuby = Math.random() > 0.5;
      gifts.push({
        treePos: getTreePosition([0.1, CONFIG.TREE_HEIGHT * 0.85], 0.95, true),
        scatterPos: getScatterPosition(),
        scale: 0.18 + Math.random() * 0.28,
        rotation: new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI),
        weight: 3.0,
        phase: Math.random() * Math.PI * 2,
        color: new THREE.Color(isRuby ? COLORS.RUBY_RED : COLORS.EMERALD_BRIGHT)
      });
    }

    for (let i = 0; i < CONFIG.ORNAMENT_COUNT; i++) {
      baubles.push({ 
        treePos: getTreePosition([1.0, CONFIG.TREE_HEIGHT - 0.5], 1.04), 
        scatterPos: getScatterPosition(), 
        scale: 0.1 + Math.random() * 0.12, 
        rotation: new THREE.Euler(Math.random(), Math.random(), Math.random()),
        weight: 1.2,
        phase: Math.random() * Math.PI * 2
      });
    }

    for (let i = 0; i < CONFIG.STAR_COUNT; i++) {
      const isRuby = Math.random() > 0.7;
      stars.push({
        treePos: getTreePosition([2.0, CONFIG.TREE_HEIGHT], 1.06),
        scatterPos: getScatterPosition(),
        scale: 0.08 + Math.random() * 0.15,
        rotation: new THREE.Euler(Math.random(), Math.random(), Math.random()),
        weight: 0.8,
        phase: Math.random() * Math.PI * 2,
        color: new THREE.Color(isRuby ? COLORS.RUBY_BRIGHT : COLORS.GOLD_SHINE)
      });
    }

    for (let i = 0; i < CONFIG.LIGHT_COUNT; i++) {
      lights.push({
        treePos: getTreePosition([0.5, CONFIG.TREE_HEIGHT - 0.2], 0.92, true),
        scatterPos: getScatterPosition(),
        scale: 0.05 + Math.random() * 0.06,
        weight: 0.4,
        phase: Math.random() * Math.PI * 2
      });
    }

    return { baubles, gifts, stars, lights };
  }, []);

  const topStarTargetData = useMemo(() => ({
    treePos: new THREE.Vector3(0, CONFIG.TREE_HEIGHT + 0.35, 0),
    scatterPos: new THREE.Vector3(0, 18, 0),
    scale: 0.6 // Reduced volume as requested
  }), []);

  useFrame((state, delta) => {
    const target = morphState === MorphState.TREE_SHAPE ? 1 : 0;
    progressRef.current = THREE.MathUtils.lerp(progressRef.current, target, delta * 1.8);
    const p = progressRef.current;
    const time = state.clock.elapsedTime;

    // Update top star
    if (topStarRef.current) {
      const pos = new THREE.Vector3().lerpVectors(topStarTargetData.scatterPos, topStarTargetData.treePos, p);
      if (p < 0.95) {
        pos.y += Math.sin(time * 0.6) * 1.5 * (1 - p);
        pos.x += Math.cos(time * 0.4) * 1.5 * (1 - p);
      }
      topStarRef.current.position.copy(pos);
      topStarRef.current.rotation.y = time * 0.7;
      topStarRef.current.scale.setScalar(topStarTargetData.scale * p + 0.001);
    }

    const updateInstances = (mesh: THREE.InstancedMesh | null, items: any[], isLight = false) => {
      if (!mesh) return;
      items.forEach((item, i) => {
        const pos = new THREE.Vector3().lerpVectors(item.scatterPos, item.treePos, p);
        const driftAmp = (1 - p) * (1.8 / item.weight);
        const driftSpeed = 0.8 / item.weight;
        
        pos.x += Math.sin(time * driftSpeed + item.phase) * 0.3 * driftAmp;
        pos.y += Math.cos(time * driftSpeed * 0.8 + item.phase) * 0.4 * driftAmp;
        pos.z += Math.sin(time * driftSpeed * 1.1 + item.phase) * 0.3 * driftAmp;
        
        tempObject.position.copy(pos);
        tempObject.scale.setScalar(item.scale);
        
        if (item.rotation) {
          const rotSpeed = isLight ? 0.1 : (1.5 / item.weight);
          tempObject.rotation.set(
            item.rotation.x + time * rotSpeed * (1 - p),
            item.rotation.y + time * (rotSpeed * 0.5),
            item.rotation.z
          );
        }
        
        tempObject.updateMatrix();
        mesh.setMatrixAt(i, tempObject.matrix);
        if (item.color) mesh.setColorAt(i, item.color);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    };

    updateInstances(baubleRef.current, data.baubles);
    updateInstances(giftRef.current, data.gifts);
    updateInstances(starRef.current, data.stars);
    updateInstances(lightRef.current, data.lights, true);
  });

  return (
    <group>
      {/* Top Star - Changed to a 5-pointed star geometry */}
      <mesh ref={topStarRef} geometry={starGeometry}>
        <meshStandardMaterial 
          color="#ffd700" 
          emissive="#ffae00" 
          emissiveIntensity={2.5} 
          metalness={1.0}
          roughness={0.1}
        />
        <pointLight intensity={2.0} distance={7} color="#ffd700" />
      </mesh>

      <instancedMesh ref={giftRef} args={[undefined, undefined, CONFIG.GIFT_COUNT]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial 
          metalness={0.5} 
          roughness={0.2}
          envMapIntensity={1.2}
        />
      </instancedMesh>

      <instancedMesh ref={baubleRef} args={[undefined, undefined, CONFIG.ORNAMENT_COUNT]} castShadow>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial 
          metalness={0.95} 
          roughness={0.05} 
          color={COLORS.GOLD_METAL} 
          emissive={COLORS.GOLD_METAL}
          emissiveIntensity={0.15}
        />
      </instancedMesh>

      <instancedMesh ref={starRef} args={[undefined, undefined, CONFIG.STAR_COUNT]} castShadow>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial 
          metalness={0.8} 
          roughness={0.1} 
          envMapIntensity={1.8}
        />
      </instancedMesh>

      <instancedMesh ref={lightRef} args={[undefined, undefined, CONFIG.LIGHT_COUNT]}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshStandardMaterial 
          color={COLORS.WHITE_GLOW} 
          emissive={COLORS.GOLD_SHINE} 
          emissiveIntensity={3.5} 
          transparent
          opacity={0.95}
        />
      </instancedMesh>
    </group>
  );
};
