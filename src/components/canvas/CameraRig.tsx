import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { SECTION_WAYPOINTS } from '../../data/portfolioData';
import { QualityTier, scrollStore } from '../../lib/scrollStore';

interface CameraRigProps {
  qualityTier: QualityTier;
}

export function CameraRig({ qualityTier }: CameraRigProps) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 2.2, 8.8));
  const lookAtPos = useRef(new THREE.Vector3(0, 0.2, 0));
  const currentLookAt = useRef(new THREE.Vector3(0, 0.2, 0));

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const damping = Math.min(1, dt * 2.6);
    const waypoint = SECTION_WAYPOINTS[scrollStore.activeSection];

    const isLite = qualityTier === 'lite';
    const parallaxX = isLite ? 0 : scrollStore.pointerX * 0.55;
    const parallaxY = isLite ? 0 : scrollStore.pointerY * 0.34;
    const scrollLift = (scrollStore.scrollProgress - 0.5) * 0.65;
    const breathY = isLite ? 0 : Math.sin(state.clock.elapsedTime * 0.55) * 0.06;

    targetPos.current.set(
      waypoint.position[0] + parallaxX,
      waypoint.position[1] + parallaxY - scrollLift + breathY,
      waypoint.position[2]
    );

    lookAtPos.current.set(
      waypoint.target[0] + (isLite ? 0 : scrollStore.pointerX * 0.14),
      waypoint.target[1],
      waypoint.target[2]
    );

    camera.position.lerp(targetPos.current, damping);
    currentLookAt.current.lerp(lookAtPos.current, damping);
    camera.lookAt(currentLookAt.current);
  });

  return null;
}
