"use client";

import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useBeforePhysicsStep,
  useRapier,
  useRopeJoint,
  useSphericalJoint,
  type RapierRigidBody,
} from "@react-three/rapier";
import * as T from "three";
import {
  createRibbon,
  Holder,
  Ribbon,
  shadowTexture,
  Studio,
} from "./badge-model";

const anchor = new T.Vector3(0, 5.55, 0);
const length = 3.97,
  hook = 2.76,
  dt = 1 / 90;
const origin: [number, number, number] = [0, 0, 0];
const clamp = T.MathUtils.clamp;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
type Controls = {
  button: RefObject<HTMLButtonElement | null>;
  flip: RefObject<boolean>;
};

function Link({ ref, n }: { ref: RefObject<RapierRigidBody>; n: number }) {
  return (
    <RigidBody
      ref={ref}
      colliders={false}
      position={[-0.21 * n, anchor.y + 0.7 * n, 0.04 * n]}
      linearDamping={1.35}
      angularDamping={2}
      ccd
    >
      <BallCollider args={[0.06]} mass={0.12} collisionGroups={0x00010001} />
    </RigidBody>
  );
}

function Band({ button, flip }: Controls) {
  const fixed = useRef<RapierRigidBody>(null!);
  const a = useRef<RapierRigidBody>(null!),
    b = useRef<RapierRigidBody>(null!);
  const c = useRef<RapierRigidBody>(null!),
    d = useRef<RapierRigidBody>(null!);
  const end = useRef<RapierRigidBody>(null!),
    card = useRef<RapierRigidBody>(null!);
  const shadow = useRef<T.Mesh>(null!);
  const { rapier } = useRapier();
  const band = useMemo(() => createRibbon(), []);
  const shade = useMemo(() => shadowTexture(), []);
  const physics = useRef({
    dragging: false,
    start: new T.Vector3(),
    target: new T.Vector3(),
    velocity: new T.Vector3(),
    scale: 1,
    width: 4,
    tilt: 0,
    time: 0,
    nextBreeze: 6,
    rot: new T.Euler(0, 0, 0, "YXZ"),
    q: new T.Quaternion(),
    pos: new T.Vector3(),
    offset: new T.Vector3(),
    delta: new T.Vector3(),
  });
  const rope: [typeof origin, typeof origin, number] = [
    origin,
    origin,
    length / 5,
  ];
  useRopeJoint(fixed, a, rope);
  useRopeJoint(a, b, rope);
  useRopeJoint(b, c, rope);
  useRopeJoint(c, d, rope);
  useRopeJoint(d, end, rope);
  useSphericalJoint(end, card, [origin, [0, hook, 0]]);

  useEffect(() => {
    const state = physics.current;
    const hit = button.current!;
    let pointer = -1,
      x = 0,
      y = 0,
      lastMove = 0;
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0 || pointer !== -1 || !card.current)
        return;
      pointer = e.pointerId;
      hit.setPointerCapture(pointer);
      x = e.clientX;
      y = e.clientY;
      state.start.copy(card.current.translation());
      state.velocity.setScalar(0);
    }
    function move(e: PointerEvent) {
      if (e.pointerId !== pointer) return;
      const dx = e.clientX - x,
        dy = e.clientY - y;
      if (!state.dragging) {
        if (Math.hypot(dx, dy) < 6) return;
        state.dragging = true;
        card.current.setBodyType(
          rapier.RigidBodyType.KinematicPositionBased,
          true,
        );
      }
      state.target.set(
        clamp(state.start.x + dx / state.scale, -state.width, state.width),
        clamp(state.start.y - dy / state.scale, -1.65, 1.65),
        0.58 + Math.min(0.45, Math.hypot(dx, dy) / 450),
      );
      state.tilt = clamp(dx / state.scale, -1, 1);
      lastMove = performance.now();
    }
    function up(e: PointerEvent) {
      if (pointer !== e.pointerId) return;
      pointer = -1;
      if (state.dragging) {
        state.dragging = false;
        const body = card.current;
        body.setBodyType(rapier.RigidBodyType.Dynamic, true);
        if (performance.now() - lastMove > 100) state.velocity.setScalar(0);
        body.setLinvel(state.velocity.clampLength(0, 9), true);
        body.setAngvel(
          { x: 0, y: state.velocity.x * 0.24, z: state.velocity.x * 0.38 },
          true,
        );
      } else if (e.type === "pointerup") hit.click();
    }
    hit.addEventListener("pointerdown", down);
    hit.addEventListener("pointermove", move);
    hit.addEventListener("lostpointercapture", up);
    hit.addEventListener("pointerup", up);
    hit.addEventListener("pointercancel", up);
    return () => {
      hit.removeEventListener("pointerdown", down);
      hit.removeEventListener("pointermove", move);
      hit.removeEventListener("lostpointercapture", up);
      hit.removeEventListener("pointerup", up);
      hit.removeEventListener("pointercancel", up);
    };
  }, [button, rapier]);

  useEffect(
    () => () => {
      shade.dispose();
      band.texture.dispose();
      band.geometry.dispose();
    },
    [shade, band],
  );

  useBeforePhysicsStep(() => {
    const body = card.current;
    if (!body || !end.current) return;
    const state = physics.current;
    const { rot, q, pos, delta, offset } = state;
    pos.copy(body.translation());
    q.copy(body.rotation());
    rot.setFromQuaternion(q, "YXZ");
    state.time += dt;
    const yaw = flip.current ? Math.PI : 0;
    if (state.dragging) {
      rot.x += (-0.12 - rot.x) * 0.14;
      rot.y += wrap(yaw + state.tilt * 0.48 - rot.y) * 0.14;
      rot.z += (-state.tilt * 0.23 - rot.z) * 0.14;
      q.setFromEuler(rot);
      offset.set(0, hook, 0).applyQuaternion(q);
      // Bound the attachment point, not the center of the badge.
      delta
        .copy(state.target)
        .add(offset)
        .sub(anchor)
        .clampLength(0, length - 0.01)
        .add(anchor)
        .sub(offset)
        .sub(pos)
        .multiplyScalar(0.22);
      state.velocity.lerp(offset.copy(delta).divideScalar(dt), 0.32);
      body.setNextKinematicTranslation(pos.add(delta));
      body.setNextKinematicRotation(q);
      return;
    }
    // Damped torsion around the swivel. Pitch and roll remain free to swing.
    const w = body.angvel();
    const up = offset.set(0, 1, 0).applyQuaternion(q);
    // Choose the same half turn on every flip so the strap unwinds.
    const angle = rot.y < -Math.PI / 2 ? rot.y + 2 * Math.PI : rot.y;
    const error = yaw - angle;
    body.setAngvel(
      {
        x: w.x - dt * (up.z * 8 + w.x * 1.6),
        y: w.y + dt * (error * 125 - w.y * 14),
        z: w.z - dt * (-up.x * 3 + w.z * 0.55),
      },
      true,
    );
    // The last few centimeters of fabric absorb the catch before the hard stop.
    const extension =
      delta.copy(end.current.translation()).sub(anchor).length() -
      (length - 0.22);
    if (extension > 0) {
      end.current.applyImpulse(
        delta.normalize().multiplyScalar(-extension * 55 * dt),
        true,
      );
    }
    if (state.time > state.nextBreeze) {
      body.applyImpulse(
        { x: (Math.random() - 0.5) * 0.17, y: 0, z: 0.018 },
        true,
      );
      state.nextBreeze = state.time + 5 + Math.random() * 7;
    }
  });

  useFrame(({ size, camera }) => {
    if (!card.current || !end.current || !button.current) return;
    const state = physics.current;
    const { q, rot, pos, offset } = state;
    pos.copy(card.current.translation());
    q.copy(card.current.rotation());
    rot.setFromQuaternion(q, "YXZ");
    band.points[0].copy(anchor);
    [a, b, c, d].forEach((ref, i) =>
      band.points[i + 1].copy(ref.current.translation()),
    );
    band.points[5].set(0, hook, 0).applyQuaternion(q).add(pos);
    band.update(rot.y);
    shadow.current.position.set(pos.x + 0.13, pos.y - 0.21, pos.z - 0.28);
    const up = offset.set(0, 1, 0).applyQuaternion(q);
    const roll = Math.atan2(-up.x, up.y);
    shadow.current.rotation.z = roll;
    shadow.current.scale.x = Math.max(0.1, Math.abs(Math.cos(rot.y)));
    // Only this projected button captures input. The rest of the canvas
    // is transparent to scrolling, text selection and links.
    const scale = (state.scale = ((size.height / 8) * 12) / (12 - pos.z));
    state.width = Math.max(0.5, size.width / (2 * scale) - 1.35);
    const point = offset.copy(pos).project(camera);
    const hit = button.current;
    hit.style.setProperty("width", 2.98 * scale + "px");
    hit.style.setProperty("height", 4.19 * scale + "px");
    hit.style.setProperty(
      "transform",
      "translate(" +
        ((1 + point.x) * size.width) / 2 +
        "px," +
        ((1 - point.y) * size.height) / 2 +
        "px) translate(-50%,-50%) rotate(" +
        -roll +
        "rad) scaleX(" +
        Math.max(0.15, Math.abs(Math.cos(rot.y))) +
        ")",
    );
    hit.style.setProperty("visibility", pos.y > 5 ? "hidden" : "visible");
  });
  return (
    <>
      <RigidBody ref={fixed} type="fixed" position={anchor} colliders={false} />
      <Link ref={a} n={1} />
      <Link ref={b} n={2} />
      <Link ref={c} n={3} />
      <Link ref={d} n={4} />
      <Link ref={end} n={5} />
      <RigidBody
        ref={card}
        position={[-1.05, 6.29, 0.2]}
        colliders={false}
        ccd
        linearDamping={1.15}
        angularDamping={1.7}
        additionalSolverIterations={8}
      >
        <CuboidCollider
          args={[1.49, 2.095, 0.08]}
          mass={1}
          collisionGroups={0x00020002}
        />
        <Holder />
      </RigidBody>
      <Ribbon band={band} />
      <mesh ref={shadow}>
        <planeGeometry args={[4.55, 5.9]} />
        <meshBasicMaterial
          map={shade}
          transparent
          opacity={0.17}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

export default function BadgeScene({ active }: { active: boolean }) {
  const button = useRef<HTMLButtonElement>(null);
  const flip = useRef(false);
  const [back, setBack] = useState(false);
  return (
    <div className="badge-world">
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1.35, 2]}
        gl={{ alpha: true, antialias: true }}
        camera={{ position: [0, 0, 12], fov: 36.8699 }}
        style={{ pointerEvents: "none" }}
      >
        <Suspense fallback={null}>
          <Studio />
          <Physics
            gravity={[0, -32, 0]}
            paused={!active}
            timeStep={dt}
            updatePriority={-1}
            interpolate={false}
            numSolverIterations={12}
            maxCcdSubsteps={2}
          >
            <Band button={button} flip={flip} />
          </Physics>
        </Suspense>
      </Canvas>
      <button
        ref={button}
        type="button"
        className="badge-target"
        style={{ visibility: "hidden" }}
        aria-label="Flip employee badge"
        aria-pressed={back}
        onClick={(event) => {
          if (event.detail !== 0) return;
          flip.current = !flip.current;
          setBack(flip.current);
        }}
      />
    </div>
  );
}
