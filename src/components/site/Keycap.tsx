import { useTheme } from "@/hooks/use-theme";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox, Text } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";

const KEYS = ["<", "/", ">", "{", "}"];

function Cap({ i, label }: { i: number; label: string }) {
  const g = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!g.current) return;
    const { x, y } = state.pointer;
    const t = state.clock.elapsedTime;
    g.current.rotation.x = THREE.MathUtils.lerp(g.current.rotation.x, -0.5 - y * 0.6, 0.08);
    g.current.rotation.y = THREE.MathUtils.lerp(
      g.current.rotation.y,
      x * 0.9 + (i - 2) * 0.12,
      0.08,
    );
    g.current.position.y = Math.sin(t * 1.3 + i) * 0.08 + (i % 2 ? 0.25 : -0.15);
  });
  const hot = label === "/";
  const dark = useTheme().theme === "dark";
  const base = dark ? "#2a3550" : "#f4f1ea";
  const fg = dark ? "#eef1f6" : "#1b2340";
  const blue = dark ? "#5b7cff" : "#2442e0";
  return (
    <group ref={g} position={[(i - 2) * 1.25, 0, 0]}>
      <RoundedBox args={[1, 0.62, 1]} radius={0.14} smoothness={4} castShadow>
        <meshStandardMaterial color={hot ? blue : base} roughness={0.4} />
      </RoundedBox>
      <Text
        position={[0, 0.32, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.42}
        color={hot ? "#f4f1ea" : fg}
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  );
}

export default function Keycap() {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 3.2, 5], fov: 40 }}
      onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 6, 4]} intensity={2} />
      {KEYS.map((k, i) => (
        <Cap key={k} i={i} label={k} />
      ))}
    </Canvas>
  );
}
