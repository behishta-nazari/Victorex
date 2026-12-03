import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Stars, OrbitControls } from "@react-three/drei";

function Globe() {
  const globe = useRef();
  const ringOne = useRef();
  const ringTwo = useRef();

  useFrame((state, delta) => {
    if (globe.current) {
      globe.current.rotation.y += delta * 0.18;
      globe.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.08;
    }

    if (ringOne.current) {
      ringOne.current.rotation.z += delta * 0.2;
    }

    if (ringTwo.current) {
      ringTwo.current.rotation.x += delta * 0.15;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.15} floatIntensity={0.3}>
      <group>
        {/* Main Globe */}
        <mesh ref={globe}>
          <sphereGeometry args={[1.25, 64, 64]} />
          <meshPhysicalMaterial
            color="#123f75"
            metalness={0.65}
            roughness={0.25}
            emissive="#087cff"
            emissiveIntensity={0.45}
            clearcoat={1}
            clearcoatRoughness={0.15}
          />
        </mesh>

        {/* Globe Wireframe */}
        <mesh>
          <sphereGeometry args={[1.28, 48, 48]} />
          <meshBasicMaterial
            color="#39cfff"
            wireframe
            transparent
            opacity={0.16}
          />
        </mesh>

        {/* Blue Orbit */}
        <mesh ref={ringOne} rotation={[1.1, 0.3, 0]}>
          <torusGeometry args={[1.65, 0.012, 12, 180]} />
          <meshBasicMaterial color="#46dfff" />
        </mesh>

        {/* Violet Orbit */}
        <mesh ref={ringTwo} rotation={[0.5, 1.1, 0.4]}>
          <torusGeometry args={[1.85, 0.009, 12, 180]} />
          <meshBasicMaterial color="#9272ff" transparent opacity={0.8} />
        </mesh>

        {/* Outer Glow */}
        <mesh>
          <sphereGeometry args={[1.34, 48, 48]} />
          <meshBasicMaterial color="#248dff" transparent opacity={0.06} />
        </mesh>
      </group>
    </Float>
  );
}

export default function Globe3D() {
  return (
    <div className="globe-3d">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={1.2} />

        <pointLight position={[3, 3, 4]} intensity={30} color="#42dfff" />

        <pointLight position={[-3, -2, 2]} intensity={18} color="#845cff" />

        <Stars
          radius={50}
          depth={30}
          count={700}
          factor={3}
          saturation={0}
          fade
          speed={0.5}
        />

        <Globe />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
}
