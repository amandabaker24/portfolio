import {
  Environment,
  Lightformer,
  RoundedBox,
  useTexture,
} from "@react-three/drei";
import * as T from "three";

export function Studio() {
  return (
    <>
      <ambientLight intensity={1.25} />
      <directionalLight position={[-4, 6, 5]} intensity={1.7} />
      <Environment resolution={128} frames={1}>
        <Lightformer
          intensity={3}
          position={[0, 4, 4]}
          scale={[8, 2, 1]}
          rotation-x={-0.7}
        />
        <Lightformer
          intensity={5}
          position={[-4, 0, 1]}
          scale={[2, 9, 1]}
          rotation-y={Math.PI / 2}
        />
        <Lightformer
          intensity={4}
          position={[5, 0, 0]}
          scale={[1, 10, 1]}
          rotation-y={-Math.PI / 2}
        />
        <Lightformer
          intensity={2}
          position={[0, -4, -2]}
          scale={[8, 2, 1]}
          rotation-x={Math.PI / 2}
        />
      </Environment>
    </>
  );
}

function Chrome() {
  return (
    <meshStandardMaterial color="#f4f5fa" metalness={0.78} roughness={0.2} />
  );
}

export function Holder() {
  const maps = useTexture(["/badge-front.webp", "/badge-back.webp"]);
  return (
    <>
      <RoundedBox args={[2.81, 3.89, 0.07]} radius={0.032}>
        <meshStandardMaterial color="#eceae3" />
      </RoundedBox>
      {maps.map((texture, i) => (
        <group key={texture.uuid} rotation-y={i * Math.PI}>
          <mesh position-z={0.038}>
            <planeGeometry args={[2.78, 3.86]} />
            <meshBasicMaterial
              map={texture}
              map-colorSpace={T.SRGBColorSpace}
              toneMapped={false}
            />
          </mesh>
          <RoundedBox
            args={[2.97, 4.18, 0.055]}
            radius={0.026}
            position-z={0.075}
          >
            <meshPhysicalMaterial
              color="#dceafa"
              roughness={0.16}
              clearcoat={1}
              clearcoatRoughness={0.15}
              transparent
              opacity={0.065}
              depthWrite={false}
            />
          </RoundedBox>
          <RoundedBox
            args={[0.38, 0.35, 0.07]}
            radius={0.03}
            position={[0, 2.08, 0.118]}
          >
            <Chrome />
          </RoundedBox>
          <mesh position={[0, 2.1, 0.16]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.066, 0.066, 0.055, 24]} />
            <meshStandardMaterial
              color="#a9b4c4"
              roughness={0.25}
              metalness={0.32}
            />
          </mesh>
        </group>
      ))}
      <RoundedBox args={[2.98, 4.19, 0.072]} radius={0.035}>
        <meshPhysicalMaterial
          color="#92a5b4"
          transparent
          opacity={0.47}
          roughness={0.18}
          clearcoat={1}
          depthWrite={false}
        />
      </RoundedBox>
      <mesh position={[0, 2.39, 0]}>
        <torusGeometry args={[0.19, 0.045, 12, 36]} />
        <Chrome />
      </mesh>
      <RoundedBox
        position={[0, 2.64, 0]}
        args={[0.42, 0.22, 0.16]}
        radius={0.046}
      >
        <Chrome />
      </RoundedBox>
    </>
  );
}

export function shadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext("2d")!;
  ctx.filter = "blur(14px)";
  ctx.fillStyle = "#1a283c";
  ctx.fillRect(41, 42, 174, 236);
  return new T.CanvasTexture(canvas);
}

function fabric() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#304865";
  ctx.fillRect(0, 0, 128, 256);
  for (let x = 0; x < 128; x += 4) {
    for (let y = 0; y < 256; y += 8) {
      ctx.fillStyle = x % 8 ? "#ffffff2b" : "#0000002b";
      ctx.fillRect(x, ((y + x) % 8) + y, 3, 5);
    }
  }
  for (const x of [8, 118]) {
    ctx.fillStyle = "#0f1c34";
    ctx.fillRect(x - 4, 0, 7, 256);
    ctx.fillStyle = "#93acbf";
    for (let y = 0; y < 256; y += 16) ctx.fillRect(x - 1, y, 2, 11);
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.wrapT = T.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

// Two vertices per cross section let the strap twist progressively as the
// swivel turns. The spline follows the actual joints, including slack folds.
export function createRibbon() {
  const points = Array.from({ length: 6 }, () => new T.Vector3());
  const path = new T.CatmullRomCurve3(points);
  const geometry = new T.PlaneGeometry(1, 1, 1, 40);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  const center = new T.Vector3(),
    tangent = new T.Vector3(),
    side = new T.Vector3();
  const texture = fabric();
  let twist = 0;
  return {
    points,
    geometry,
    texture,
    update(yaw: number) {
      twist += Math.atan2(Math.sin(yaw - twist), Math.cos(yaw - twist));
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        path.getPoint(t, center);
        path.getTangent(t, tangent);
        side
          .set(-tangent.y, tangent.x, 0)
          .normalize()
          .applyAxisAngle(tangent, -twist * t * t);
        for (let j = 0; j < 2; j++) {
          const w = (j - 0.5) * 0.36;
          position.setXYZ(
            i * 2 + j,
            center.x + side.x * w,
            center.y + side.y * w,
            center.z + side.z * w,
          );
          uv.setXY(i * 2 + j, j, t * 5);
        }
      }
      position.needsUpdate = true;
      uv.needsUpdate = true;
      geometry.computeVertexNormals();
    },
  };
}

export function Ribbon({ band }: { band: ReturnType<typeof createRibbon> }) {
  return (
    <mesh geometry={band.geometry} frustumCulled={false}>
      <meshStandardMaterial
        map={band.texture}
        roughness={0.93}
        side={T.DoubleSide}
      />
    </mesh>
  );
}
