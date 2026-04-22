"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type FloatingObject<T extends THREE.Object3D> = {
  baseRotationZ: number;
  baseY: number;
  mesh: T;
  offset: number;
  speed: number;
};

type OrbitRing = {
  baseRotationX: number;
  baseRotationY: number;
  baseRotationZ: number;
  direction: 1 | -1;
  mesh: THREE.Mesh;
  wobbleOffset: number;
};

type EqualizerBar = {
  baseHeight: number;
  mesh: THREE.Mesh;
  offset: number;
  speed: number;
};

type Ribbon = {
  baseRotationY: number;
  baseY: number;
  mesh: THREE.Mesh;
  offset: number;
  speed: number;
};

type Bubble = {
  baseRotationX: number;
  baseRotationY: number;
  baseX: number;
  baseY: number;
  baseZ: number;
  mesh: THREE.Group;
  offset: number;
  speed: number;
};

function HomepageModel() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;

    if (!canvas || !parent) {
      return;
    }

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      canvas
    });

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const world = new THREE.Group();
    world.position.set(0.18, -0.14, 0);
    world.scale.setScalar(0.82);
    scene.add(world);

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const introDelay = prefersReducedMotion ? 0 : 0.18;
    const introDuration = prefersReducedMotion ? 0.01 : 1.08;
    const auxiliaryIntroStart = prefersReducedMotion ? 0 : 0.34;
    const auxiliaryIntroDuration = prefersReducedMotion ? 0.01 : 0.58;

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(1.58, 1.12, 6.05);
    camera.lookAt(0.42, -0.1, 0);

    const clock = new THREE.Clock();
    const introElements: Array<{ baseScale: THREE.Vector3; delay: number; object: THREE.Object3D }> = [];
    const introOpacityMaterials: Array<{ baseOpacity: number; delay: number; material: THREE.Material & { opacity: number } }> = [];
    const floatingNotes: Array<FloatingObject<THREE.Group>> = [];
    const floatingCards: Array<FloatingObject<THREE.Mesh>> = [];
    const orbitRings: OrbitRing[] = [];
    const equalizerBars: EqualizerBar[] = [];
    const ribbons: Ribbon[] = [];
    const bubbles: Bubble[] = [];
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const registerGeometry = <T extends THREE.BufferGeometry>(geometry: T) => {
      geometries.push(geometry);
      return geometry;
    };

    const registerMaterial = <T extends THREE.Material>(material: T) => {
      materials.push(material);
      return material;
    };

    const registerIntroObject = <T extends THREE.Object3D>(object: T, delay: number) => {
      introElements.push({
        baseScale: object.scale.clone(),
        delay,
        object
      });

      if (!prefersReducedMotion) {
        object.visible = false;
      }

      return object;
    };

    const registerOpacityMaterial = <T extends THREE.Material & { opacity: number }>(material: T, delay: number) => {
      introOpacityMaterials.push({
        baseOpacity: material.opacity,
        delay,
        material
      });

      if (!prefersReducedMotion) {
        material.opacity = 0;
      }

      return material;
    };

    const cloneMaterial = <T extends THREE.Material>(material: T) => registerMaterial(material.clone() as T);
    const easeOutCubic = (value: number) => 1 - Math.pow(1 - value, 3);
    const cameraIntroPosition = new THREE.Vector3(2.16, 1.42, 7.16);
    const cameraTargetPosition = new THREE.Vector3(1.58, 1.12, 6.05);
    const introLookAtStart = new THREE.Vector3(0.66, 0.02, -0.24);
    const introLookAtEnd = new THREE.Vector3(0.42, -0.1, 0);
    const cameraLookAtTarget = new THREE.Vector3();

    const resize = () => {
      const width = parent.clientWidth;
      const height = parent.clientHeight;

      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    resize();

    const ambientBaseIntensity = 0.34;
    const ambientLight = new THREE.AmbientLight(0x7766aa, prefersReducedMotion ? ambientBaseIntensity : 0);
    scene.add(ambientLight);

    const keyLightBaseIntensity = 0.85;
    const keyLight = new THREE.DirectionalLight(0xffeedd, prefersReducedMotion ? keyLightBaseIntensity : 0);
    keyLight.position.set(-3, 4, 2);
    keyLight.castShadow = true;
    keyLight.shadow.bias = -0.0002;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLightBaseIntensity = 0.52;
    const rimLight = new THREE.DirectionalLight(0x44ddbb, prefersReducedMotion ? rimLightBaseIntensity : 0);
    rimLight.position.set(3, 3, -2);
    scene.add(rimLight);

    const accentLightBaseIntensity = 1.25;
    const accentLight = new THREE.PointLight(0x7c5bf5, prefersReducedMotion ? accentLightBaseIntensity : 0, 15);
    accentLight.position.set(-1, 2, 3);
    scene.add(accentLight);

    const tealGlowBaseIntensity = 0.8;
    const tealGlow = new THREE.PointLight(0x2dd4a8, prefersReducedMotion ? tealGlowBaseIntensity : 0, 12);
    tealGlow.position.set(2, -1, 2);
    scene.add(tealGlow);

    const fillLightBaseIntensity = 0.4;
    const fillLight = new THREE.PointLight(0xd9ceff, prefersReducedMotion ? fillLightBaseIntensity : 0, 18);
    fillLight.position.set(0, 1.5, 4);
    scene.add(fillLight);

    const vinylMat = registerMaterial(
      new THREE.MeshStandardMaterial({
        color: 0x05050c,
        metalness: 0.88,
        roughness: 0.15
      })
    );

    const grooveMat = registerMaterial(
      new THREE.MeshStandardMaterial({
        color: 0x23234e,
        metalness: 0.92,
        roughness: 0.25
      })
    );

    const vinylCenterMat = registerMaterial(
      new THREE.MeshStandardMaterial({
        color: 0x8666ff,
        emissive: 0x7c5bf5,
        emissiveIntensity: 0.22,
        metalness: 0.62,
        roughness: 0.28
      })
    );

    const tealMat = registerMaterial(
      new THREE.MeshStandardMaterial({
        color: 0x49d8c6,
        emissive: 0x2dd4a8,
        emissiveIntensity: 0.12,
        metalness: 0.5,
        roughness: 0.24
      })
    );

    const purpleMat = registerMaterial(
      new THREE.MeshStandardMaterial({
        color: 0x8f79ff,
        emissive: 0x7c5bf5,
        emissiveIntensity: 0.12,
        metalness: 0.42,
        roughness: 0.3
      })
    );

    const glassMat = registerMaterial(
      new THREE.MeshStandardMaterial({
        color: 0x9fc4ff,
        metalness: 0.2,
        opacity: 0.22,
        roughness: 0.1,
        transparent: true
      })
    );

    const cardMat = registerMaterial(
      new THREE.MeshStandardMaterial({
        color: 0x1a1a2e,
        emissive: 0x12162f,
        emissiveIntensity: 0.08,
        metalness: 0.1,
        opacity: 0.92,
        roughness: 0.42,
        transparent: true
      })
    );

    const glowMat = registerOpacityMaterial(
      registerMaterial(
        new THREE.MeshBasicMaterial({
        color: 0x7c5bf5,
        depthWrite: false,
        opacity: 0.12,
        transparent: true
        })
      ),
      0.14
    );

    const vinylGroup = new THREE.Group();
    const vinylBaseRotationX = -0.15;
    const vinylBaseRotationZ = 0.08;
    const vinylScrollTiltRange = 0.24;
    const recordGroup = new THREE.Group();
    vinylGroup.add(recordGroup);

    const disc = new THREE.Mesh(registerGeometry(new THREE.CylinderGeometry(1.6, 1.6, 0.06, 72)), vinylMat);
    recordGroup.add(disc);

    const lowerPlate = new THREE.Mesh(
      registerGeometry(new THREE.CylinderGeometry(2.15, 2.32, 0.18, 72)),
      registerMaterial(
        new THREE.MeshStandardMaterial({
          color: 0x2d2758,
          metalness: 0.18,
          opacity: 0.52,
          roughness: 0.42,
          transparent: true
        })
      )
    );
    lowerPlate.position.y = -0.2;
    vinylGroup.add(lowerPlate);

    for (let index = 0; index < 8; index += 1) {
      const radius = 0.5 + index * 0.14;
      const groove = new THREE.Mesh(registerGeometry(new THREE.TorusGeometry(radius, 0.005, 8, 64)), grooveMat);
      groove.rotation.x = Math.PI / 2;
      groove.position.y = 0.035;
      recordGroup.add(groove);
    }

    const center = new THREE.Mesh(registerGeometry(new THREE.CylinderGeometry(0.42, 0.42, 0.07, 32)), vinylCenterMat);
    recordGroup.add(center);

    const hole = new THREE.Mesh(
      registerGeometry(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 16)),
      registerMaterial(new THREE.MeshStandardMaterial({ color: 0x050510, roughness: 0.5 }))
    );
    recordGroup.add(hole);

    const labelMarker = new THREE.Mesh(
      registerGeometry(new THREE.BoxGeometry(0.2, 0.012, 0.05)),
      registerMaterial(
        new THREE.MeshStandardMaterial({
          color: 0xd5cfff,
          emissive: 0xa896ff,
          emissiveIntensity: 0.18,
          metalness: 0.18,
          roughness: 0.22
        })
      )
    );
    labelMarker.position.set(0.18, 0.045, 0);
    recordGroup.add(labelMarker);

    const spinStripe = new THREE.Mesh(
      registerGeometry(new THREE.BoxGeometry(0.9, 0.01, 0.045)),
      registerMaterial(
        new THREE.MeshStandardMaterial({
          color: 0x8f79ff,
          emissive: 0x7c5bf5,
          emissiveIntensity: 0.2,
          metalness: 0.18,
          roughness: 0.18
        })
      )
    );
    spinStripe.position.set(0.74, 0.046, 0);
    recordGroup.add(spinStripe);

    const spinDot = new THREE.Mesh(
      registerGeometry(new THREE.SphereGeometry(0.045, 12, 12)),
      registerMaterial(
        new THREE.MeshStandardMaterial({
          color: 0x57dfcf,
          emissive: 0x2dd4a8,
          emissiveIntensity: 0.22,
          metalness: 0.16,
          roughness: 0.2
        })
      )
    );
    spinDot.position.set(1.235, 0.046, 0);
    recordGroup.add(spinDot);

    const topGlow = new THREE.Mesh(registerGeometry(new THREE.CircleGeometry(0.92, 32)), glowMat);
    topGlow.rotation.x = -Math.PI / 2;
    topGlow.position.y = 0.038;
    recordGroup.add(topGlow);

    const baseGlowMaterial = registerOpacityMaterial(
      registerMaterial(
        new THREE.MeshBasicMaterial({
          color: 0x8f79ff,
          depthWrite: false,
          opacity: 0.09,
          transparent: true
        })
      ),
      0.2
    );
    const baseGlow = new THREE.Mesh(registerGeometry(new THREE.CircleGeometry(2.26, 42)), baseGlowMaterial);
    baseGlow.rotation.x = -Math.PI / 2;
    baseGlow.position.y = -0.19;
    vinylGroup.add(baseGlow);

    vinylGroup.rotation.x = vinylBaseRotationX;
    vinylGroup.rotation.z = vinylBaseRotationZ;
    vinylGroup.position.set(0.3, 0.1, 0);
    world.add(vinylGroup);

    [
      { color: 0x8f79ff, direction: 1 as const, radius: 2.2, rotation: [0.34, 0.48, 0.12] as const, thickness: 0.012 },
      { color: 0x5cded0, direction: -1 as const, radius: 2.62, rotation: [-0.2, -0.32, 0.4] as const, thickness: 0.008 },
      { color: 0xcbd8ff, direction: 1 as const, radius: 1.92, rotation: [0.62, 0.1, -0.22] as const, thickness: 0.01 }
    ].forEach((ringConfig, index) => {
      const material = registerMaterial(
        new THREE.MeshStandardMaterial({
          color: ringConfig.color,
          emissive: ringConfig.color,
          emissiveIntensity: 0.18,
          metalness: 0.62,
          opacity: 0.58,
          roughness: 0.22,
          transparent: true
        })
      );

      const ring = new THREE.Mesh(
        registerGeometry(new THREE.TorusGeometry(ringConfig.radius, ringConfig.thickness, 16, 100)),
        material
      );

      ring.rotation.set(ringConfig.rotation[0], ringConfig.rotation[1], ringConfig.rotation[2]);
      ring.position.copy(vinylGroup.position);
      world.add(ring);
      registerIntroObject(ring, auxiliaryIntroStart + 0.08 + index * 0.06);
      orbitRings.push({
        baseRotationX: ringConfig.rotation[0],
        baseRotationY: ringConfig.rotation[1],
        baseRotationZ: ringConfig.rotation[2],
        direction: ringConfig.direction,
        mesh: ring,
        wobbleOffset: index * 0.8
      });
    });

    const createNote = (
      x: number,
      y: number,
      z: number,
      scale: number,
      material: THREE.Material,
      baseRotationZ: number
    ) => {
      const note = new THREE.Group();

      const head = new THREE.Mesh(registerGeometry(new THREE.SphereGeometry(0.1 * scale, 18, 18)), material);
      note.add(head);

      const stem = new THREE.Mesh(
        registerGeometry(new THREE.CylinderGeometry(0.015 * scale, 0.015 * scale, 0.36 * scale, 10)),
        material
      );
      stem.position.set(0.08 * scale, 0.18 * scale, 0);
      note.add(stem);

      const flag = new THREE.Mesh(registerGeometry(new THREE.SphereGeometry(0.06 * scale, 12, 12)), material);
      flag.scale.set(1.12, 0.5, 0.34);
      flag.position.set(0.082 * scale, 0.35 * scale, 0);
      note.add(flag);

      note.position.set(x, y, z);
      note.rotation.z = baseRotationZ;
      world.add(note);
      registerIntroObject(note, auxiliaryIntroStart + 0.22 + floatingNotes.length * 0.04);

      floatingNotes.push({
        baseRotationZ,
        baseY: y,
        mesh: note,
        offset: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 0.55
      });
    };

    createNote(-1.22, 1.6, 0.45, 1.02, cloneMaterial(purpleMat), -0.18);
    createNote(2.06, 0.7, 0.26, 0.78, cloneMaterial(purpleMat), 0.12);
    createNote(-0.84, -1.02, 0.92, 0.94, cloneMaterial(purpleMat), 0.02);
    createNote(1.8, -0.54, 0.76, 0.66, cloneMaterial(tealMat), 0.18);
    createNote(0.02, 1.96, -0.95, 0.58, cloneMaterial(glassMat), 0.02);
    createNote(0.96, -1.12, -0.42, 0.84, cloneMaterial(purpleMat), -0.08);

    const createEqualizerCluster = (x: number, y: number, z: number, heights: number[], tilt: number) => {
      const cluster = new THREE.Group();

      heights.forEach((height, index) => {
        const bar = new THREE.Mesh(
          registerGeometry(new THREE.BoxGeometry(0.1, height, 0.1)),
          registerMaterial((index % 2 === 0 ? purpleMat : tealMat).clone())
        );

        if ("opacity" in bar.material) {
          bar.material.transparent = true;
          bar.material.opacity = 0.76;
        }

        bar.position.set((index - (heights.length - 1) / 2) * 0.16, height / 2, 0);
        cluster.add(bar);
        equalizerBars.push({
          baseHeight: height,
          mesh: bar,
          offset: Math.random() * Math.PI * 2,
          speed: 1 + Math.random() * 1.45
        });
      });

      cluster.position.set(x, y, z);
      cluster.rotation.z = tilt;
      world.add(cluster);
      registerIntroObject(cluster, auxiliaryIntroStart + 0.28 + equalizerBars.length * 0.004);
    };

    createEqualizerCluster(-1.82, -0.34, -0.5, [0.72, 0.48, 0.62, 0.36], -0.14);
    createEqualizerCluster(2.18, 1.76, -0.8, [0.78, 0.58, 0.34, 0.54], 0.12);

    const createCard = (
      x: number,
      y: number,
      z: number,
      width: number,
      height: number,
      rotationY: number,
      bodyColor: number,
      faceColor: number
    ) => {
      const bodyMaterial = cloneMaterial(cardMat);

      if (bodyMaterial instanceof THREE.MeshStandardMaterial) {
        bodyMaterial.color.setHex(bodyColor);
        bodyMaterial.emissive.setHex(bodyColor);
        bodyMaterial.emissiveIntensity = 0.12;
        bodyMaterial.metalness = 0.14;
        bodyMaterial.opacity = 0.9;
        bodyMaterial.roughness = 0.38;
      }

      const card = new THREE.Mesh(registerGeometry(new THREE.BoxGeometry(width, height, 0.08)), bodyMaterial);
      card.position.set(x, y, z);
      card.rotation.x = (Math.random() - 0.5) * 0.08;
      card.rotation.y = rotationY;
      card.castShadow = true;
      card.receiveShadow = true;

      const frontFace = new THREE.Mesh(
        registerGeometry(new THREE.PlaneGeometry(width * 0.92, height * 0.92)),
        registerMaterial(
          new THREE.MeshStandardMaterial({
            color: faceColor,
            emissive: faceColor,
            emissiveIntensity: 0.14,
            metalness: 0.12,
            opacity: 0.28,
            roughness: 0.16,
            side: THREE.DoubleSide,
            transparent: true
          })
        )
      );
      frontFace.position.z = 0.041;
      card.add(frontFace);

      const backShadow = new THREE.Mesh(
        registerGeometry(new THREE.PlaneGeometry(width * 0.88, height * 0.88)),
        registerMaterial(
          new THREE.MeshBasicMaterial({
            color: 0x070811,
            opacity: 0.18,
            side: THREE.DoubleSide,
            transparent: true
          })
        )
      );
      backShadow.position.z = -0.041;
      card.add(backShadow);

      const border = new THREE.LineSegments(
        registerGeometry(new THREE.EdgesGeometry(card.geometry)),
        registerMaterial(
          new THREE.LineBasicMaterial({
            color: faceColor,
            opacity: 0.24,
            transparent: true
          })
        )
      );
      card.add(border);

      world.add(card);
      registerIntroObject(card, auxiliaryIntroStart + 0.34 + floatingCards.length * 0.06);
      floatingCards.push({
        baseRotationZ: card.rotation.z,
        baseY: y,
        mesh: card,
        offset: Math.random() * Math.PI * 2,
        speed: 0.38 + Math.random() * 0.28
      });
    };

    createCard(-2.02, 0.82, 1.2, 0.62, 0.42, 0.3, 0x26295d, 0x8d80ff);
    createCard(2.84, -0.14, 0.3, 0.54, 0.38, -0.18, 0x20375f, 0x6eaeff);
    createCard(-1.48, -1.34, -0.3, 0.56, 0.38, 0.14, 0x2a2d67, 0x8d80ff);
    createCard(0.96, 1.84, -1.12, 0.44, 0.32, -0.08, 0x323774, 0x8a7cff);

    const createRibbon = (points: THREE.Vector3[], color: number, opacity: number, radius: number, speed: number) => {
      const curve = new THREE.CatmullRomCurve3(points);
      const ribbon = new THREE.Mesh(
        registerGeometry(new THREE.TubeGeometry(curve, 96, radius, 8, false)),
        registerMaterial(
          new THREE.MeshStandardMaterial({
            color,
            emissive: color,
            emissiveIntensity: 0.18,
            metalness: 0.3,
            opacity,
            roughness: 0.12,
            transparent: true
          })
        )
      );

      ribbon.position.copy(vinylGroup.position);
      world.add(ribbon);
      registerIntroObject(ribbon, auxiliaryIntroStart + 0.44 + ribbons.length * 0.08);
      ribbons.push({
        baseRotationY: ribbon.rotation.y,
        baseY: ribbon.position.y,
        mesh: ribbon,
        offset: Math.random() * Math.PI * 2,
        speed
      });
    };

    createRibbon(
      [
        new THREE.Vector3(-3.1, -0.52, 1.02),
        new THREE.Vector3(-1.52, 0.8, 0.54),
        new THREE.Vector3(0, -0.2, -0.5),
        new THREE.Vector3(1.52, 0.5, 0.34),
        new THREE.Vector3(3.08, -0.32, -0.48)
      ],
      0x7c5bf5,
      0.45,
      0.028,
      0.26
    );

    createRibbon(
      [
        new THREE.Vector3(-3.2, 0.18, 0.6),
        new THREE.Vector3(-1.96, -0.18, 0.1),
        new THREE.Vector3(-0.3, 0.2, -0.4),
        new THREE.Vector3(1.3, -0.6, 0.2),
        new THREE.Vector3(3.14, -0.06, 0.9)
      ],
      0x35d8cb,
      0.34,
      0.016,
      0.32
    );

    const createBubble = (
      x: number,
      y: number,
      z: number,
      radius: number,
      color: number,
      opacity: number,
      speed: number
    ) => {
      const bubble = new THREE.Group();
      const shellMaterial = registerMaterial(
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.18,
          metalness: 0.16,
          opacity,
          roughness: 0.08,
          transparent: true
        })
      );
      const shell = new THREE.Mesh(registerGeometry(new THREE.SphereGeometry(radius, 28, 28)), shellMaterial);
      bubble.add(shell);

      const innerGlow = new THREE.Mesh(
        registerGeometry(new THREE.SphereGeometry(radius * 0.62, 24, 24)),
        registerMaterial(
          new THREE.MeshBasicMaterial({
            color,
            depthWrite: false,
            opacity: opacity * 0.22,
            transparent: true
          })
        )
      );
      bubble.add(innerGlow);

      const highlight = new THREE.Mesh(
        registerGeometry(new THREE.SphereGeometry(radius * 0.12, 14, 14)),
        registerMaterial(
          new THREE.MeshStandardMaterial({
            color: 0xf5f6ff,
            emissive: 0xffffff,
            emissiveIntensity: 0.22,
            metalness: 0.04,
            opacity: 0.82,
            roughness: 0.05,
            transparent: true
          })
        )
      );
      highlight.position.set(radius * 0.34, radius * 0.3, radius * 0.22);
      bubble.add(highlight);

      const rim = new THREE.LineSegments(
        registerGeometry(new THREE.EdgesGeometry(shell.geometry)),
        registerMaterial(
          new THREE.LineBasicMaterial({
            color,
            opacity: opacity * 0.55,
            transparent: true
          })
        )
      );
      bubble.add(rim);

      const baseRotationX = (Math.random() - 0.5) * 0.45;
      const baseRotationY = (Math.random() - 0.5) * 0.6;

      bubble.position.set(x, y, z);
      bubble.rotation.set(baseRotationX, baseRotationY, 0);
      world.add(bubble);
      registerIntroObject(bubble, auxiliaryIntroStart + 0.38 + bubbles.length * 0.05);
      bubbles.push({
        baseRotationX,
        baseRotationY,
        baseX: x,
        baseY: y,
        baseZ: z,
        mesh: bubble,
        offset: Math.random() * Math.PI * 2,
        speed
      });
    };

    createBubble(-2.72, 1.9, 0.92, 0.19, 0x8f79ff, 0.18, 0.32);
    createBubble(-2.36, 1.18, -0.18, 0.13, 0x57dfcf, 0.16, 0.38);
    createBubble(2.8, 1.26, -0.62, 0.21, 0x59b8ff, 0.14, 0.28);
    createBubble(2.34, -1.22, 0.74, 0.16, 0x8f79ff, 0.17, 0.36);
    createBubble(-2.1, -1.58, -0.68, 0.23, 0x5ed8cd, 0.13, 0.24);
    createBubble(0.34, 2.24, -1.4, 0.14, 0xcbd8ff, 0.12, 0.34);
    createBubble(3.16, -0.22, 1.08, 0.12, 0x8f79ff, 0.16, 0.42);
    createBubble(-0.48, -2.02, 1.16, 0.18, 0x5ed8cd, 0.12, 0.27);

    const particleCount = 90;
    const particleGeometry = registerGeometry(new THREE.BufferGeometry());
    const positions = new Float32Array(particleCount * 3);

    for (let index = 0; index < particleCount; index += 1) {
      positions[index * 3] = (Math.random() - 0.5) * 8;
      positions[index * 3 + 1] = (Math.random() - 0.5) * 5;
      positions[index * 3 + 2] = (Math.random() - 0.5) * 6;
    }

    particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const particles = new THREE.Points(
      particleGeometry,
      registerOpacityMaterial(
        registerMaterial(
          new THREE.PointsMaterial({
          blending: THREE.AdditiveBlending,
          color: 0x8f79ff,
          depthWrite: false,
          opacity: 0.32,
          size: 0.03,
          transparent: true
          })
        ),
        0.52
      )
    );
    world.add(particles);
    registerIntroObject(particles, auxiliaryIntroStart + 0.54);

    let mouseX = 0;
    let mouseY = 0;
    let animationFrame = 0;
    let currentScrollTiltOffset = 0;
    let targetScrollTiltOffset = 0;

    const handleMouseMove = (event: MouseEvent) => {
      mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    const updateScrollTilt = () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const scrollProgress = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);

      targetScrollTiltOffset = scrollProgress * vinylScrollTiltRange;
    };

    const animate = () => {
      animationFrame = window.requestAnimationFrame(animate);
      const time = clock.getElapsedTime();
      const introProgress = THREE.MathUtils.clamp((time - introDelay) / introDuration, 0, 1);
      const introEase = prefersReducedMotion ? 1 : easeOutCubic(introProgress);
      const lightIntroEase = prefersReducedMotion
        ? 1
        : easeOutCubic(THREE.MathUtils.clamp((time - introDelay - 0.04) / 0.9, 0, 1));

      ambientLight.intensity = ambientBaseIntensity * lightIntroEase;
      keyLight.intensity = keyLightBaseIntensity * lightIntroEase;
      rimLight.intensity = rimLightBaseIntensity * lightIntroEase;
      accentLight.intensity = accentLightBaseIntensity * lightIntroEase;
      tealGlow.intensity = tealGlowBaseIntensity * lightIntroEase;
      fillLight.intensity = fillLightBaseIntensity * lightIntroEase;

      introOpacityMaterials.forEach(({ baseOpacity, delay, material }) => {
        const opacityProgress = prefersReducedMotion
          ? 1
          : easeOutCubic(THREE.MathUtils.clamp((time - introDelay - delay) / 0.72, 0, 1));

        material.opacity = baseOpacity * opacityProgress;
      });

      introElements.forEach(({ baseScale, delay, object }) => {
        const localProgress = prefersReducedMotion
          ? 1
          : THREE.MathUtils.clamp((time - introDelay - delay) / auxiliaryIntroDuration, 0, 1);
        const easedProgress = prefersReducedMotion ? 1 : easeOutCubic(localProgress);
        const scaleFactor = 0.34 + easedProgress * 0.66;

        object.visible = localProgress > 0.001;
        object.scale.copy(baseScale).multiplyScalar(scaleFactor);
      });

      // Layer scroll tilt on top of the continuous auto-rotation so the record still animates on its own.
      currentScrollTiltOffset = THREE.MathUtils.lerp(currentScrollTiltOffset, targetScrollTiltOffset, 1.5);

      recordGroup.rotation.y = time * 0.42;
      vinylGroup.rotation.x = vinylBaseRotationX + time * 0.22 + currentScrollTiltOffset;
      vinylGroup.rotation.y = time * 0.14;
      vinylGroup.rotation.z = vinylBaseRotationZ;

      orbitRings.forEach((ring) => {
        ring.mesh.rotation.x = ring.baseRotationX + Math.sin(time * 0.28 + ring.wobbleOffset) * 0.08;
        ring.mesh.rotation.y = ring.baseRotationY + Math.cos(time * 0.22 + ring.wobbleOffset) * 0.06;
        ring.mesh.rotation.z = ring.baseRotationZ + time * 0.12 * ring.direction;
      });

      floatingNotes.forEach((note) => {
        note.mesh.position.y = note.baseY + Math.sin(time * note.speed + note.offset) * 0.15;
        note.mesh.rotation.z = note.baseRotationZ + Math.sin(time * 0.42 + note.offset) * 0.08;
      });

      floatingCards.forEach((card) => {
        card.mesh.position.y = card.baseY + Math.sin(time * card.speed + card.offset) * 0.08;
        card.mesh.rotation.z = Math.sin(time * 0.18 + card.offset) * 0.04;
      });

      equalizerBars.forEach((bar) => {
        const scale = 0.52 + Math.abs(Math.sin(time * bar.speed + bar.offset)) * 0.92;
        bar.mesh.scale.y = scale;
        bar.mesh.position.y = (bar.baseHeight * scale) / 2;
      });

      ribbons.forEach((ribbon) => {
        ribbon.mesh.rotation.y = ribbon.baseRotationY + Math.sin(time * ribbon.speed + ribbon.offset) * 0.06;
        ribbon.mesh.position.y = ribbon.baseY + Math.sin(time * (ribbon.speed + 0.08) + ribbon.offset) * 0.04;
      });

      bubbles.forEach((bubble) => {
        bubble.mesh.position.x = bubble.baseX + Math.cos(time * bubble.speed + bubble.offset) * 0.12;
        bubble.mesh.position.y = bubble.baseY + Math.sin(time * (bubble.speed + 0.07) + bubble.offset) * 0.16;
        bubble.mesh.position.z = bubble.baseZ + Math.cos(time * (bubble.speed + 0.12) + bubble.offset) * 0.1;
        bubble.mesh.rotation.x = bubble.baseRotationX + Math.sin(time * 0.2 + bubble.offset) * 0.08;
        bubble.mesh.rotation.y = bubble.baseRotationY + Math.cos(time * 0.18 + bubble.offset) * 0.08;
      });

      particles.rotation.y = time * 0.02;
      particles.rotation.x = Math.sin(time * 0.1) * 0.02;

      camera.position.x = THREE.MathUtils.lerp(cameraIntroPosition.x, cameraTargetPosition.x, introEase) + mouseX * 0.12 * introEase;
      camera.position.y = THREE.MathUtils.lerp(cameraIntroPosition.y, cameraTargetPosition.y, introEase) - mouseY * 0.08 * introEase;
      camera.position.z = THREE.MathUtils.lerp(cameraIntroPosition.z, cameraTargetPosition.z, introEase);
      cameraLookAtTarget.lerpVectors(introLookAtStart, introLookAtEnd, introEase);
      camera.lookAt(cameraLookAtTarget);

      renderer.render(scene, camera);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("scroll", updateScrollTilt, { passive: true });
    window.addEventListener("resize", resize);

    updateScrollTilt();
    animate();

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", updateScrollTilt);
      window.removeEventListener("resize", resize);

      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());

      renderer.dispose();
    };
  }, []);

  return (
    <div className="homepage-model-entrance relative mx-auto aspect-[1.18/1] w-full max-w-4xl overflow-visible">
      <div className="absolute inset-x-[24%] bottom-[15%] h-38 rounded-full bg-[radial-gradient(circle,rgba(124,91,245,0.42)_0%,rgba(124,91,245,0.12)_34%,rgba(124,91,245,0)_74%)] blur-3xl" />
      <canvas
        aria-hidden="true"
        className="absolute inset-0 h-full w-full filter-[drop-shadow(0_36px_86px_rgba(10,10,34,0.78))]"
        ref={canvasRef}
      />
    </div>
  );
}

export function HomepageBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 bg-[#0a0a12]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_65%_45%,rgba(124,91,245,0.08)_0%,transparent_70%),radial-gradient(ellipse_50%_60%_at_30%_60%,rgba(45,212,168,0.04)_0%,transparent_60%),radial-gradient(ellipse_80%_80%_at_50%_50%,rgba(20,20,40,1)_0%,#0a0a12_100%)]" />
      <div className="absolute inset-0 opacity-80 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-size-[80px_80px] mask-[radial-gradient(ellipse_60%_60%_at_50%_50%,black,transparent)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_44%_36%_at_50%_50%,rgba(124,91,245,0.08)_0%,rgba(124,91,245,0)_100%)]" />

      <div className="relative flex h-full items-center justify-center px-4 sm:px-10 lg:px-16">
        <HomepageModel />
      </div>
    </div>
  );
}
