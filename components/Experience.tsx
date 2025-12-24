
import React from 'react';
import { OrbitControls, Environment, Float } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette, ChromaticAberration, Noise } from '@react-three/postprocessing';
import { FoliageLayer } from './FoliageLayer';
import { OrnamentSystem } from './OrnamentSystem';
import { MorphState, COLORS } from '../constants';
import { Vector2 } from 'three';

interface ExperienceProps {
  state: MorphState;
}

export const Experience: React.FC<ExperienceProps> = ({ state }) => {
  return (
    <>
      <color attach="background" args={[COLORS.EMERALD_DEEP]} />
      
      <OrbitControls 
        enablePan={false} 
        minDistance={5} 
        maxDistance={30}
        autoRotate={state === MorphState.TREE_SHAPE}
        autoRotateSpeed={0.5} // Slower rotation for elegance
        makeDefault
      />
      
      {/* Increased ambient light for overall brightness */}
      <ambientLight intensity={0.8} />
      
      <spotLight 
        position={[15, 20, 15]} 
        angle={0.4} 
        penumbra={1} 
        intensity={1.5} 
        castShadow 
        color={COLORS.GOLD_SHINE}
      />
      
      <pointLight position={[-10, 5, -10]} intensity={0.8} color={COLORS.RUBY_BRIGHT} />
      <pointLight position={[5, 10, 5]} intensity={1.2} color={COLORS.GOLD_SHINE} />

      <Environment preset="studio" />

      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.4}>
        <group position={[0, -4.5, 0]}>
          <FoliageLayer morphState={state} />
          <OrnamentSystem morphState={state} />
        </group>
      </Float>

      <EffectComposer disableNormalPass>
        <Bloom 
          luminanceThreshold={0.8} // Higher threshold means fewer things glow
          mipmapBlur 
          intensity={0.7} // Reduced bloom for softness
          radius={0.4}
        />
        <Vignette eskil={false} offset={0.2} darkness={0.7} /> {/* Softer edges */}
        <ChromaticAberration 
          offset={new Vector2(0.0005, 0.0005)} // Subtle effect
        />
        <Noise opacity={0.01} /> {/* Minimal noise */}
      </EffectComposer>
    </>
  );
};
