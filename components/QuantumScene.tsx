
// @ts-nocheck
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useRef, Suspense, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sphere, Torus, Environment, Html, Billboard, useTexture } from '@react-three/drei';
import * as THREE from 'three';

/* ---------- Magia con el mouse ----------
   Se escucha el puntero en toda la ventana (el texto de la portada queda encima del canvas). */
const pointer = { x: 0, y: 0, inside: false, pulses: [] as number[], cx: 0, cy: 0.27 };
// cx/cy = centro de la esfera en pantalla (coordenadas -1..1), se actualiza cada cuadro
const nearSphere = () => Math.hypot(pointer.x - pointer.cx, pointer.y - pointer.cy);

const usePointerTracking = (el: React.RefObject<HTMLDivElement>) => {
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const r = el.current?.getBoundingClientRect();
      if (!r) return;
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
      pointer.inside = e.clientY >= r.top && e.clientY <= r.bottom;
    };
    const down = (e: PointerEvent) => {
      move(e);
      if (pointer.inside) pointer.pulses.push(performance.now());
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
    };
  }, [el]);
};

// Simplified Loader
function Loader() {
  return (
    <Html center>
      <div className="flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#C5A059] border-t-transparent rounded-full animate-spin"></div>
      </div>
    </Html>
  );
}

const RippleRing = ({ radius, delay, opacity }: { radius: number, delay: number, opacity: number }) => {
    const ref = useRef<THREE.Mesh>(null);
    useFrame((state) => {
        if (ref.current) {
            const t = state.clock.getElapsedTime();
            ref.current.position.z = Math.sin(t * 0.5 + delay) * 0.2;
            ref.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.2 + delay) * 0.05;
            ref.current.rotation.y = Math.sin(t * 0.1 + delay) * 0.05;
        }
    })

    return (
        <Torus ref={ref} args={[radius, 0.02, 16, 128]} rotation={[Math.PI / 2, 0, 0]}>
            <meshStandardMaterial 
                color="#D9B36A" 
                roughness={0.15} 
                metalness={0.8} 
                transparent 
                opacity={opacity} 
            />
        </Torus>
    )
}

// Galaxia dorada en el centro de la esfera (recorte circular con bordes difuminados).
const InnerGalaxy = () => {
    const tex = useTexture('/galaxia-centro.webp');
    tex.colorSpace = THREE.SRGBColorSpace;
    const ref = useRef<THREE.Mesh>(null);
    const mat = useRef<THREE.MeshBasicMaterial>(null);
    const spin = useRef(0);
    useFrame((_, dt) => {
        // giro lento; se acelera y brilla cuando el cursor se acerca a la esfera
        const near = Math.max(0, 1 - nearSphere() / 0.55);
        spin.current += dt * (0.05 + near * 0.35);
        if (ref.current) {
            ref.current.rotation.z = -spin.current;
            const s = 1 + near * 0.06;
            ref.current.scale.setScalar(THREE.MathUtils.lerp(ref.current.scale.x, s, 0.08));
        }
        if (mat.current) {
            const c = 1.7 + near * 0.8;
            mat.current.color.lerp(new THREE.Color(c, c, c), 0.08);
        }
    });
    return (
        <Billboard position={[0, 0.5, 0]}>
            <mesh ref={ref} position={[0, 0, 0.05]} renderOrder={1}>
                <circleGeometry args={[0.4, 96]} />
                <meshBasicMaterial ref={mat} map={tex} transparent depthWrite={false} toneMapped={false} />
            </mesh>
        </Billboard>
    );
};

// Polvo de estrellas dentro de la esfera, para dar profundidad al cosmos.
// Mapa de entorno con el cosmos dorado (reemplaza el HDRI de la playa).
const CosmosEnvironment = () => {
    const tex = useTexture('/cosmos-dorado.jpg');
    const env = React.useMemo(() => {
        const c = tex.clone();
        c.mapping = THREE.EquirectangularReflectionMapping;
        c.colorSpace = THREE.SRGBColorSpace;
        c.needsUpdate = true;
        return c;
    }, [tex]);
    return <Environment map={env} environmentIntensity={1.4} />;
};

// El universo dentro de la esfera: el cosmos dorado pintado por dentro de una esfera interior.
const CosmosCore = () => {
    const tex = useTexture('/cosmos-dorado.jpg');
    tex.colorSpace = THREE.SRGBColorSpace;
    const ref = useRef<THREE.Mesh>(null);
    useFrame((_, dt) => { if (ref.current) ref.current.rotation.y -= dt * 0.02; });
    return (
        <mesh ref={ref} position={[0, 0.5, 0]} renderOrder={0}>
            <sphereGeometry args={[0.49, 64, 64]} />
            <meshBasicMaterial map={tex} side={THREE.BackSide} toneMapped={false} color={[2.1, 1.85, 1.5]} />
        </mesh>
    );
};

