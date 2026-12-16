import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { SPIDERMAN_QUOTES, SPIDERMAN_TAGLINE } from '../data/portfolioData';

/**
 * SpiderManSculpture — Interactive 3D Spider-Man: No Way Home Integrated Suit (CC-BY-4.0 by Spiderware)
 * standing grounded cleanly beneath "Some of my ramblings".
 *
 * - On load: loops ONLY the seamless calm upright breathing slice (0.00s -> 3.30s) on the glowing
 *   pedestal ring. Zero spontaneous hanging on his own, zero fighting animations.
 * - On click (Spider-Man or quote):
 *     1. Fires compact, theme-harmonized Spidey-Sense crown waves directly ABOVE his head
 *     2. Plays his real built-in motion-captured upside-down crouched web-hang sequence
 *        (4.13s -> 10.27s of `idle`) with a glistening 3D silk web locked to his real web bones,
 *        lingering gently in the crouched upside-down hang dead-center in frame before landing
 *        smoothly back onto the pedestal ring
 *     3. Cycles smoothly to a new random Spider-Man quote
 * - Full 360° damped OrbitControls rotation (mousewheel scrolls the page cleanly)
 */
export function SpiderManSculpture({ theme = 'dark' }) {
  const [quoteIdx, setQuoteIdx] = useState(() =>
    Math.floor(Math.random() * SPIDERMAN_QUOTES.length)
  );
  const [quoteEpoch, setQuoteEpoch] = useState(0);
  const [senseEpoch, setSenseEpoch] = useState(0);
  const [senseActive, setSenseActive] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const stageRef = useRef(null);
  const senseOverlayRef = useRef(null);
  const senseTimerRef = useRef(null);
  const themeRef = useRef(theme);
  const triggerWebHangRef = useRef(null);
  const pulseRef = useRef(0);
  const lightsRef = useRef(null);

  const cycleQuote = useCallback(() => {
    setQuoteIdx((prev) => {
      if (SPIDERMAN_QUOTES.length <= 1) return 0;
      let next = prev;
      while (next === prev) {
        next = Math.floor(Math.random() * SPIDERMAN_QUOTES.length);
      }
      return next;
    });
    setQuoteEpoch((n) => n + 1);

    // Compact theme-native Spidey-Sense crown burst directly above his head
    setSenseEpoch((n) => n + 1);
    setSenseActive(true);
    pulseRef.current = 1.0;

    if (senseTimerRef.current) window.clearTimeout(senseTimerRef.current);
    senseTimerRef.current = window.setTimeout(() => {
      setSenseActive(false);
      senseTimerRef.current = null;
    }, 1520);

    // Trigger his real built-in crouched upside-down web-hang animation!
    triggerWebHangRef.current?.();
  }, []);

  useEffect(() => {
    return () => {
      if (senseTimerRef.current) window.clearTimeout(senseTimerRef.current);
    };
  }, []);

  const applyThemeLighting = useCallback((mode) => {
    const lights = lightsRef.current;
    if (!lights) return;
    const isDark = mode === 'dark';

    if (isDark) {
      lights.ambient.color.set('#b8b6f5');
      lights.ambient.groundColor.set('#141226');
      lights.ambient.intensity = 0.92;

      lights.keyLight.color.set('#fff6ee');
      lights.keyLight.intensity = 2.4;

      lights.rimLight.color.set('#d3d3ff');
      lights.rimLight.intensity = 3.2;

      lights.fillLight.color.set('#7a76f0');
      lights.fillLight.intensity = 1.05;

      lights.webMat.color.set('#f4f2ff');
      lights.webGlowMat.color.set('#d3d3ff');
      lights.groundMat.color.set('#d3d3ff');
    } else {
      lights.ambient.color.set('#ffffff');
      lights.ambient.groundColor.set('#7570b0');
      lights.ambient.intensity = 1.08;

      lights.keyLight.color.set('#fffdf9');
      lights.keyLight.intensity = 2.15;

      lights.rimLight.color.set('#6d69e6');
      lights.rimLight.intensity = 2.1;

      lights.fillLight.color.set('#b8b6f5');
      lights.fillLight.intensity = 0.95;

      lights.webMat.color.set('#535096');
      lights.webGlowMat.color.set('#8c88e0');
      lights.groundMat.color.set('#5a56cc');
    }
  }, []);

  useEffect(() => {
    themeRef.current = theme;
    applyThemeLighting(theme);
  }, [theme, applyThemeLighting]);

  useEffect(() => {
    const container = stageRef.current;
    if (!container) return undefined;

    let disposed = false;
    let rafId = null;
    let isVisible = true;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'spidey__canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(32, 1, 0.2, 30);
    camera.position.set(0.62, 0.16, 4.65);

    let stageW = Math.max(260, container.clientWidth || 400);
    let stageH = Math.max(300, container.clientHeight || 445);

    const resize = () => {
      if (disposed) return;
      stageW = Math.max(260, container.clientWidth || 400);
      stageH = Math.max(300, container.clientHeight || 445);
      renderer.setSize(stageW, stageH, false);
      camera.aspect = stageW / stageH;
      camera.updateProjectionMatrix();
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Full 360° damped OrbitControls (drag freely in any direction; wheel scroll passes through!)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.0, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.rotateSpeed = 0.95;
    controls.minPolarAngle = 0.24;
    controls.maxPolarAngle = Math.PI * 0.78;
    controls.autoRotate = !prefersReduced;
    controls.autoRotateSpeed = 0.8;
    controls.update();

    // Clean Editorial Lighting Rig (Warm cream key + cool #D3D3FF lavender rim)
    const ambient = new THREE.HemisphereLight('#b8b6f5', '#141226', 0.92);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#fff6ee', 2.4);
    keyLight.position.set(-2.6, 3.8, 3.6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#d3d3ff', 3.2);
    rimLight.position.set(3.2, 2.2, -2.6);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight('#7a76f0', 1.05);
    fillLight.position.set(2.4, -1.2, 2.2);
    scene.add(fillLight);

    // Subtle hairline pedestal ring underneath Spider-Man's boots
    const groundGeo = new THREE.RingGeometry(0.66, 0.69, 64);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshBasicMaterial({
      color: '#d3d3ff',
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const groundRing = new THREE.Mesh(groundGeo, groundMat);
    groundRing.position.y = -1.07;
    scene.add(groundRing);

    // Subtle expanding floor pulse ring when clicked or landing back on boots
    const pulseGeo = new THREE.RingGeometry(0.68, 0.72, 64);
    pulseGeo.rotateX(-Math.PI / 2);
    const pulseMat = new THREE.MeshBasicMaterial({
      color: '#d3d3ff',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const pulseRing = new THREE.Mesh(pulseGeo, pulseMat);
    pulseRing.position.y = -1.065;
    scene.add(pulseRing);

    // Glistening crisp 3D silk web strand locked to Spider-Man's real web bones (visible ONLY during click web-hang!)
    const webUnitGeo = new THREE.CylinderGeometry(0.0042, 0.0052, 1, 8, 1, false);
    const webMat = new THREE.MeshBasicMaterial({
      color: '#f4f2ff',
      transparent: true,
      opacity: 0.92,
    });
    const webLine = new THREE.Mesh(webUnitGeo, webMat);
    webLine.visible = false;
    scene.add(webLine);

    const webGlowGeo = new THREE.CylinderGeometry(0.012, 0.015, 1, 8, 1, false);
    const webGlowMat = new THREE.MeshBasicMaterial({
      color: '#d3d3ff',
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    });
    const webGlow = new THREE.Mesh(webGlowGeo, webGlowMat);
    webGlow.visible = false;
    scene.add(webGlow);

    lightsRef.current = { ambient, keyLight, rimLight, fillLight, webMat, webGlowMat, groundMat };
    applyThemeLighting(themeRef.current);

    // Group wrapping the model so we can smoothly re-center his upside-down hang cleanly inside the canvas
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    let mixer = null;
    let standAction = null;
    let hangAction = null;
    let isPlayingHang = false;
    let landingPulseFired = false;
    let loadedRoot = null;
    let neckBone = null;
    let headBone = null;
    let webBaseBone = null;
    let webTipBone = null;

    // Exact timing window of Spider-Man's built-in crouched upside-down web-hang inside `idle` (fps = 30)
    const HANG_START_FRAME = 124; // 4.133s: turns, looks up, shoots web up
    const HANG_END_FRAME = 308; // 10.267s: finishes 3-point landing & stands upright
    const HANG_OFFSET_SEC = HANG_START_FRAME / 30;

    const BODY_MESH_NAMES = new Set(['Object_151', 'Object_153', 'Object_155']);
    const loader = new GLTFLoader();

    loader.load(
      '/models/spiderman.glb',
      (gltf) => {
        if (disposed) return;

        const model = gltf.scene;
        loadedRoot = model;

        const bodyMeshes = [];
        model.traverse((obj) => {
          const nLower = String(obj.name || '').toLowerCase();
          if (!neckBone && nLower.includes('neck')) {
            neckBone = obj;
          } else if (!headBone && nLower.includes('head') && !nLower.includes('head_end')) {
            headBone = obj;
          } else if (!webBaseBone && nLower.includes('bone_chain_1_r')) {
            webBaseBone = obj;
          } else if (!webTipBone && nLower.includes('bone_chain_6_r')) {
            webTipBone = obj;
          }

          if (obj.isMesh) {
            if (!BODY_MESH_NAMES.has(obj.name)) {
              obj.visible = false;
              return;
            }
            obj.frustumCulled = false;
            bodyMeshes.push(obj);
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => {
              if (!m) return;
              if ('envMapIntensity' in m) m.envMapIntensity = 0.85;
              m.needsUpdate = true;
            });
          }
        });

        // Slice the single `idle` clip into:
        //  1) `standIdle` (0.00s -> 3.30s): seamless calm upright breathing loop on load!
        //  2) `webHang`   (4.13s -> 10.27s): Spider-Man's REAL motion-captured crouched upside-down web hang!
        if (gltf.animations && gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(model);
          const masterClip =
            gltf.animations.find((c) => c.name === 'idle') || gltf.animations[0];

          const standClip = THREE.AnimationUtils.subclip(masterClip, 'standIdle', 0, 99, 30);
          const hangClip = THREE.AnimationUtils.subclip(
            masterClip,
            'webHang',
            HANG_START_FRAME,
            HANG_END_FRAME,
            30
          );

          standAction = mixer.clipAction(standClip);
          standAction.setLoop(THREE.LoopRepeat, Infinity);
          standAction.play();

          hangAction = mixer.clipAction(hangClip);
          hangAction.setLoop(THREE.LoopOnce, 1);
          hangAction.clampWhenFinished = true;

          // When the real web-hang finishes, crossfade seamlessly back to calm standing
          mixer.addEventListener('finished', (ev) => {
            if (ev.action === hangAction && standAction) {
              isPlayingHang = false;
              standAction.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
              standAction.crossFadeFrom(hangAction, 0.28, false);
            }
          });

          mixer.update(0.016);
        }

        // Exact skinned bounds over ONLY the 3 suit meshes in calm standing pose
        const measureBodyBounds = () => {
          model.updateMatrixWorld(true);
          const box = new THREE.Box3();
          for (const m of bodyMeshes) {
            if (m.isSkinnedMesh) {
              m.skeleton?.update();
              m.computeBoundingBox();
              if (m.boundingBox) {
                box.union(m.boundingBox.clone().applyMatrix4(m.matrixWorld));
              }
            } else {
              m.geometry.computeBoundingBox();
              if (m.geometry.boundingBox) {
                box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld));
              }
            }
          }
          return box;
        };

        const rawBox = measureBodyBounds();
        const rawSize = new THREE.Vector3();
        rawBox.getSize(rawSize);
        const bodyHeight = Math.max(rawSize.y, 0.001);
        const scale = 2.12 / bodyHeight;
        model.scale.setScalar(scale);

        // Plant his boots cleanly on the glowing pedestal ring (y = -1.07)
        const scaledBox = measureBodyBounds();
        const scaledCenter = new THREE.Vector3();
        scaledBox.getCenter(scaledCenter);
        model.position.x -= scaledCenter.x;
        model.position.y += -1.07 - scaledBox.min.y;
        model.position.z -= scaledCenter.z;

        stageGroup.add(model);

        // Click trigger: play his REAL motion-captured crouched upside-down web-hang sequence!
        triggerWebHangRef.current = () => {
          if (!hangAction || !standAction || prefersReduced) return;
          if (isPlayingHang) {
            // If already finishing his landing (past the upside-down hang), let a click replay immediately
            const rawT = HANG_OFFSET_SEC + hangAction.time;
            if (rawT < 8.95) return;
          }
          isPlayingHang = true;
          landingPulseFired = false;
          hangAction.reset();
          hangAction.setEffectiveTimeScale(1.35);
          hangAction.setEffectiveWeight(1);
          hangAction.play();
          hangAction.crossFadeFrom(standAction, 0.16, false);
        };

        setIsReady(true);
      },
      undefined,
      () => {
        if (!disposed) setIsReady(true);
      }
    );

    let downX = 0;
    let downY = 0;
    let isPointerDown = false;

    const onPointerDown = (event) => {
      isPointerDown = true;
      downX = event.clientX;
      downY = event.clientY;
    };

    const onPointerUp = (event) => {
      if (!isPointerDown) return;
      isPointerDown = false;
      const dist = Math.hypot(event.clientX - downX, event.clientY - downY);
      if (dist < 7) {
        cycleQuote();
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    const webBottomWorld = new THREE.Vector3();
    const webTipWorld = new THREE.Vector3();
    const segDir = new THREE.Vector3();
    const upVec = new THREE.Vector3(0, 1, 0);
    const headCrownWorld = new THREE.Vector3();
    const headBaseWorld = new THREE.Vector3();

    const positionSegment = (mesh, fromPt, toPt) => {
      segDir.subVectors(toPt, fromPt);
      const len = Math.max(0.01, segDir.length());
      mesh.position.copy(fromPt).add(toPt).multiplyScalar(0.5);
      mesh.scale.set(1, len, 1);
      mesh.quaternion.setFromUnitVectors(upVec, segDir.normalize());
    };

    let lastTime = performance.now();

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      if (disposed || !isVisible) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;

      let targetGroupY = 0;
      let targetGroundOpacity = 0.24;
      let showSilkWeb = false;

      if (isPlayingHang && hangAction && !prefersReduced) {
        const rawT = HANG_OFFSET_SEC + hangAction.time;

        // Cinematic pacing through his real built-in upside-down web-hang clip:
        //  - 4.13s..5.82s: snappy look-up & web-shoot windup (1.4x)
        //  - 5.82s..7.32s: fast zip up out of frame & drop back in upside down (1.95x)
        //  - 7.32s..8.08s: HERO SLOW-MO HOLD (~2.4s) in his iconic crouched upside-down web hang (0.32x)!
        //  - 8.08s..10.27s: release web, flip down into 3-point superhero crouch landing & stand up (1.05x)
        if (rawT < 5.82) {
          hangAction.setEffectiveTimeScale(1.4);
        } else if (rawT < 7.32) {
          hangAction.setEffectiveTimeScale(1.95);
        } else if (rawT < 8.08) {
          hangAction.setEffectiveTimeScale(0.32);
        } else {
          hangAction.setEffectiveTimeScale(1.05);
        }

        // Smoothly re-center him inside the canvas during his upside-down web hang (shifts invisibly
        // while he zips above frame at 6.50s..7.05s, then returns cleanly to 0 before his boots land!)
        if (rawT >= 6.5 && rawT <= 8.18) {
          targetGroupY = -0.82;
          targetGroundOpacity = 0.05;
        } else if (rawT > 8.18 && rawT < 8.85) {
          const t = (rawT - 8.18) / (8.85 - 8.18);
          targetGroupY = -0.82 * (1 - t);
          targetGroundOpacity = 0.05 + 0.19 * t;
        } else {
          targetGroupY = 0;
          targetGroundOpacity = 0.24;
        }

        // Fire subtle floor ripple the moment his 3-point landing hits the pedestal ring
        if (rawT >= 8.78 && !landingPulseFired) {
          landingPulseFired = true;
          pulseRef.current = 0.9;
        }

        // Show glistening 3D silk web strictly from the moment he shoots it until he releases it!
        showSilkWeb = rawT >= 5.84 && rawT <= 8.14;
      }

      if (mixer && !prefersReduced) {
        mixer.update(dt);
      }

      // Snap invisibly when he's high off-screen, smooth glide everywhere else
      if (isPlayingHang && hangAction && HANG_OFFSET_SEC + hangAction.time >= 6.5 && HANG_OFFSET_SEC + hangAction.time <= 7.05) {
        stageGroup.position.y = targetGroupY;
      } else {
        stageGroup.position.y = THREE.MathUtils.lerp(stageGroup.position.y, targetGroupY, Math.min(1, dt * 14));
      }
      groundMat.opacity = THREE.MathUtils.lerp(groundMat.opacity, targetGroundOpacity, Math.min(1, dt * 10));

      if (pulseRef.current > 0.01 && !prefersReduced) {
        pulseRef.current = Math.max(0, pulseRef.current - dt * 1.85);
        const prog = 1 - pulseRef.current;
        pulseRing.scale.setScalar(1 + prog * 1.05);
        pulseMat.opacity = groundMat.opacity > 0.08 ? pulseRef.current * 0.4 : 0;
      } else {
        pulseMat.opacity = 0;
      }

      stageGroup.updateMatrixWorld(true);

      // Render crisp 3D silk web straight up from Spider-Man's real animated web bone (`Bone_Chain_1_R`)
      if (showSilkWeb && webBaseBone) {
        webBaseBone.getWorldPosition(webBottomWorld);
        if (webTipBone) {
          webTipBone.getWorldPosition(webTipWorld);
          // Extend smoothly past the top edge of the stage along the real web strand
          webTipWorld.x = webBottomWorld.x;
          webTipWorld.z = webBottomWorld.z;
          webTipWorld.y = Math.max(webTipWorld.y, webBottomWorld.y + 3.4);
        } else {
          webTipWorld.set(webBottomWorld.x, webBottomWorld.y + 3.4, webBottomWorld.z);
        }
        webLine.visible = true;
        webGlow.visible = true;
        positionSegment(webLine, webBottomWorld, webTipWorld);
        positionSegment(webGlow, webBottomWorld, webTipWorld);
      } else {
        webLine.visible = false;
        webGlow.visible = false;
      }

      controls.update();
      renderer.render(scene, camera);

      // Pin compact Spidey-Sense waves cleanly RIGHT ABOVE the crown of Spider-Man's mask
      // using the true anatomical Neck -> Head up-axis (never rotated 90° sideways by Head_end!)
      const senseEl = senseOverlayRef.current;
      if (senseEl && headBone) {
        let angleDeg = 0;
        if (neckBone) {
          neckBone.getWorldPosition(headBaseWorld);
          headBone.getWorldPosition(headCrownWorld);
          segDir.subVectors(headCrownWorld, headBaseWorld).normalize();
          headCrownWorld.addScaledVector(segDir, 0.25);

          headBaseWorld.project(camera);
          headCrownWorld.project(camera);

          const bx = (headBaseWorld.x * 0.5 + 0.5) * stageW;
          const by = (-headBaseWorld.y * 0.5 + 0.5) * stageH;
          const px = (headCrownWorld.x * 0.5 + 0.5) * stageW;
          const py = (-headCrownWorld.y * 0.5 + 0.5) * stageH;

          const dx = px - bx;
          const dy = py - by;
          if (Math.hypot(dx, dy) > 2) {
            angleDeg = (Math.atan2(dx, -dy) * 180) / Math.PI;
          }
          senseEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotate(${angleDeg.toFixed(1)}deg)`;
        } else {
          headBone.getWorldPosition(headCrownWorld);
          headCrownWorld.y += 0.25;
          headCrownWorld.project(camera);
          const px = (headCrownWorld.x * 0.5 + 0.5) * stageW;
          const py = (-headCrownWorld.y * 0.5 + 0.5) * stageH;
          senseEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
        }
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      triggerWebHangRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      envRT.dispose();
      webUnitGeo.dispose();
      webMat.dispose();
      webGlowGeo.dispose();
      webGlowMat.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      pulseGeo.dispose();
      pulseMat.dispose();
      if (loadedRoot) {
        loadedRoot.traverse((obj) => {
          if (obj.isMesh) {
            obj.geometry?.dispose();
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => {
              if (!m) return;
              for (const val of Object.values(m)) {
                if (val && val.isTexture) val.dispose();
              }
              m.dispose();
            });
          }
        });
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      lightsRef.current = null;
    };
  }, [applyThemeLighting, cycleQuote]);

  const activeQuote = SPIDERMAN_QUOTES[quoteIdx] || SPIDERMAN_QUOTES[0];

  return (
    <div className="spidey-shrine" aria-label="Interactive 3D Spider-Man and quotes">
      {/* Interactive Full-360° Rotatable 3D Spider-Man Stage + Compact Above-Head Spidey-Sense */}
      <div
        ref={stageRef}
        className={`spidey__stage ${isReady ? 'spidey__stage--ready' : ''}`}
        role="button"
        tabIndex={0}
        aria-label="Drag to rotate Spider-Man 360 degrees or click for his upside-down web hang and a new quote"
        title="Drag to spin 360° · Click for upside-down web hang & new quote (3D model by Spiderware, CC-BY-4.0)"
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            cycleQuote();
          }
        }}
      >
        <span className="spidey__aura" aria-hidden="true" />

        {/* Compact, Sleek Theme-Harmonized Spidey-Sense Crown Waves Directly Above His Head */}
        <div ref={senseOverlayRef} className="spidey-sense-anchor" aria-hidden="true">
          {senseActive && (
            <svg
              key={senseEpoch}
              className="spidey-sense-svg"
              viewBox="-96 -74 192 84"
              fill="none"
            >
              <g className="spidey-sense__crown">
                {/* Far-left crisp squiggle radiating up-left above temple */}
                <path
                  className="spidey-sense__bolt spidey-sense__bolt--outer"
                  d="M -26 -6 L -38 -15 L -44 -10 L -58 -21 L -65 -16 L -78 -26"
                />
                {/* Mid-left wave radiating cleanly above upper-left crown */}
                <path
                  className="spidey-sense__bolt"
                  d="M -16 -14 L -26 -29 L -20 -35 L -33 -50 L -28 -57"
                />
                {/* Center-top crisp vertical squiggle directly above crown */}
                <path
                  className="spidey-sense__bolt spidey-sense__bolt--center"
                  d="M 0 -18 L -5 -30 L 5 -40 L -4 -52 L 3 -64"
                />
                {/* Mid-right wave radiating cleanly above upper-right crown */}
                <path
                  className="spidey-sense__bolt"
                  d="M 16 -14 L 26 -29 L 20 -35 L 33 -50 L 28 -57"
                />
                {/* Far-right crisp squiggle radiating up-right above temple */}
                <path
                  className="spidey-sense__bolt spidey-sense__bolt--outer"
                  d="M 26 -6 L 38 -15 L 44 -10 L 58 -21 L 65 -16 L 78 -26"
                />
              </g>
            </svg>
          )}
        </div>
      </div>

      {/* Clickable Spider-Man Quote + Sleek Attribution + Personal Web-Dev Tagline */}
      <button
        type="button"
        className="spidey__quote-btn"
        onClick={cycleQuote}
        aria-label="Play Spider-Man's upside-down web hang and show another quote"
      >
        <blockquote key={quoteEpoch} className="spidey__quote">
          &ldquo;{activeQuote}&rdquo;
        </blockquote>

        <span className="spidey__author" aria-label="Spider-Man">
          <span className="spidey__rule" aria-hidden="true" />
          <span className="spidey__name">Spider-Man</span>
          <span className="spidey__rule" aria-hidden="true" />
        </span>

        <p className="spidey__tagline">{SPIDERMAN_TAGLINE}</p>

        <span className="spidey__hint" aria-hidden="true">
          drag to spin 360° · click for web hang &amp; new quote
        </span>
      </button>
    </div>
  );
}

export default SpiderManSculpture;
