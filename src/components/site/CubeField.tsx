import { useTheme } from "@/hooks/use-theme";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const COLS = 34;
const ROWS = 20;
const GAP = 0.56;

function Field() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const { camera, pointer } = useThree();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const hit = useMemo(() => new THREE.Vector3(99, 0, 99), []);
  const target = useMemo(() => new THREE.Vector3(99, 0, 99), []);
  const heights = useMemo(() => new Float32Array(COLS * ROWS), []);
  const { theme } = useTheme();
  const dark = theme === "dark";
  const ink = useMemo(() => new THREE.Color(dark ? "#232c42" : "#d9d6cc"), [dark]);
  const cobalt = useMemo(() => new THREE.Color(dark ? "#5b7cff" : "#2442e0"), [dark]);
  const tmp = useMemo(() => new THREE.Color(), []);

  useFrame((state) => {
    const m = mesh.current;
    if (!m) return;
    // Scrolling through the hero pulls the camera up and back and stirs the field.
    const p = Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight)));
    camera.position.y = 8.5 + p * 5.5;
    camera.position.z = 9 - p * 2.5;
    camera.lookAt(0, 0, 0);
    ray.setFromCamera(pointer, camera);
    if (ray.ray.intersectPlane(plane, target)) hit.lerp(target, 0.12);
    const t = state.clock.elapsedTime;
    const amp = 0.18 + p * 0.45;
    let i = 0;
    for (let x = 0; x < COLS; x++) {
      for (let z = 0; z < ROWS; z++) {
        const px = (x - COLS / 2) * GAP;
        const pz = (z - ROWS / 2) * GAP;
        const d = Math.hypot(px - hit.x, pz - hit.z);
        const wave = Math.sin(px * 0.6 + t * 0.8) * Math.cos(pz * 0.5 + t * 0.6) * amp;
        const lift = Math.max(0, 2.6 - d) ** 2 * 0.42;
        const h = 0.25 + wave + 0.18 + lift;
        heights[i] = THREE.MathUtils.lerp(heights[i] ?? 0, h, 0.15);
        const hh = heights[i] ?? 0.3;
        dummy.position.set(px, hh / 2, pz);
        dummy.scale.set(1, hh, 1);
        dummy.updateMatrix();
        m.setMatrixAt(i, dummy.matrix);
        tmp.copy(ink).lerp(cobalt, Math.min(1, lift / 2.2 + p * 0.12));
        m.setColorAt(i, tmp);
        i++;
      }
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, COLS * ROWS]} castShadow receiveShadow>
      <boxGeometry args={[GAP * 0.86, 1, GAP * 0.86]} />
      <meshStandardMaterial roughness={0.55} metalness={0.05} />
    </instancedMesh>
  );
}

export default function CubeField() {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [6, 8.5, 9], fov: 38 }}
      onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[5, 10, 4]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />
      <directionalLight position={[-6, 3, -4]} intensity={0.5} color="#a9b8ff" />
      <Field />
    </Canvas>
  );
}
