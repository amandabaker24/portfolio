"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, RoundedBox } from "@react-three/drei";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { bkrHomepage, journeyDuration, noriScreens } from "@/components/project-journey";

type ScreenFeature = "menoviq" | "dashboard" | "calendar" | "bkr";

const screenAspects: Record<ScreenFeature, number> = {
  menoviq: 3022 / 1606,
  dashboard: 2936 / 1588,
  calendar: 2940 / 1596,
  bkr: bkrHomepage.width / bkrHomepage.height,
};

const screenImages: Record<ScreenFeature, string> = {
  menoviq: "/menoviq/website-builder.png",
  dashboard: "/quantummed/dashboard-hq.png",
  calendar: "/quantummed/health-calendar-hq.png",
  bkr: bkrHomepage.src,
};

const featurePanels: {
  id: ScreenFeature;
  position: [number, number, number];
  mobilePosition: [number, number, number];
  mobileScale?: number;
}[] = [
  { id: "menoviq", position: [-2.8, 1.8, 0.5], mobilePosition: [-0.55, 1.85, 0.85] },
  { id: "dashboard", position: [2.75, 0.55, 0.95], mobilePosition: [0.55, 0.1, 0.85] },
  { id: "calendar", position: [-2.55, -1.9, 1.5], mobilePosition: [-0.6, -1.8, 0.85] },
  { id: "bkr", position: [2.65, -1.85, 1.1], mobilePosition: [0.72, -1.65, 0.85], mobileScale: 0.41 },
];

function makeScreenTexture(feature: ScreenFeature | undefined, compact: boolean, invalidate: () => void) {
  const canvas = document.createElement("canvas");
  const resolutionScale = feature ? (compact ? 1 : 2) : (compact ? 2 : 3);
  const logicalWidth = feature ? 1200 : 600;
  const logicalHeight = feature ? logicalWidth / screenAspects[feature] : logicalWidth / noriScreens.aspect;
  canvas.width = logicalWidth * resolutionScale;
  canvas.height = logicalHeight * resolutionScale;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.scale(resolutionScale, resolutionScale);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = compact ? 4 : 8;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;

  const background = feature === "bkr" ? "#461423" : feature ? "#f4f7ff" : "#183f34";
  context.fillStyle = background;
  context.fillRect(0, 0, logicalWidth, logicalHeight);
  const image = new Image();
  image.onload = () => {
    const fit = feature ? Math.min : Math.max;
    const scale = fit(logicalWidth / image.width, logicalHeight / image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    context.save();
    if (feature) {
      context.beginPath();
      context.roundRect(0, 0, logicalWidth, logicalHeight, 14);
      context.clip();
    }
    context.drawImage(image, (logicalWidth - width) / 2, (logicalHeight - height) / 2, width, height);
    context.restore();
    texture.needsUpdate = true;
    invalidate();
  };
  texture.addEventListener("dispose", () => { image.onload = null; });
  image.src = feature ? screenImages[feature] : noriScreens.profile;

  return texture;
}

function CameraDetails() {
  return (
    <group position={[-0.67, 1.63, -0.18]}>
      <RoundedBox args={[0.78, 0.84, 0.14]} radius={0.14} smoothness={5}>
        <meshPhysicalMaterial color="#343735" metalness={0.7} roughness={0.24} />
      </RoundedBox>
      {[-0.2, 0.2].map((x) =>
        [-0.2, 0.2].map((y) => (
          <mesh key={`${x}-${y}`} position={[x, y, -0.095]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.105, 0.105, 0.045, 32]} />
            <meshPhysicalMaterial color="#101311" metalness={0.8} roughness={0.12} clearcoat={1} />
          </mesh>
        )),
      )}
    </group>
  );
}

