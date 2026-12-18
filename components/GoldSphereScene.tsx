// @ts-nocheck
/**
 * Portada: esfera de oro realista flotando sobre ondas de resonancia.
 * La iluminación es un estudio generado en el navegador (sin archivos externos).
 */
import React, { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, ContactShadows, MeshDistortMaterial, Float } from '@react-three/drei';
import * as THREE from 'three';

const PLANE_Y = -1.75;

const HDRI = '/luz-amanecer.exr'; // HDRI fotográfico de amanecer (Poly Haven, CC0), servido desde /public
const Studio = () => (
  <Environment files={HDRI} resolution={512} frames={1} environmentRotation={[0, Math.PI * 0.15, 0]}>
    {/* luz principal cálida desde arriba */}
    <Lightformer form="rect" intensity={2} color="#FFF4DE" position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[12, 6, 1]} />
    {/* aro frontal: reflejo circular en la esfera */}
    <Lightformer form="ring" intensity={1.5} color="#ffffff" position={[2, 2, 6]} scale={2.5} />
    {/* rebote cálido del suelo */}
      </Environment>
);

const Ripple = ({ delay }: { delay: number }) => {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    const t = ((clock.getElapsedTime() + delay) % 7) / 7; // 0..1
    const s = 1 + t * 4.5;
    ref.current?.scale.set(s, s, s);
    if (mat.current) mat.current.opacity = Math.sin(t * Math.PI) * 0.7;
  });
  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} position-y={PLANE_Y + 0.01}>
      <torusGeometry args={[1, 0.012, 12, 160]} />
      <meshStandardMaterial ref={mat} color="#C5A059" metalness={1} roughness={0.25} transparent opacity={0} />
    </mesh>
  );
};

const Rings = () => {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.children.forEach((c, i) => {
      c.position.y = PLANE_Y + Math.sin(clock.getElapsedTime() * 0.8 - i * 0.6) * 0.04;
    });
  });
  return (
    <>
      <group ref={group}>
        {[1.9, 2.6, 3.4, 4.3, 5.3].map((r, i) => (
          <mesh key={r} rotation-x={-Math.PI / 2} position-y={PLANE_Y}>
            <torusGeometry args={[r, 0.012, 16, 200]} />
            <meshStandardMaterial color="#A8A29E" metalness={0.9} roughness={0.2} transparent opacity={0.6 - i * 0.1} />
          </mesh>
        ))}
      </group>
      {[0, 1.75, 3.5, 5.25].map((d) => <Ripple key={d} delay={d} />)}
    </>
  );
};

const Sphere = () => {
  const { viewport, pointer } = useThree();
  const mobile = viewport.width < 7;
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!group.current) return;
    // ligera respuesta al cursor
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, pointer.x * 0.25, 0.04);
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -pointer.y * 0.1, 0.04);
  });
  return (
    <group ref={group} position={mobile ? [0, 0.1, 0] : [2.5, -0.25, 0]} scale={mobile ? 0.9 : 1}>
      <Float speed={1.6} rotationIntensity={0.15} floatIntensity={0.6} floatingRange={[0, 0.35]}>
        <mesh position-y={0.35} castShadow>
          <sphereGeometry args={[1.45, 128, 128]} />
          <MeshDistortMaterial
            color="#F2B84B"
            metalness={1}
            roughness={0.16}
            clearcoat={1}
            clearcoatRoughness={0.05}
            envMapIntensity={1.4}
            distort={0.06}
            speed={1.4}
          />
        </mesh>
      </Float>
      <Rings />
      <ContactShadows position={[0, PLANE_Y - 0.01, 0]} opacity={0.45} scale={9} blur={2.8} far={4} color="#6B5222" />
    </group>
  );
};

const GoldSphereScene: React.FC = () => (
  <div className="absolute inset-0">
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      camera={{ position: [0, 1.4, 10], fov: 35 }}
    >
      <ambientLight intensity={0.3} />
      <directionalLight position={[4, 8, 5]} intensity={1.2} color="#FFF4DE" />
      <Studio />
      <Sphere />
      <fog attach="fog" args={['#F9F8F4', 8, 16]} />
    </Canvas>
  </div>
);

export default GoldSphereScene;
