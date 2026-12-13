import { must } from '../lib/must';
/**
 * The site's single 3D moment: a black Doza takeaway cup, slowly turning, tilting with the
 * mouse or the phone's gyroscope, with soft steam. Lazy-loaded (three.js is its own chunk);
 * the static <CupPoster> stays underneath until the first frame is drawn.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { MARK_D, MARK_FRAME } from '../components/markPaths';

const TOP_Y = 1.05;
const BOTTOM_Y = -1.15;
const R_TOP = 0.8;
const R_BOTTOM = 0.6;
const radiusAt = (y: number) =>
  R_BOTTOM + ((y - BOTTOM_Y) / (TOP_Y - BOTTOM_Y)) * (R_TOP - R_BOTTOM);

function sleeveTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 512;
  const g = must(c.getContext('2d'), '2d canvas');
  g.fillStyle = '#fbfaf8';
  g.fillRect(0, 0, c.width, c.height);
  // Thin double rule top and bottom, like the logo's rings.
  g.fillStyle = '#000';
  for (const y of [22, 34, c.height - 38, c.height - 26]) g.fillRect(0, y, c.width, 4);
  const drawMark = (cx: number) => {
    g.save();
    // Lathe UVs run around the cup, so the canvas is squashed horizontally: compensate.
    const s = 3.1;
    g.translate(cx - 50 * s * 0.78, c.height / 2 - 50 * s);
    g.scale(s * 0.78, s);
    g.lineWidth = 5.5;
    g.strokeStyle = '#000';
    g.stroke(new Path2D(MARK_FRAME));
    g.fillRect(22, 18, 5.5, 64);
    for (const d of MARK_D) g.fill(new Path2D(d), 'evenodd');
    g.restore();
  };
  drawMark(c.width * 0.25);
  drawMark(c.width * 0.75);
  g.font = '800 34px "Archivo Variable", Arial, sans-serif';
  g.textAlign = 'center';
  g.fillText('COFFEE BRAND · EST 2024', c.width * 0.5, c.height / 2 + 12);
  g.fillText('YOUR DAILY DOSE OF DELIGHT', c.width, c.height / 2 + 12);
  g.fillText('YOUR DAILY DOSE OF DELIGHT', 0, c.height / 2 + 12);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function shadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = must(c.getContext('2d'), '2d canvas');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(0,0,0,0.55)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

const steamVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const steamFragment = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform vec3 uColor;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  void main() {
    vec2 uv = vUv;
    float t = uTime * 0.35 + uSeed;
    float n = noise(vec2(uv.y * 3.0 - t * 2.0, uSeed)) * 0.5 + noise(vec2(uv.y * 7.0 - t * 3.0, uSeed * 2.0)) * 0.25;
    float sway = sin(uv.y * 6.0 - t * 3.0 + uSeed * 4.0) * 0.09 * uv.y;
    float x = uv.x - 0.5 - sway - (n - 0.38) * 0.4 * uv.y;
    float width = mix(0.025, 0.13, uv.y);
    float wisp = smoothstep(width, 0.0, abs(x));
    float fade = smoothstep(0.0, 0.18, uv.y) * smoothstep(0.95, 0.35, uv.y);
    float breakup = noise(vec2(uv.x * 5.0, uv.y * 6.0 - t * 2.5));
    gl_FragColor = vec4(uColor, wisp * fade * (0.25 + breakup * 0.75) * 0.5);
  }
`;

function Steam({ color }: { color: string }) {
  const mats = useRef<THREE.ShaderMaterial[]>([]);
  const uniforms = useMemo(
    () =>
      [0.3, 1.7, 3.1].map((seed) => ({
        uTime: { value: 0 },
        uSeed: { value: seed },
        uColor: { value: new THREE.Color(color) },
      })),
    [color],
  );
  useFrame((_, dt) => {
    mats.current.forEach((m) => {
      if (m?.uniforms.uTime) m.uniforms.uTime.value += dt;
    });
  });
  return (
    <group position={[0, TOP_Y + 0.85, 0.1]}>
      {uniforms.map((u, i) => (
        <mesh key={i} position={[(i - 1) * 0.26, i === 1 ? 0.12 : 0, i * 0.01]}>
          <planeGeometry args={[0.6, 1.35]} />
          <shaderMaterial
            ref={(m: THREE.ShaderMaterial | null) => {
              if (m) mats.current[i] = m;
            }}
            uniforms={u}
            vertexShader={steamVertex}
            fragmentShader={steamFragment}
            transparent
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function Cup({ tilt }: { tilt: React.RefObject<{ x: number; y: number }> }) {
  const group = useRef<THREE.Group>(null);
  const spin = useRef(0);

  const { body, lid, sleeve, sleeveMap } = useMemo(() => {
    const bodyPts = [
      new THREE.Vector2(0, BOTTOM_Y),
      new THREE.Vector2(R_BOTTOM - 0.02, BOTTOM_Y),
      new THREE.Vector2(R_BOTTOM, BOTTOM_Y + 0.02),
      new THREE.Vector2(radiusAt(TOP_Y), TOP_Y),
    ];
    const lidPts = [
      new THREE.Vector2(R_TOP - 0.02, TOP_Y - 0.06),
      new THREE.Vector2(R_TOP + 0.05, TOP_Y - 0.04),
      new THREE.Vector2(R_TOP + 0.07, TOP_Y + 0.04),
      new THREE.Vector2(R_TOP + 0.06, TOP_Y + 0.12),
      new THREE.Vector2(R_TOP - 0.02, TOP_Y + 0.14),
      new THREE.Vector2(R_TOP - 0.1, TOP_Y + 0.3),
      new THREE.Vector2(R_TOP - 0.16, TOP_Y + 0.33),
      new THREE.Vector2(0, TOP_Y + 0.34),
    ];
    const s0 = -0.42;
    const s1 = 0.48;
    const sleevePts = [
      new THREE.Vector2(radiusAt(s0) + 0.012, s0),
      new THREE.Vector2(radiusAt(s1) + 0.012, s1),
    ];
    return {
      body: new THREE.LatheGeometry(bodyPts, 96),
      lid: new THREE.LatheGeometry(lidPts, 96),
      sleeve: new THREE.LatheGeometry(sleevePts, 128),
      sleeveMap: sleeveTexture(),
    };
  }, []);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    spin.current += dt * 0.32;
    const tx = tilt.current?.x ?? 0;
    const ty = tilt.current?.y ?? 0;
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, spin.current + tx * 0.6, 0.06);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, ty * 0.22, 0.06);
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, -tx * 0.1, 0.06);
  });

  return (
    <group ref={group} rotation={[0, -Math.PI / 2, 0]}>
      <mesh geometry={body}>
        <meshPhysicalMaterial
          color="#0a0a0a"
          roughness={0.42}
          metalness={0}
          clearcoat={0.7}
          clearcoatRoughness={0.28}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={sleeve}>
        <meshStandardMaterial map={sleeveMap} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={lid}>
        <meshPhysicalMaterial color="#121110" roughness={0.55} clearcoat={0.4} />
      </mesh>
      <mesh position={[0, TOP_Y + 0.335, R_TOP - 0.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <capsuleGeometry args={[0.035, 0.16, 4, 12]} />
        <meshStandardMaterial color="#2a2622" roughness={0.7} />
      </mesh>
    </group>
  );
}

export default function Hero3D({
  onReady,
  steamColor,
}: {
  onReady: () => void;
  steamColor: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const tilt = useRef({ x: 0, y: 0 });
  const [visible, setVisible] = useState(true);
  const shadow = useMemo(() => shadowTexture(), []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting), { threshold: 0 });
    io.observe(el);
    const onPointer = (e: PointerEvent) => {
      tilt.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      tilt.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      tilt.current.x = Math.max(-1, Math.min(1, e.gamma / 30));
      tilt.current.y = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('deviceorientation', onOrient, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('deviceorientation', onOrient);
    };
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        camera={{ position: [0, 0.55, 9.2], fov: 30 }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          requestAnimationFrame(() => requestAnimationFrame(onReady));
        }}
        aria-hidden="true"
      >
        <ambientLight intensity={0.5} />
        <hemisphereLight args={['#fbfaf8', '#141210', 0.6]} />
        <directionalLight position={[3, 4, 5]} intensity={2.4} />
        <directionalLight position={[-4, 2, -3]} intensity={4} color="#c2a688" />
        <directionalLight position={[4, -1, -2]} intensity={1.6} color="#c2a688" />
        <Float
          speed={1.4}
          rotationIntensity={0.08}
          floatIntensity={0.35}
          floatingRange={[-0.06, 0.06]}
        >
          <group position={[0, -0.1, 0]}>
            <Cup tilt={tilt} />
            <Steam color={steamColor} />
          </group>
        </Float>
        <mesh position={[0, BOTTOM_Y - 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.4, 2.4]} />
          <meshBasicMaterial map={shadow} transparent depthWrite={false} />
        </mesh>
      </Canvas>
    </div>
  );
}