const CosmosDust = () => {
    const ref = useRef<THREE.Points>(null);
    const geo = React.useMemo(() => {
        const n = 900, pos = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
            const r = 0.44 * Math.cbrt(Math.random());
            const t = Math.random() * Math.PI * 2, p = Math.acos(2 * Math.random() - 1);
            pos[i * 3] = r * Math.sin(p) * Math.cos(t);
            pos[i * 3 + 1] = r * Math.sin(p) * Math.sin(t) * 0.55; // disco aplanado
            pos[i * 3 + 2] = r * Math.cos(p);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        return g;
    }, []);
    useFrame((_, dt) => { if (ref.current) ref.current.rotation.y += dt * 0.04; });
    return (
        <points ref={ref} geometry={geo} position={[0, 0.5, 0]} renderOrder={2}>
            <pointsMaterial color="#FFE2A0" size={0.012} sizeAttenuation transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} />
        </points>
    );
};

/* Textura de degradado radial para resplandor y destellos (sin posprocesado) */
const radialTex = (stops: [number, string][]) => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d')!;
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(([o, col]) => grd.addColorStop(o, col));
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
};

/* Resplandor dorado suave alrededor de la esfera (efecto bloom) */
const Halo = () => {
    const tex = React.useMemo(() => radialTex([[0, 'rgba(255,214,140,0.85)'], [0.3, 'rgba(240,190,100,0.45)'], [0.6, 'rgba(220,170,90,0.12)'], [1, 'rgba(220,170,90,0)']]), []);
    const ref = useRef<THREE.Mesh>(null);
    useFrame(({ clock }) => {
        const near = Math.max(0, 1 - nearSphere() / 0.6);
        const s = 1 + Math.sin(clock.elapsedTime * 0.6) * 0.03 + near * 0.12;
        if (ref.current) ref.current.scale.setScalar(THREE.MathUtils.lerp(ref.current.scale.x, s, 0.06));
    });
    return (
        <Billboard position={[0, 0.5, 0]}>
            <mesh ref={ref} position={[0, 0, -0.6]} renderOrder={-1}>
                <planeGeometry args={[3.2, 3.2]} />
                <meshBasicMaterial map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
            </mesh>
        </Billboard>
    );
};

/* Destello especular fotográfico sobre el cristal */
const Highlight = () => {
    const tex = React.useMemo(() => radialTex([[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,250,235,0.7)'], [0.6, 'rgba(255,240,210,0.15)'], [1, 'rgba(255,240,210,0)']]), []);
    return (
        <Billboard position={[0, 0.5, 0]}>
            <mesh position={[-0.2, 0.24, 0.48]} rotation={[0, 0, 0.7]} renderOrder={4}>
                <planeGeometry args={[0.26, 0.15]} />
                <meshBasicMaterial map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
            </mesh>
            <mesh position={[0.22, -0.26, 0.48]} renderOrder={4}>
                <planeGeometry args={[0.12, 0.12]} />
                <meshBasicMaterial map={tex} transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
            </mesh>
        </Billboard>
    );
};

const CentralDroplet = () => {
    const tilt = useRef<THREE.Group>(null);
    useFrame(() => {
        // la esfera se inclina y se desplaza levemente hacia el cursor
        const g = tilt.current;
        if (!g) return;
        g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, pointer.x * 0.35, 0.04);
        g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, -pointer.y * 0.2, 0.04);
        g.position.x = THREE.MathUtils.lerp(g.position.x, pointer.x * 0.25, 0.03);
        g.position.y = THREE.MathUtils.lerp(g.position.y, pointer.y * 0.12, 0.03);
    });
    return (
      <group ref={tilt}>
        <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5} floatingRange={[0, 0.5]}>
          {/* esfera más grande que la original (escala 1.8) */}
          <group scale={1.8} position={[0, -0.35, 0]}>
            <Halo />
            <InnerGalaxy />
            <Highlight />
            <CosmosDust />
            <CosmosCore />
            {/* cáscara de cristal: reflejos del cosmos dorado y brillo en el borde */}
            <Sphere args={[0.5, 128, 128]} position={[0, 0.5, 0]} renderOrder={3}>
                <meshPhysicalMaterial
                    color="#FFF3DA"
                    metalness={0}
                    roughness={0.02}
                    clearcoat={1}
                    clearcoatRoughness={0}
                    envMapIntensity={3.2}
                    emissive="#E8C27A"
                    emissiveIntensity={0.35}
                    transparent
                    opacity={0.24}
                    depthWrite={false}
                />
            </Sphere>
          </group>
        </Float>
      </group>
    )
}