function PhoneFrame({ materialRef }: { materialRef: React.RefObject<THREE.MeshPhysicalMaterial | null> }) {
  return (
    <group>
      <RoundedBox args={[2.3, 4.8, 0.3]} radius={0.27} smoothness={8} castShadow receiveShadow>
        <meshPhysicalMaterial
          ref={materialRef}
          color="#aaa69e"
          metalness={0.94}
          roughness={0.2}
          clearcoat={1}
          clearcoatRoughness={0.14}
        />
      </RoundedBox>
      <RoundedBox position={[0, 0, 0.153]} args={[2.2, 4.69, 0.035]} radius={0.245} smoothness={8}>
        <meshStandardMaterial color="#111312" metalness={0.25} roughness={0.2} />
      </RoundedBox>
      <RoundedBox position={[-1.16, 0.82, 0]} args={[0.075, 0.55, 0.11]} radius={0.035} smoothness={4}>
        <meshStandardMaterial color="#8d8a84" metalness={0.88} roughness={0.22} />
      </RoundedBox>
      <RoundedBox position={[-1.16, 0.08, 0]} args={[0.075, 0.32, 0.11]} radius={0.035} smoothness={4}>
        <meshStandardMaterial color="#8d8a84" metalness={0.88} roughness={0.22} />
      </RoundedBox>
      <RoundedBox position={[1.16, 0.55, 0]} args={[0.075, 0.75, 0.11]} radius={0.035} smoothness={4}>
        <meshStandardMaterial color="#8d8a84" metalness={0.88} roughness={0.22} />
      </RoundedBox>
      <group position={[0, 0, -0.16]}>
        <RoundedBox args={[0.82, 0.88, 0.1]} radius={0.16} smoothness={6}>
          <meshStandardMaterial color="#242724" metalness={0.6} roughness={0.3} />
        </RoundedBox>
        <CameraDetails />
      </group>
    </group>
  );
}

function MainDisplay({ displayRef, compact }: { displayRef: React.RefObject<THREE.Group | null>; compact: boolean }) {
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (!materialRef.current) return;
    const texture = makeScreenTexture(undefined, compact, invalidate);
    if (!texture) return;
    materialRef.current.map = texture;
    materialRef.current.needsUpdate = true;
    return () => texture.dispose();
  }, [compact, invalidate]);

  return (
    <group ref={displayRef} position={[0, 0, 0.178]}>
      <RoundedBox args={[2.08, 4.55, 0.025]} radius={0.21} smoothness={8}>
        <meshPhysicalMaterial color="#101211" metalness={0.12} roughness={0.08} clearcoat={1} clearcoatRoughness={0.06} />
      </RoundedBox>
      <mesh position={[0, 0, 0.015]}>
        <planeGeometry args={[2.02, 2.02 / noriScreens.aspect]} />
        <meshBasicMaterial ref={materialRef} toneMapped={false} />
      </mesh>

    </group>
  );
}

