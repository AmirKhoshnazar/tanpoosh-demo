'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { getProduct, type GarmentKind, type Product } from '@/lib/catalog';
import { asset } from '@/lib/asset';

type Pattern = Product['pattern'];

export interface GarmentSceneProps {
  kind: GarmentKind;
  slug?: string;
  color: string;
  pattern?: Pattern;
  interactive?: boolean;
  autoRotate?: boolean;
  className?: string;
}

/* --------------------------------- helpers -------------------------------- */

/** ایندکس رنگ انتخاب‌شده در کاتالوگ؛ مبنای نام فایل برش واقعی محصول است. */
function colorIndexFor(slug: string, color: string): number {
  const product = slug ? getProduct(slug) : undefined;
  if (!product) return 0;
  const target = color.trim().toLowerCase();
  const exact = product.colors.findIndex((c) => c.hex.toLowerCase() === target);
  if (exact >= 0) return exact;
  try {
    const target0 = new THREE.Color(color);
    let best = 0;
    let bestDist = Infinity;
    product.colors.forEach((col, i) => {
      const c = new THREE.Color(col.hex);
      const d = (c.r - target0.r) ** 2 + (c.g - target0.g) ** 2 + (c.b - target0.b) ** 2;
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    return best;
  } catch {
    return 0;
  }
}

function loadedAspect(tex: THREE.Texture): number {
  const img = tex.image as { naturalWidth?: number; naturalHeight?: number; width?: number; height?: number } | undefined;
  const w = img?.naturalWidth ?? img?.width ?? 1;
  const h = img?.naturalHeight ?? img?.height ?? 1;
  return w / Math.max(1, h);
}

interface PhotoState {
  tex: THREE.Texture;
  aspect: number;
  key: string;
}

/**
 * بارگذاری «عکس واقعی محصول»: ابتدا برش شفاف رنگ انتخاب‌شده
 * (`/images/cutouts/<slug>-<index>.webp`)، سپس برش رنگ اول و در نهایت عکس کاتالوگ.
 * هیچ مدل یا مش مجسمه‌ی کارتونی ساخته نمی‌شود؛ همه‌چیز از همین عکس واقعی می‌آید.
 */
function useGarmentPhoto(slug: string, colorIndex: number): PhotoState | null {
  const [state, setState] = useState<PhotoState | null>(null);
  const key = `${slug}:${colorIndex}`;

  useEffect(() => {
    let alive = true;
    let acquired: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();
    const candidates: string[] = [];
    if (slug) {
      candidates.push(asset(`/images/cutouts/${slug}-${colorIndex}.webp`));
      if (colorIndex !== 0) candidates.push(asset(`/images/cutouts/${slug}-0.webp`));
      candidates.push(asset(`/images/products/${slug}-1.jpg`));
    }

    (async () => {
      for (const url of candidates) {
        try {
          const tex = await loader.loadAsync(url);
          if (!alive) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 8;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = true;
          tex.needsUpdate = true;
          acquired = tex;
          setState({ tex, aspect: loadedAspect(tex), key });
          return;
        } catch {
          /* گزینه‌ی بعدی */
        }
      }
      if (alive) setState(null);
    })();

    return () => {
      alive = false;
      acquired?.dispose();
    };
  }, [slug, colorIndex, key]);

  return state && state.key === key ? state : null;
}

/** ابعاد نمایشی لباس در فضای صحنه با حفظ نسبت واقعی عکس. */
function displaySize(aspect: number): { w: number; h: number } {
  const BASE_H = 3.45;
  const MAX_W = 4.35;
  if (BASE_H * aspect <= MAX_W) return { w: BASE_H * aspect, h: BASE_H };
  const w = MAX_W;
  return { w, h: w / aspect };
}

/* ------------------------------ relief geometry --------------------------- */

/**
 * از خود عکس (روشنایی و شفافیت پیکسل‌ها) یک صفحه‌ی کمی برجسته می‌سازد:
 * داخل لباس به سمت بیننده برآمده می‌شود و چین‌ها/سایه‌روشن‌های عکس با
 * بالا و پایین رفتن سطح، عمق واقعی می‌گیرند؛ لبه‌ها هم صاف به پس‌زمینه می‌رسند.
 */
function buildRelief(texture: THREE.Texture, w: number, h: number, aspect: number): THREE.BufferGeometry {
  const segX = 76;
  const segY = Math.max(28, Math.min(150, Math.round(segX / Math.max(0.35, aspect))));
  const geo = new THREE.PlaneGeometry(w, h, segX, segY);

  const img = texture.image as HTMLImageElement | ImageBitmap | undefined;
  const GW = 104;
  const GH = Math.max(24, Math.min(170, Math.round(GW / Math.max(0.3, aspect))));
  let lum = new Float32Array(GW * GH).fill(0.5);
  let soft = new Float32Array(GW * GH).fill(0);

  try {
    const cv = document.createElement('canvas');
    cv.width = GW;
    cv.height = GH;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    if (cx && img) {
      cx.drawImage(img as CanvasImageSource, 0, 0, GW, GH);
      const data = cx.getImageData(0, 0, GW, GH).data;
      const l = new Float32Array(GW * GH);
      const a = new Float32Array(GW * GH);
      for (let i = 0; i < GW * GH; i++) {
        const r = data[i * 4] / 255;
        const g = data[i * 4 + 1] / 255;
        const b = data[i * 4 + 2] / 255;
        l[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        a[i] = data[i * 4 + 3] / 255;
      }
      lum = l;
      soft = a;
      // نرم‌کردن ماسک شفافیت تا برآمدگی نزدیک لبه‌ها به‌نرمی به صفر برسد
      for (let pass = 0; pass < 3; pass++) {
        const tmp = new Float32Array(soft);
        for (let y = 0; y < GH; y++) {
          for (let x = 0; x < GW; x++) {
            let s = 0;
            let n = 0;
            for (let dy = -1; dy <= 1; dy++) {
              const yy = y + dy;
              if (yy < 0 || yy >= GH) continue;
              for (let dx = -1; dx <= 1; dx++) {
                const xx = x + dx;
                if (xx < 0 || xx >= GW) continue;
                s += tmp[yy * GW + xx];
                n++;
              }
            }
            soft[y * GW + x] = s / n;
          }
        }
      }
    }
  } catch {
    /* اگر خواندن پیکسل ممکن نبود، لباس صاف نمایش داده می‌شود */
  }

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i);
    const v = uv.getY(i);
    const gx = Math.min(GW - 1, Math.max(0, Math.round(u * (GW - 1))));
    const gy = Math.min(GH - 1, Math.max(0, Math.round((1 - v) * (GH - 1))));
    const k = gy * GW + gx;
    const mask = soft[k];
    const z = mask > 0.015 ? mask * (0.11 + (lum[k] - 0.5) * 0.26) : 0;
    pos.setZ(i, z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/* ------------------------------- shadow plane ----------------------------- */

let shadowTexture: THREE.CanvasTexture | null = null;
function getShadowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (shadowTexture) return shadowTexture;
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const cx = cv.getContext('2d');
  if (!cx) return null;
  const g = cx.createRadialGradient(size / 2, size / 2, size * 0.05, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(38, 27, 16, 0.5)');
  g.addColorStop(0.45, 'rgba(38, 27, 16, 0.26)');
  g.addColorStop(1, 'rgba(38, 27, 16, 0)');
  cx.fillStyle = g;
  cx.fillRect(0, 0, size, size);
  shadowTexture = new THREE.CanvasTexture(cv);
  shadowTexture.colorSpace = THREE.SRGBColorSpace;
  return shadowTexture;
}

/* --------------------------------- scene ---------------------------------- */

function SceneContent({
  photo,
  interactive,
  autoRotate,
}: {
  photo: PhotoState;
  interactive: boolean;
  autoRotate: boolean;
}) {
  const viewport = useThree((s) => s.viewport);
  const pivot = useRef<THREE.Group>(null);

  const { w, h } = useMemo(() => displaySize(photo.aspect), [photo.aspect]);

  const geo = useMemo(() => buildRelief(photo.tex, w, h, photo.aspect), [photo.tex, w, h, photo.aspect]);
  useEffect(() => () => geo.dispose(), [geo]);

  const shadowTex = useMemo(() => getShadowTexture(), []);
  const shadowW = w * 1.42 + 0.35;
  const shadowD = Math.min(1.7, w * 0.5 + 0.5);
  const shadowY = -(h / 2) - 0.3;

  // جا دادن لباس در قاب، مستقل از نسبت ابعاد کارت
  const fit = Math.min((viewport.width * 0.86) / w, (viewport.height * 0.82) / (h + 0.5));

  useFrame((state) => {
    if (!pivot.current || !autoRotate) return;
    const t = state.clock.getElapsedTime();
    pivot.current.rotation.y = Math.sin(t * 0.42) * 0.3 + Math.sin(t * 0.17 + 1.2) * 0.07;
    pivot.current.rotation.x = Math.sin(t * 0.36) * 0.035;
    pivot.current.position.y = Math.sin(t * 0.85) * 0.032;
  });

  return (
    <group scale={fit}>
      {/* سایه‌ی نرم روی زمین */}
      {shadowTex && (
        <mesh position={[0, shadowY, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-1}>
          <planeGeometry args={[shadowW, shadowD]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.95} />
        </mesh>
      )}

      <group ref={pivot}>
        {/* لایه‌ی پشت برای ضخامت لباس هنگام چرخش ملایم */}
        <mesh geometry={geo} position={[0, 0, -0.055]} scale={[0.994, 0.994, 1]}>
          <meshStandardMaterial color="#241c15" roughness={1} metalness={0} side={THREE.BackSide} />
        </mesh>
        {/* عکس واقعی لباس با برجستگی ناشی از چین‌ها و روشنایی خود عکس */}
        <mesh geometry={geo}>
          <meshStandardMaterial
            map={photo.tex}
            roughness={0.9}
            metalness={0}
            transparent
            alphaTest={0.03}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

export default function GarmentScene({
  slug = '',
  color,
  interactive = true,
  autoRotate = true,
  className,
}: GarmentSceneProps) {
  const colorIndex = colorIndexFor(slug, color);
  const photo = useGarmentPhoto(slug, colorIndex);

  return (
    <div
      className={className}
      dir="ltr"
      style={{ touchAction: interactive ? 'pan-y' : undefined }}
      aria-label="نمای سه‌بعدی عکس واقعی لباس"
    >
      <Canvas
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0.5, 6], fov: 36, near: 0.1, far: 40 }}
        onCreated={({ gl, camera }) => {
          gl.toneMapping = THREE.NoToneMapping;
          camera.lookAt(0, 0, 0);
        }}
      >
        <ambientLight intensity={2.45} color="#fff6ea" />
        <directionalLight position={[3.2, 4.6, 6]} intensity={1.7} color="#fff1dc" />
        <directionalLight position={[-4, 0.6, 4]} intensity={0.65} color="#dbe7ff" />

        {photo && <SceneContent photo={photo} interactive={interactive} autoRotate={autoRotate} />}

        {interactive && (
          <OrbitControls
            makeDefault
            target={[0, 0, 0]}
            enablePan={false}
            enableZoom={false}
            enableDamping
            dampingFactor={0.08}
            autoRotate={false}
            rotateSpeed={0.72}
            minAzimuthAngle={-0.95}
            maxAzimuthAngle={0.95}
            minPolarAngle={Math.PI / 2 - 0.3}
            maxPolarAngle={Math.PI / 2 + 0.2}
          />
        )}
      </Canvas>
    </div>
  );
}