/* Onda de resonancia: nace bajo la esfera al hacer clic o tocar, o al acercar el cursor a la esfera. */
const PulseRings = () => {
    const rings = useRef<THREE.Mesh[]>([]);
    const starts = useRef<number[]>([-1e9, -1e9, -1e9, -1e9]);
    const wasNear = useRef(false);
    const lastAuto = useRef(0);
    useFrame(() => {
        const now = performance.now();
        const near = nearSphere() < 0.3;
        if (near && !wasNear.current && now - lastAuto.current > 1500) {
            pointer.pulses.push(now);
            lastAuto.current = now;
        }
        wasNear.current = near;
        while (pointer.pulses.length) {
            const t = pointer.pulses.shift()!;
            const i = starts.current.indexOf(Math.min(...starts.current));
            starts.current[i] = t;
        }
        rings.current.forEach((m, i) => {
            if (!m) return;
            const p = (now - starts.current[i]) / 3200; // 3.2 s
            const on = p >= 0 && p <= 1;
            m.visible = on;
            if (!on) return;
            const e = 1 - Math.pow(1 - p, 3);
            const r = 0.6 + e * 6.5;
            m.scale.set(r, r, r);
            (m.material as THREE.MeshStandardMaterial).opacity = (1 - p) * 0.9;
        });
    });
    return (
        <group position={[0, -1, 0]} rotation={[0.4, 0, 0]}>
            {[0, 1, 2, 3].map((i) => (
                <mesh key={i} ref={(m) => (rings.current[i] = m!)} rotation={[Math.PI / 2, 0, 0]} visible={false}>
                    <torusGeometry args={[1, 0.012, 16, 160]} />
                    <meshStandardMaterial color="#C5A059" metalness={1} roughness={0.15} emissive="#C5A059" emissiveIntensity={0.6} transparent opacity={0} />
                </mesh>
            ))}
        </group>
    );
};

/* Composición: en escritorio la esfera va a la derecha del texto; en móvil, arriba del texto. */
const Stage = ({ children }: { children: React.ReactNode }) => {
    const ref = useRef<THREE.Group>(null);
    const { size, camera } = useThree();
    const v = new THREE.Vector3();
    useFrame(() => {
        const g = ref.current;
        if (!g) return;
        const aspect = size.width / size.height;
        const wide = size.width >= 1024;
        const tx = wide ? 0.42 * aspect * 2.55 : 0;
        const ty = wide ? -0.3 : 0.95;
        const sc = wide ? 1.12 : Math.min(0.78, 0.48 + aspect * 0.5);
        g.position.x = THREE.MathUtils.lerp(g.position.x, tx, 0.1);
        g.position.y = THREE.MathUtils.lerp(g.position.y, ty, 0.1);
        g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, sc, 0.1));
        // centro de la esfera (mundo 0, 0.55, 0 dentro del escenario) proyectado a pantalla
        v.set(0, 0.55, 0);
        g.localToWorld(v);
        v.project(camera);
        pointer.cx = v.x;
        pointer.cy = v.y;
    });
    return <group ref={ref}>{children}</group>;
};

export const HeroScene: React.FC = () => {
  const wrap = useRef<HTMLDivElement>(null);
  usePointerTracking(wrap);
  return (
    <div ref={wrap} className="absolute inset-0 z-0">
      <Canvas camera={{ position: [0, 2, 8], fov: 35 }}>
        <Suspense fallback={null}>
            <ambientLight intensity={1.5} />
            <spotLight position={[10, 10, 5]} angle={0.5} penumbra={1} intensity={2} color="#ffffff" />
            <spotLight position={[-10, 5, -5]} angle={0.5} penumbra={1} intensity={1} color="#C5A059" />
            <pointLight position={[0, -5, 0]} intensity={1} color="#C5A059" />

            <Stage>
            <CentralDroplet />
            <PulseRings />

            <group position={[0, -1, 0]} rotation={[0.4, 0, 0]}>
                <RippleRing radius={1.5} delay={0} opacity={0.6} />
                <RippleRing radius={2.5} delay={1} opacity={0.5} />
                <RippleRing radius={3.5} delay={2} opacity={0.4} />
                <RippleRing radius={4.5} delay={3} opacity={0.3} />
                <RippleRing radius={5.5} delay={4} opacity={0.2} />
                <RippleRing radius={6.5} delay={5} opacity={0.1} />
            </group>
            </Stage>

            {/* Entorno de cosmos dorado (reflejos y refracción); el fondo visible sigue siendo crema */}
            <CosmosEnvironment />
            <color attach="background" args={['#F9F8F4']} />
            
            <fog attach="fog" args={['#F9F8F4', 5, 20]} />
        </Suspense>
      </Canvas>
    </div>
  );
};