function FeaturePanel({
  panelRef,
  feature,
  compact,
}: {
  compact: boolean;
  panelRef: (node: THREE.Group | null) => void;
  feature: (typeof featurePanels)[number];
}) {
  const screenRef = useRef<THREE.MeshBasicMaterial>(null);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (!screenRef.current) return;
    const texture = makeScreenTexture(feature.id, compact, invalidate);
    if (!texture) return;
    screenRef.current.map = texture;
    screenRef.current.needsUpdate = true;
    return () => texture.dispose();
  }, [feature.id, compact, invalidate]);

  return (
    <group ref={panelRef} position={[0, 0, 0.22]} scale={0}>
      <RoundedBox args={[3, 2.91 / screenAspects[feature.id] + 0.09, 0.055]} radius={0.18} smoothness={6}>
        <meshPhysicalMaterial color="#b4b1a9" metalness={0.7} roughness={0.24} />
      </RoundedBox>
      <mesh position={[0, 0, 0.032]}>
        <planeGeometry args={[2.91, 2.91 / screenAspects[feature.id]]} />
        <meshBasicMaterial
          ref={screenRef}
          transparent
          opacity={1}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function configureShadows(renderer: THREE.WebGLRenderer, enabled: boolean) {
  renderer.shadowMap.enabled = enabled;
  renderer.shadowMap.needsUpdate = true;
}

function PhoneScene() {
  const { camera, size, gl, scene, setDpr, invalidate } = useThree();
  const compact = size.width <= 640;
  const perspectiveCamera = camera as THREE.PerspectiveCamera;
  const phoneRef = useRef<THREE.Group>(null);
  const displayRef = useRef<THREE.Group>(null);
  const frameMaterialRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const panelRefs = useRef<Partial<Record<ScreenFeature, THREE.Group | null>>>({});
  const isScrubbing = useRef(false);
  const renderJourneyRef = useRef<(() => void) | null>(null);
  const phoneBaseY = size.width < 980 ? -1.4 : 0;

  useEffect(() => {
    // Keep the phone sharp without rendering a desktop-sized shadow pass and
    // high-DPI framebuffer on a small touch screen.
    setDpr(Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 1.75));
    configureShadows(gl, !compact);
    let cancelled = false;
    const warmShaders = () => {
      if (!cancelled) void gl.compileAsync(scene, camera).catch(() => undefined);
    };
    const idle = typeof window.requestIdleCallback === "function"
      ? window.requestIdleCallback(warmShaders, { timeout: 1200 }) : undefined;
    const timer = idle === undefined ? window.setTimeout(warmShaders, 250) : undefined;
    return () => {
      cancelled = true;
      if (idle !== undefined) window.cancelIdleCallback(idle);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [camera, compact, gl, scene, setDpr]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const journey = document.querySelector<HTMLElement>(".hero-journey");
    if (!journey || !phoneRef.current || !displayRef.current || !frameMaterialRef.current) return;
    const phone = phoneRef.current;
    const display = displayRef.current;
    const frameMaterial = frameMaterialRef.current;
    const { dashboard, menoviq, bkr } = panelRefs.current;
    if (!dashboard || !menoviq || !bkr) return;
    const mobile = compact;
    ScrollTrigger.config({ ignoreMobileResize: true });
    // Frame a portrait phone against the viewport, rather than using desktop distance.
    const assemblyDistance = mobile ? 7.4 : 10.1;
    const cameraStart = new THREE.Vector3(0, 0, assemblyDistance);
    const screenCenter = new THREE.Vector3();
    const screenRotation = new THREE.Quaternion();
    const screenScale = new THREE.Vector3();
    const cameraTarget = new THREE.Vector3();
    const screenNormal = new THREE.Vector3();
    const neutralRotation = new THREE.Quaternion();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Follow the selected panel, including its parent phone's transform.
    // The final distance crops the screen to fill the viewport on any aspect ratio.
    const updateProjectCamera = (panel: THREE.Group, aspect: number, progress: number) => {
      const screenWidth = panel === display ? 2.02 : 2.91;
      const screenHeight = screenWidth / aspect;
      panel.updateWorldMatrix(true, false);
      panel.getWorldQuaternion(screenRotation);
      panel.getWorldScale(screenScale);
      screenCenter.set(0, 0, panel === display ? 0.015 : 0.032);
      panel.localToWorld(screenCenter);
      const halfFov = THREE.MathUtils.degToRad(perspectiveCamera.fov / 2);
      const distance = Math.min(
        (screenWidth * screenScale.x) / (2 * Math.tan(halfFov) * perspectiveCamera.aspect),
        (screenHeight * screenScale.y) / (2 * Math.tan(halfFov)),
      );
      screenNormal.set(0, 0, 1).applyQuaternion(screenRotation);
      cameraTarget.copy(screenCenter).addScaledVector(screenNormal, distance);
      const cameraProgress = reducedMotion ? 0 : progress;
      perspectiveCamera.position.lerpVectors(cameraStart, cameraTarget, cameraProgress);
      perspectiveCamera.quaternion.slerpQuaternions(neutralRotation, screenRotation, cameraProgress);
    };

    const clamp = (value: number) => THREE.MathUtils.clamp(value, 0, 1);
    const ease = gsap.parseEase(mobile ? "sine.inOut" : "power2.inOut");
    const portalElements = ["quantummed", "menoviq", "nori", "bkr-cosmetics"].map((project) =>
      journey.querySelector<HTMLElement>(`.dashboard-portal-${project}`),
    );
    const initialStyles = portalElements.filter((element): element is HTMLElement => Boolean(element))
      .map((element) => ({ element, cssText: element.style.cssText }));
    const portalOpacities = portalElements.map(() => -1);
    const renderPortal = (index: number, time: number, entry: number, morphEntry: number, exit = Infinity) => {
      const overlay = portalElements[index];
      if (!overlay) return;
      const opacity = ease(clamp((time - entry) / (mobile ? 0.16 : 0.1))) * (1 - ease(clamp((time - exit - 0.29) / (mobile ? 0.16 : 0.1))));
      // Hidden projects do not need layout variables rewritten on every frame.
      if (opacity === 0 && portalOpacities[index] === 0) return;
      portalOpacities[index] = opacity;
      const arrival = ease(clamp((time - morphEntry) / (mobile ? 0.36 : 0.28)));
      const departure = ease(clamp((time - exit) / 0.28));
      const morph = reducedMotion ? 1 : arrival * (1 - departure);
      const reveal = ease(clamp((time - morphEntry - 0.14) / (mobile ? 0.22 : 0.18))) * (1 - ease(clamp((time - exit) / 0.12)));
      overlay.style.opacity = String(opacity);
      overlay.style.visibility = opacity > 0 ? "visible" : "hidden";
      overlay.style.pointerEvents = opacity === 1 && reveal > 0.95 ? "auto" : "none";
      overlay.style.setProperty("--portal-morph", String(morph));
      overlay.style.setProperty("--project-reveal", String(reveal));
    };

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: mobile ? "sine.inOut" : "power1.out" },
        // Demand rendering sleeps while visitors read; scrolling requests frames.
        onUpdate: () => invalidate(),
        scrollTrigger: {
          trigger: journey,
          start: "top top",
          end: "bottom bottom",
          scrub: mobile ? 0.6 : 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            // Keep the endpoint still; reversing the scroll retraces the same shot.
            isScrubbing.current = self.progress > 0;
          },
        },
      });

      let previousTime = -1;
      renderJourneyRef.current = () => {
        const time = timeline.time();
        if (time === previousTime) return;
        previousTime = time;
        renderPortal(0, time, 1.84, 1.94, 2.75);
        renderPortal(1, time, 4.42, 4.52, 5.35);
        renderPortal(2, time, 7.02, 7.12, 7.95);
        renderPortal(3, time, 9.62, 9.72);
        const quantumProgress = ease(clamp((time - 1.32) / 0.6)) * (1 - ease(clamp((time - 3.06) / 0.6)));
        const menoviqProgress = ease(clamp((time - 3.9) / 0.6)) * (1 - ease(clamp((time - 5.66) / 0.6)));
        const noriProgress = ease(clamp((time - 6.5) / 0.6)) * (1 - ease(clamp((time - 8.26) / 0.6)));
        const bkrProgress = ease(clamp((time - 9.02) / 0.6));
        if (time < 1.18) {
          perspectiveCamera.quaternion.identity();
        } else if (bkrProgress > 0) {
          updateProjectCamera(bkr, screenAspects.bkr, bkrProgress);
        } else if (noriProgress > 0) {
          updateProjectCamera(display, noriScreens.aspect, noriProgress);
        } else if (menoviqProgress > 0) {
          updateProjectCamera(menoviq, screenAspects.menoviq, menoviqProgress);
        } else {
          updateProjectCamera(dashboard, screenAspects.dashboard, quantumProgress);
        }
      };

      const mobilePhoneScale = 0.52;
      const mobileScreenCompensation = 0.65 / mobilePhoneScale;

      if (mobile) {
        // Let the project screens stand out around a smaller center phone.
        timeline
          .to(".hero-copy", { opacity: 0, y: -24, duration: 0.12 }, 0.03)
          .to(phone.position, { x: 0, y: -0.12, duration: 0.2 }, 0.03)
          .to(phone.rotation, { x: 0, y: 0, z: 0, duration: 0.2 }, 0.03)
          .to(phone.scale, { x: 0.9, y: 0.9, z: 0.9, duration: 0.22 }, 0.03)
          .to(perspectiveCamera.position, { z: 8, duration: 0.22 }, 0.03)
          .to(phone.rotation, { y: reducedMotion ? 0 : Math.PI * 2, duration: 0.34, ease: "sine.inOut" }, 0.24)
          .to(display.position, { z: 0.55, duration: 0.25 }, 0.57)
          .to(phone.position, { x: 0, y: -0.05, duration: 0.4 }, 0.65)
          .to(phone.rotation, { x: 0.03, y: (reducedMotion ? 0 : Math.PI * 2) + 0.08, z: -0.025, duration: 0.4 }, 0.65)
          .to(phone.scale, { x: mobilePhoneScale, y: mobilePhoneScale, z: mobilePhoneScale, duration: 0.4 }, 0.65)
          .to(perspectiveCamera.position, { z: assemblyDistance, duration: 0.4 }, 0.65)
          .to(".hero-scroll-cue", { autoAlpha: 0, duration: 0.1 }, 0.03)
          .fromTo(".mobile-project-screens", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.18 }, 0.76);
      } else {
        timeline
          .to(perspectiveCamera.position, { z: 7.7, duration: 0.2 }, 0.06)
          .to(perspectiveCamera.position, { z: 8.5, duration: 0.2 }, 0.22)
          .to(phone.position, { x: 0, duration: 0.2 }, 0.2)
          .to(phone.rotation, { y: -0.04, x: -0.02, z: 0, duration: 0.2 }, 0.12)
          .to(".hero-copy", { opacity: 0, x: -70, duration: 0.18 }, 0.17)
          .to(phone.rotation, { y: Math.PI * 2, x: 0.04, z: 0, duration: 0.34, ease: "none" }, 0.24)
          .to(display.position, { z: 1.05, duration: 0.18 }, 0.55)
          .to(phone.scale, { x: 0.86, y: 0.86, z: 0.86, duration: 0.25 }, 0.58)
          .to(perspectiveCamera.position, { z: 9.5, duration: 0.35 }, 0.55)
          .to(phone.rotation, { y: Math.PI * 2 + 0.12, x: 0.08, z: -0.04, duration: 0.08 }, 0.58)
          .to(frameMaterial, { roughness: 0.27, duration: 0.2 }, 0.75)
          .to(phone.position, { x: -0.25, y: 0, duration: 0.4 }, 0.6)
          .to(perspectiveCamera.position, { z: 10.1, duration: 0.4 }, 0.78)
          .to(phone.rotation, { y: Math.PI * 2 + 0.38, x: 0.16, z: -0.06, duration: 0.4 }, 0.78)
          .to(phone.scale, { x: 0.68, y: 0.68, z: 0.68, duration: 0.4 }, 0.78)
          .to(".hero-scroll-cue", { autoAlpha: 0, duration: 0.12 }, 0.65);
      }

      featurePanels.forEach((feature, index) => {
        const panel = panelRefs.current[feature.id];
        if (!panel) return;

        // Panels are children of the phone; preserve their visible size and spacing.
        const position = mobile ? feature.mobilePosition.map((value) => value * mobileScreenCompensation) : feature.position;
        const panelScale = mobile ? (feature.mobileScale ?? 0.5) * mobileScreenCompensation : 1;
        // Reveal the complete screen while it moves out, after the spin ends.
        // Growing the frame before the screen faded in caused a white flash.
        timeline
          .to(panel.scale, { x: panelScale, y: panelScale, z: panelScale, duration: 0.4 }, 0.62)
          .to(panel.position, { x: position[0], y: position[1], z: position[2], duration: 0.4 }, 0.62)
          .to(panel.rotation, { y: (index % 2 ? -1 : 1) * 0.18, x: index % 2 ? 0.12 : -0.1, duration: 0.3 }, 0.62);
      });

      // Keep the last project visible at the end of the scroll.
      timeline.to({}, { duration: journeyDuration - 1.18 }, 1.18);
    }, journey);

    return () => {
      renderJourneyRef.current = null;
      context.revert();
      initialStyles.forEach(({ element, cssText }) => { element.style.cssText = cssText; });
      perspectiveCamera.quaternion.identity();
    };
  }, [compact, invalidate, perspectiveCamera, size.width, size.height]);

  useFrame((state, delta) => {
    renderJourneyRef.current?.();
    if (!phoneRef.current || isScrubbing.current) return;
    phoneRef.current.rotation.y += delta * 0.035;
    phoneRef.current.position.y = phoneBaseY + Math.sin(state.clock.elapsedTime * 0.55) * 0.035;
    phoneRef.current.rotation.x = THREE.MathUtils.lerp(phoneRef.current.rotation.x, -0.05 + state.pointer.y * 0.025, 0.025);
    invalidate();
  });

  return (
    <>
      <color attach="background" args={["#0d0e0d"]} />
      <Environment preset="studio" resolution={256} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[-4, 5, 6]} intensity={3.5} color="#fff5e8" castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[5, 1, 4]} intensity={2.2} color="#c7d7e8" />
      <spotLight position={[0, 6, 2]} intensity={35} angle={0.55} penumbra={0.8} color="#ead8c2" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.55, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <shadowMaterial transparent opacity={0.36} />
      </mesh>

      <group
        ref={phoneRef}
        position={size.width < 980 ? [0.05, -1.4, 0] : [1.7, 0, 0]}
        scale={size.width < 640 ? 0.56 : size.width < 980 ? 0.64 : 1}
        rotation={[-0.06, -0.3, 0.035]}
      >
        <PhoneFrame materialRef={frameMaterialRef} />
        <MainDisplay displayRef={displayRef} compact={compact} />
        {featurePanels.map((feature) => (
          <FeaturePanel
            key={feature.id}
            feature={feature}
            compact={compact}
            panelRef={(node) => {
              panelRefs.current[feature.id] = node;
            }}
          />
        ))}
      </group>
    </>
  );
}

export function CinematicHero() {
  return (
    <div className="cinematic-hero-canvas" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 10.8], fov: 34 }}
        dpr={[1, 1.75]}
        frameloop="demand"
        resize={{ scroll: false, debounce: { resize: 150, scroll: 0 } }}
        shadows
        gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
      >
        <PhoneScene />
      </Canvas>
    </div>
  );
}
