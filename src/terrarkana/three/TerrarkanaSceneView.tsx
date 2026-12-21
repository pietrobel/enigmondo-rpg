import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronRight } from 'lucide-react';
import { ExitStyleIcon } from '../components/ExitStyleIcon.tsx';
import {
  ExitStyle,
  ObjectStateId,
  PlaceData,
  SceneObjectData,
  Vec3Tuple,
  ViewpointData,
} from '../types.ts';
import { formatExitDestinationLabel, getObjectState } from '../data/places.ts';
import {
  AnimatedDecorHandles,
  buildDecorativeAnimations,
  buildForegroundDepthLayer,
  buildViewpointAmbientProps,
  buildViewpointExitPaths,
  getSoftContactShadowTexture,
  QualityTier,
  resolveTreeCount,
} from './atmosphereAndFoliage.ts';
import {
  buildEnvironmentShell,
  buildInteractiveExit,
  buildInteractiveObject,
  InteractionMetadata,
  InteractiveRegistration,
} from './sceneBuilders.ts';
import {
  ensureSpriteManifestLoaded,
  getAvailableSpritesSet,
  isSpriteManifestSettled,
} from '../spriteRegistry.ts';
import { InWorldControlDef, InWorldGamePayload } from './inWorldGameData.ts';
import { buildInWorldGameSurface, BuiltInWorldGameSurface } from './inWorldGameSurface.ts';

type EnvironmentShell = ReturnType<typeof buildEnvironmentShell>;

interface ProjectedExitMarker {
  id: string;
  name: string;
  style: ExitStyle;
  xPct: number;
  yPct: number;
  isPlacePortal: boolean;
}

interface ProjectedTargetCoord {
  xPct: number;
  yPct: number;
  topYPct: number;
  inFront: boolean;
}

interface ProjectedObjectBox {
  id: string;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

interface ProjectedOverlaySnapshot {
  exitMarkers: ProjectedExitMarker[];
  targetsById: Record<string, ProjectedTargetCoord>;
  objectBoxes: ProjectedObjectBox[];
}

interface ProjectedHoverPlacement {
  xPct: number;
  yPct: number;
  placeAbove: boolean;
  compact: boolean;
}

export interface TerrarkanaSceneViewProps {
  place: PlaceData;
  viewpoint: ViewpointData;
  collectedObjectIds: string[];
  objectStates: Record<string, ObjectStateId>;
  animationsEnabled?: boolean;
  viewpointExitPos?: Vec3Tuple | null;
  exitApproach?: { position: Vec3Tuple; nonce: number } | null;
  lookAtExitTarget?: { exitId: string; position: Vec3Tuple; nonce: number } | null;
  focusedObject?: SceneObjectData | null;
  solvedObjectIds?: string[];
  inWorldPayload?: InWorldGamePayload | null;
  onInWorldControl?: (controlId: string) => void;
  isPlaceCompleted?: boolean;
  completionEffectLabel?: string;
  onSelectObject: (obj: SceneObjectData) => void;
  onSelectExit: (exit: {
    id: string;
    label: string;
    description: string;
    style: ExitStyle;
    position: Vec3Tuple;
    targetPlaceId?: string;
    targetViewpointId: string;
    requiresStoryFlag?: string;
    lockedHint?: string;
  }) => void;
}

const _raycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2();
const _camFromPos = new THREE.Vector3();
const _camViaPos = new THREE.Vector3();
const _camToPos = new THREE.Vector3();
const _lookFrom = new THREE.Vector3();
const _lookVia = new THREE.Vector3();
const _lookTo = new THREE.Vector3();
const _lookCurrent = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _topProjVec = new THREE.Vector3();
const _worldPos = new THREE.Vector3();

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext | null): boolean {
  if (!gl) return true;
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return false;
  }
}

function rectOverlapArea(
  a: { left: number; right: number; top: number; bottom: number },
  b: { left: number; right: number; top: number; bottom: number }
): number {
  const ox = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
  const oy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  return ox * oy;
}

export const TerrarkanaSceneView: React.FC<TerrarkanaSceneViewProps> = ({
  place,
  viewpoint,
  collectedObjectIds,
  objectStates,
  animationsEnabled = true,
  viewpointExitPos = null,
  exitApproach = null,
  lookAtExitTarget = null,
  focusedObject = null,
  solvedObjectIds = [],
  inWorldPayload = null,
  onInWorldControl,
  isPlaceCompleted = false,
  completionEffectLabel = '',
  onSelectObject,
  onSelectExit,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [hoveredTarget, setHoveredTarget] = useState<InteractionMetadata | null>(null);
  const [touchPreviewExitId, setTouchPreviewExitId] = useState<string | null>(null);
  const [overlaySnapshot, setOverlaySnapshot] = useState<ProjectedOverlaySnapshot>({
    exitMarkers: [],
    targetsById: {},
    objectBoxes: [],
  });
  const currentViewpointKey = `${place.id}:${viewpoint.id}`;
  const [settledViewpointKey, setSettledViewpointKey] = useState<string>(currentViewpointKey);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const placeRef = useRef(place);
  const onSelectObjectRef = useRef(onSelectObject);
  const onSelectExitRef = useRef(onSelectExit);
  const onInWorldControlRef = useRef(onInWorldControl);
  const viewpointRef = useRef(viewpoint);
  const collectedRef = useRef(collectedObjectIds);
  const statesRef = useRef(objectStates);
  const solvedObjectIdsRef = useRef<string[]>(solvedObjectIds);
  const inWorldPayloadRef = useRef<InWorldGamePayload | null>(inWorldPayload);
  const animationsEnabledRef = useRef(animationsEnabled);
  const viewpointExitPosRef = useRef<Vec3Tuple | null>(viewpointExitPos);
  const focusedObjectRef = useRef<SceneObjectData | null>(focusedObject);
  const isPlaceCompletedRef = useRef<boolean>(isPlaceCompleted);
  const completionEffectLabelRef = useRef<string>(completionEffectLabel);
  const touchPreviewExitIdRef = useRef<string | null>(null);
  const suppressNextExitNavRef = useRef<string | null>(null);

  placeRef.current = place;
  onSelectObjectRef.current = onSelectObject;
  onSelectExitRef.current = onSelectExit;
  onInWorldControlRef.current = onInWorldControl;
  viewpointRef.current = viewpoint;
  collectedRef.current = collectedObjectIds;
  statesRef.current = objectStates;
  solvedObjectIdsRef.current = solvedObjectIds;
  inWorldPayloadRef.current = inWorldPayload;
  animationsEnabledRef.current = animationsEnabled;
  viewpointExitPosRef.current = viewpointExitPos;
  focusedObjectRef.current = focusedObject;
  isPlaceCompletedRef.current = isPlaceCompleted;
  completionEffectLabelRef.current = completionEffectLabel;

  const prevViewpointIdRef = useRef<string>(viewpoint.id);
  const prevPlaceIdRef = useRef<string>('');
  const prevFocusedObjectIdRef = useRef<string | null>(focusedObject?.id ?? null);
  const prevPlaceCompletedRef = useRef<boolean>(isPlaceCompleted);

  const engineRef = useRef<{
    loadPlace: (pl: PlaceData, vp: ViewpointData, collectedIds: string[], states: Record<string, ObjectStateId>) => void;
    refreshCompletionVisuals: (pl: PlaceData, vp: ViewpointData, completed: boolean) => void;
    transitionTo: (pl: PlaceData, vp: ViewpointData, animate: boolean, viaExitPos?: Vec3Tuple | null) => void;
    focusOnObject: (vp: ViewpointData, obj: SceneObjectData | null) => void;
    syncInWorldSurface: (payload: InWorldGamePayload | null, vp: ViewpointData, obj: SceneObjectData | null) => void;
    approachExit: (exitPos: Vec3Tuple) => void;
    lookAtExit: (vp: ViewpointData, exitPos: Vec3Tuple) => void;
    hoverTargetById: (id: string | null) => void;
    activateExitById: (id: string) => void;
    setAnimationsActive: (enabled: boolean) => void;
    syncInteractiveContent: (
      pl: PlaceData,
      vp: ViewpointData,
      collectedIds: string[],
      states: Record<string, ObjectStateId>,
      solvedIds?: string[]
    ) => void;
  } | null>(null);

  // Inizializzazione singola del WebGLRenderer, RoomEnvironment (PMREM) e loop di rendering
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let disposed = false;
    let rafId: number | null = null;
    let paceTimeoutId: number | null = null;
    let needsRender = true;
    let animStartMs = 0;
    let animActive = false;
    let animHasVia = false;
    let animDurationMs = 500;
    let animTargetKey = `${placeRef.current.id}:${viewpointRef.current.id}`;
    const TRANSITION_DURATION_MS = 500;

    const probeCanvas = document.createElement('canvas');
    const probeGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    const isSoftwareGl = detectSoftwareGl(probeGl);
    probeGl?.getExtension('WEBGL_lose_context')?.loseContext();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 0.5 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(1920, 1080, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, 16 / 9, 0.1, 160);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.48;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const spriteTextureCache = new Map<string, THREE.Texture>();
    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

    const placeStaticGroup = new THREE.Group();
    placeStaticGroup.name = 'place_static_environment';
    scene.add(placeStaticGroup);

    const exitPathsGroup = new THREE.Group();
    exitPathsGroup.name = 'viewpoint_exit_paths';
    scene.add(exitPathsGroup);

    const ambientPropsGroup = new THREE.Group();
    ambientPropsGroup.name = 'viewpoint_ambient_props';
    scene.add(ambientPropsGroup);

    const foregroundGroup = new THREE.Group();
    foregroundGroup.name = 'viewpoint_foreground_depth';
    scene.add(foregroundGroup);

    const interactiveGroup = new THREE.Group();
    interactiveGroup.name = 'interactive_viewpoint_items';
    scene.add(interactiveGroup);

    const inWorldSurfaceGroup = new THREE.Group();
    inWorldSurfaceGroup.name = 'in_world_game_surface_host';
    scene.add(inWorldSurfaceGroup);

    let currentShell: EnvironmentShell | null = null;
    let currentKeyLight: THREE.DirectionalLight | null = null;
    let currentDecorController: AnimatedDecorHandles | null = null;
    let currentInWorldSurface: BuiltInWorldGameSurface | null = null;
    let lastShellViewpointKey = '';
    let propExtraMeshes: THREE.Object3D[] = [];
    let foregroundExtraMeshes: THREE.Object3D[] = [];
    let currentQuality: QualityTier = isSoftwareGl ? 'balanced' : 'high';
    let lowFpsStreak = 0;
    let highFpsStreak = 0;
    let fpsFrameCount = 0;
    let fpsWindowStart = performance.now();
    let lastMeasuredFps = isSoftwareGl ? 30 : 60;
    let lastFrameMs = performance.now();
    const animOriginMs = performance.now();

    const registrations: InteractiveRegistration[] = [];
    const hitMeshes: THREE.Mesh[] = [];
    const availableSprites = getAvailableSpritesSet();
    let lastPropsViewpointKey = '';
    const landmarkAnchorVec = new THREE.Vector3();

    const glCtx = renderer.getContext();
    const waitSoftwareGpuIdle = (onDone: () => void) => {
      if (disposed) return;
      if (glCtx && 'fenceSync' in glCtx) {
        const gl2 = glCtx as WebGL2RenderingContext;
        const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          gl2.flush();
          const poll = () => {
            if (disposed) {
              gl2.deleteSync(sync);
              return;
            }
            const status = gl2.getSyncParameter(sync, gl2.SYNC_STATUS);
            if (status === gl2.UNSIGNALED) {
              paceTimeoutId = window.setTimeout(poll, 8);
            } else {
              gl2.deleteSync(sync);
              paceTimeoutId = window.setTimeout(onDone, 65);
            }
          };
          paceTimeoutId = window.setTimeout(poll, 8);
          return;
        }
      }
      paceTimeoutId = window.setTimeout(onDone, 65);
    };

    const disposeGroupResources = (target: THREE.Group) => {
      const cachedTexSet = new Set<THREE.Texture>(spriteTextureCache.values());
      cachedTexSet.add(getSoftContactShadowTexture());
      target.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.geometry.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of mats) {
            if (!mat) continue;
            const std = mat as THREE.MeshStandardMaterial;
            if (std.map && !cachedTexSet.has(std.map) && !std.map.userData?.persistent) {
              std.map.dispose();
            }
            mat.dispose();
          }
          if (mesh.customDepthMaterial) {
            mesh.customDepthMaterial.dispose();
          }
        }
      });
      target.clear();
    };

    const applyQualityTier = (tier: QualityTier) => {
      currentQuality = tier;
      const enableShadows = !isSoftwareGl && tier !== 'low';
      renderer.shadowMap.enabled = enableShadows;
      if (currentKeyLight) {
        currentKeyLight.castShadow = enableShadows;
        currentKeyLight.shadow.radius = tier === 'low' ? 1.0 : tier === 'balanced' ? 2.1 : 2.8;
      }

      const showExtra = tier !== 'low';
      if (currentShell) {
        for (const m of currentShell.extraDetailMeshes) {
          m.visible = showExtra;
        }
      }
      for (const m of propExtraMeshes) {
        m.visible = showExtra;
      }
      for (const m of foregroundExtraMeshes) {
        m.visible = showExtra;
      }

      // Sotto 30 fps riduce anche le ombre sugli oggetti secondari e sui ciuffi d'erba/pietre piccole
      ambientPropsGroup.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.isMesh && !mesh.userData.noShadowCast) {
          mesh.castShadow = showExtra;
        }
      });
      foregroundGroup.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.isMesh && !mesh.userData.noShadowCast) {
          mesh.castShadow = showExtra;
        }
      });

      currentDecorController?.setQualityTier(tier);
      needsRender = true;
    };

    const evaluateFpsSample = (fps: number) => {
      lastMeasuredFps = Math.round(fps);
      if (fps < 30) {
        lowFpsStreak += 1;
        highFpsStreak = 0;
        if (lowFpsStreak >= 2 && currentQuality !== 'low') {
          applyQualityTier('low');
        }
      } else {
        highFpsStreak += 1;
        lowFpsStreak = 0;
        const recoveryTier: QualityTier = isSoftwareGl ? 'balanced' : 'high';
        if (highFpsStreak >= 2 && currentQuality !== recoveryTier) {
          applyQualityTier(recoveryTier);
        }
      }
    };

    let lastOverlayHash = '';
    const syncProjectedOverlays = () => {
      if (disposed) return;
      camera.updateMatrixWorld();
      const exitMarkers: ProjectedExitMarker[] = [];
      const targetsById: Record<string, ProjectedTargetCoord> = {};
      const objectBoxes: ProjectedObjectBox[] = [];

      for (const reg of registrations) {
        _projVec.copy(reg.worldAnchor).project(camera);
        _topProjVec.copy(reg.topWorldAnchor).project(camera);
        const xPct = ((_projVec.x + 1) / 2) * 100;
        const yPct = ((-_projVec.y + 1) / 2) * 100;
        const topYPct = ((-_topProjVec.y + 1) / 2) * 100;
        const inFront = _projVec.z > -1 && _projVec.z < 1;

        targetsById[reg.metadata.id] = { xPct, yPct, topYPct, inFront };

        if (reg.metadata.kind === 'exit') {
          if (inFront && xPct >= 3 && xPct <= 97 && yPct >= 9 && yPct <= 91) {
            exitMarkers.push({
              id: reg.metadata.id,
              name: formatExitDestinationLabel({
                label: reg.metadata.name,
                style: reg.metadata.exitStyle ?? 'path',
              }),
              style: reg.metadata.exitStyle ?? 'path',
              xPct,
              yPct,
              isPlacePortal: Boolean(reg.metadata.targetPlaceId),
            });
          }
        } else if (inFront && xPct >= -12 && xPct <= 112) {
          objectBoxes.push({
            id: reg.metadata.id,
            left: xPct - 6.2,
            right: xPct + 6.2,
            top: Math.min(topYPct - 1.5, yPct - 8.5),
            bottom: Math.max(yPct + 6.5, topYPct + 4),
          });
        }
      }

      const nextHash =
        exitMarkers
          .map((m) => `${m.id}:${m.xPct.toFixed(1)},${m.yPct.toFixed(1)}`)
          .join('|') +
        '#' +
        objectBoxes
          .map((b) => `${b.id}:${b.left.toFixed(1)},${b.top.toFixed(1)}`)
          .join('|') +
        '#' +
        Object.entries(targetsById)
          .map(([id, c]) => `${id}:${c.xPct.toFixed(1)},${c.yPct.toFixed(1)},${c.topYPct.toFixed(1)},${c.inFront ? 1 : 0}`)
          .join('|');

      if (nextHash !== lastOverlayHash) {
        lastOverlayHash = nextHash;
        setOverlaySnapshot({ exitMarkers, targetsById, objectBoxes });
      }
    };

    const updateBillboards = () => {
      scene.updateMatrixWorld(true);
      for (const reg of registrations) {
        if (!reg.billboardTarget) continue;
        reg.billboardTarget.getWorldPosition(_worldPos);
        const yaw = Math.atan2(
          camera.position.x - _worldPos.x,
          camera.position.z - _worldPos.z
        );
        reg.billboardTarget.rotation.y = yaw - reg.group.rotation.y;
      }
      interactiveGroup.updateMatrixWorld(true);
    };

    const scheduleNextFrame = () => {
      if (disposed) return;
      if (animActive) {
        if (isSoftwareGl) {
          if (paceTimeoutId === null) {
            waitSoftwareGpuIdle(() => {
              paceTimeoutId = null;
              if (!disposed && rafId === null) {
                rafId = window.requestAnimationFrame(tick);
              }
            });
          }
        } else if (rafId === null) {
          rafId = window.requestAnimationFrame(tick);
        }
        return;
      }
      if (!isSoftwareGl && animationsEnabledRef.current && currentQuality !== 'low') {
        if (rafId === null) {
          rafId = window.requestAnimationFrame(tick);
        }
      }
    };

    const tick = (now: number) => {
      rafId = null;
      if (disposed) return;

      const dtSeconds = Math.max(0.001, (now - lastFrameMs) / 1000);
      lastFrameMs = now;

      if (!isSoftwareGl && (animActive || animationsEnabledRef.current)) {
        fpsFrameCount += 1;
        const winElapsed = now - fpsWindowStart;
        if (winElapsed >= 1000) {
          const fps = (fpsFrameCount * 1000) / winElapsed;
          fpsFrameCount = 0;
          fpsWindowStart = now;
          evaluateFpsSample(fps);
        }
      }

      if (animActive) {
        const elapsed = now - animStartMs;
        const rawT = Math.min(1, elapsed / animDurationMs);
        const eased = rawT * rawT * (3 - 2 * rawT);

        if (animHasVia) {
          const inv = 1 - eased;
          camera.position.set(
            inv * inv * _camFromPos.x +
              2 * inv * eased * _camViaPos.x +
              eased * eased * _camToPos.x,
            inv * inv * _camFromPos.y +
              2 * inv * eased * _camViaPos.y +
              eased * eased * _camToPos.y,
            inv * inv * _camFromPos.z +
              2 * inv * eased * _camViaPos.z +
              eased * eased * _camToPos.z
          );
          _lookCurrent.set(
            inv * inv * _lookFrom.x +
              2 * inv * eased * _lookVia.x +
              eased * eased * _lookTo.x,
            inv * inv * _lookFrom.y +
              2 * inv * eased * _lookVia.y +
              eased * eased * _lookTo.y,
            inv * inv * _lookFrom.z +
              2 * inv * eased * _lookVia.z +
              eased * eased * _lookTo.z
          );
        } else {
          camera.position.lerpVectors(_camFromPos, _camToPos, eased);
          _lookCurrent.lerpVectors(_lookFrom, _lookTo, eased);
        }
        camera.lookAt(_lookCurrent);
        updateBillboards();
        syncProjectedOverlays();
        needsRender = true;

        if (rawT >= 1) {
          animActive = false;
          animHasVia = false;
          setSettledViewpointKey(animTargetKey);
          setIsTransitioning(false);
          syncProjectedOverlays();
        }
      }

      if (animationsEnabledRef.current && currentQuality !== 'low' && currentDecorController) {
        currentDecorController.update(dtSeconds, (now - animOriginMs) / 1000, currentQuality);
        needsRender = true;
      }

      if (needsRender) {
        needsRender = false;
        renderer.render(scene, camera);
      }

      scheduleNextFrame();
    };

    const requestRender = () => {
      if (disposed) return;
      needsRender = true;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const setAnimationsActive = (enabled: boolean) => {
      currentDecorController?.setAnimationsEnabled(enabled);
      fpsFrameCount = 0;
      fpsWindowStart = performance.now();
      requestRender();
    };

    const syncInteractiveContent = (
      pl: PlaceData,
      vp: ViewpointData,
      collectedIds: string[],
      states: Record<string, ObjectStateId>,
      solvedIds: string[] = solvedObjectIdsRef.current
    ) => {
      const nextShellVariant =
        pl.id === 'sanctuarium_numerorum' && vp.id === 'vp_molo_sanctuarium'
          ? `${pl.id}:dock`
          : `${pl.id}:main`;
      if (lastShellViewpointKey !== nextShellVariant) {
        buildStaticPlaceShell(pl, vp.id, isPlaceCompletedRef.current);
      }

      if (currentShell) {
        const allowedTrees = resolveTreeCount(pl.environmentTheme, vp.maxTrees);
        currentShell.trees.forEach((tree, idx) => {
          tree.visible = idx < allowedTrees;
        });
      }

      const propsKey = `${pl.id}:${vp.id}`;
      if (propsKey !== lastPropsViewpointKey) {
        lastPropsViewpointKey = propsKey;
        disposeGroupResources(exitPathsGroup);
        disposeGroupResources(ambientPropsGroup);
        disposeGroupResources(foregroundGroup);
        const builtPaths = buildViewpointExitPaths(
          pl.id,
          vp.id,
          pl.environmentTheme,
          vp.objects,
          vp.exits
        );
        exitPathsGroup.add(builtPaths.group);

        const builtProps = buildViewpointAmbientProps(
          pl.id,
          vp.id,
          pl.environmentTheme,
          vp.cameraPosition,
          vp.objects,
          vp.exits,
          26
        );
        ambientPropsGroup.add(builtProps.group);

        const builtForeground = buildForegroundDepthLayer(
          pl.id,
          vp.id,
          pl.environmentTheme,
          vp.cameraPosition,
          vp.cameraLookAt,
          vp.objects,
          vp.exits
        );
        foregroundGroup.add(builtForeground.group);

        propExtraMeshes = builtProps.extraDetailMeshes;
        foregroundExtraMeshes = builtForeground.extraDetailMeshes;
        const showExtra = currentQuality !== 'low';
        for (const m of propExtraMeshes) {
          m.visible = showExtra;
        }
        for (const m of foregroundExtraMeshes) {
          m.visible = showExtra;
        }
      }

      disposeGroupResources(interactiveGroup);
      registrations.length = 0;
      hitMeshes.length = 0;

      for (const obj of vp.objects) {
        if (collectedIds.includes(obj.id)) continue;
        const baseState = getObjectState(obj, states);
        const isSolvedObj = solvedIds.includes(obj.id);
        const effectiveState: ObjectStateId =
          isSolvedObj && baseState !== 'open' ? 'active' : baseState;
        const reg = buildInteractiveObject(
          obj,
          pl.environmentTheme,
          availableSprites,
          requestRender,
          effectiveState,
          maxAnisotropy,
          spriteTextureCache,
          pl.id,
          isSpriteManifestSettled()
        );
        if (isSolvedObj) {
          reg.group.userData.isSolvedObject = true;
        }
        interactiveGroup.add(reg.group);
        registrations.push(reg);
        hitMeshes.push(...reg.hitMeshes);
      }

      for (const exit of vp.exits) {
        const reg = buildInteractiveExit(exit, pl.environmentTheme, pl.id);
        interactiveGroup.add(reg.group);
        registrations.push(reg);
        hitMeshes.push(...reg.hitMeshes);
      }

      updateBillboards();
      syncProjectedOverlays();
      requestRender();
    };

    const transitionTo = (
      pl: PlaceData,
      vp: ViewpointData,
      animate: boolean,
      viaExitPos?: Vec3Tuple | null
    ) => {
      animTargetKey = `${pl.id}:${vp.id}`;
      if (!animate) {
        camera.position.set(vp.cameraPosition[0], vp.cameraPosition[1], vp.cameraPosition[2]);
        _lookCurrent.set(vp.cameraLookAt[0], vp.cameraLookAt[1], vp.cameraLookAt[2]);
        camera.lookAt(_lookCurrent);
        updateBillboards();
        syncProjectedOverlays();
        animActive = false;
        animHasVia = false;
        setSettledViewpointKey(animTargetKey);
        setIsTransitioning(false);
        requestRender();
        return;
      }

      _camFromPos.copy(camera.position);
      _camToPos.set(vp.cameraPosition[0], vp.cameraPosition[1], vp.cameraPosition[2]);
      _lookFrom.copy(_lookCurrent);
      _lookTo.set(vp.cameraLookAt[0], vp.cameraLookAt[1], vp.cameraLookAt[2]);
      if (viaExitPos) {
        _camViaPos.set(
          (_camFromPos.x + viaExitPos[0] * 1.15) * 0.5,
          Math.max(2.1, viaExitPos[1] + 2.0),
          (_camFromPos.z + viaExitPos[2] * 1.15) * 0.5
        );
        _lookVia.set(viaExitPos[0], viaExitPos[1] + 1.25, viaExitPos[2]);
        animHasVia = true;
      } else {
        animHasVia = false;
      }
      animDurationMs = TRANSITION_DURATION_MS;
      animStartMs = performance.now();
      animActive = true;
      setIsTransitioning(true);
      requestRender();
    };

    const approachExit = (exitPos: Vec3Tuple) => {
      _camFromPos.copy(camera.position);
      _camToPos.set(
        camera.position.x + (exitPos[0] - camera.position.x) * 0.58,
        Math.max(1.85, exitPos[1] + 1.85),
        camera.position.z + (exitPos[2] - camera.position.z) * 0.58
      );
      _lookFrom.copy(_lookCurrent);
      _lookTo.set(exitPos[0], exitPos[1] + 1.25, exitPos[2]);
      animHasVia = false;
      animDurationMs = 260;
      animStartMs = performance.now();
      animActive = true;
      setIsTransitioning(true);
      requestRender();
    };

    let currentHoveredId: string | null = null;
    const applyHoverVisual = (hoverId: string | null) => {
      if (currentHoveredId === hoverId) return;
      currentHoveredId = hoverId;

      for (const reg of registrations) {
        const isHover = reg.metadata.id === hoverId;
        if (reg.hoverArrowTarget) {
          reg.hoverArrowTarget.visible = isHover;
        }
        reg.emissiveMaterials.forEach((mat, idx) => {
          const base = reg.baseEmissives[idx] ?? 0;
          if (isHover) {
            if (mat.emissive.getHex() === 0x000000) {
              mat.emissive.setHex(0x38bdf8);
            }
            mat.emissiveIntensity = Math.max(0.35, base + 0.45);
          } else {
            mat.emissiveIntensity = base;
            if (base === 0) {
              mat.emissive.setHex(0x000000);
            }
          }
        });
      }

      renderer.domElement.style.cursor = hoverId ? 'pointer' : 'default';
      requestRender();
    };

    const lookAtExit = (vp: ViewpointData, exitPos: Vec3Tuple) => {
      const dx = vp.cameraPosition[0] - exitPos[0];
      const dz = vp.cameraPosition[2] - exitPos[2];
      const dist = Math.hypot(dx, dz) || 1;
      const desiredDist = Math.max(5.8, Math.min(dist, 9.2));
      const idealCamX = exitPos[0] + (dx / dist) * desiredDist;
      const idealCamZ = exitPos[2] + (dz / dist) * desiredDist;
      const idealCamY = Math.max(2.6, Math.min(4.2, vp.cameraPosition[1]));

      _camFromPos.copy(camera.position);
      _camToPos.set(idealCamX, idealCamY, idealCamZ);
      _lookFrom.copy(_lookCurrent);
      _lookTo.set(exitPos[0], exitPos[1] + 1.15, exitPos[2]);
      animHasVia = false;
      animDurationMs = 460;
      animTargetKey = `${placeRef.current.id}:${vp.id}`;
      animStartMs = performance.now();
      animActive = true;
      setIsTransitioning(true);
      touchPreviewExitIdRef.current = null;
      setTouchPreviewExitId(null);
      applyHoverVisual(null);
      setHoveredTarget(null);
      requestRender();
    };

    const computeSurfacePose = (vp: ViewpointData, obj: SceneObjectData) => {
      const objX = obj.position[0];
      const objY = obj.position[1];
      const objZ = obj.position[2];
      const anchorY = obj.meshVariant === 'pickup_item' ? 1.15 : 1.62;
      let dx = vp.cameraPosition[0] - objX;
      let dz = vp.cameraPosition[2] - objZ;
      const horizLen = Math.hypot(dx, dz) || 1;
      dx /= horizLen;
      dz /= horizLen;
      const surfX = objX + dx * 1.42;
      const surfY = objY + anchorY;
      const surfZ = objZ + dz * 1.42;
      const camDist = 2.68;
      const camPos = new THREE.Vector3(
        surfX + dx * camDist,
        surfY + 0.06,
        surfZ + dz * camDist
      );
      const lookPos = new THREE.Vector3(surfX, surfY, surfZ);
      return { surfPos: new THREE.Vector3(surfX, surfY, surfZ), camPos, lookPos };
    };

    const disposeInWorldSurface = () => {
      if (currentInWorldSurface) {
        currentInWorldSurface.dispose();
        currentInWorldSurface = null;
      }
      inWorldSurfaceGroup.clear();
    };

    const syncInWorldSurface = (
      payload: InWorldGamePayload | null,
      vp: ViewpointData,
      obj: SceneObjectData | null
    ) => {
      disposeInWorldSurface();
      if (!payload || !obj) {
        requestRender();
        return;
      }
      const built = buildInWorldGameSurface(payload, maxAnisotropy);
      const pose = computeSurfacePose(vp, obj);
      built.group.position.copy(pose.surfPos);
      built.group.lookAt(pose.camPos);
      inWorldSurfaceGroup.add(built.group);
      currentInWorldSurface = built;
      inWorldSurfaceGroup.updateMatrixWorld(true);
      requestRender();
    };

    const focusOnObject = (vp: ViewpointData, obj: SceneObjectData | null) => {
      _camFromPos.copy(camera.position);
      _lookFrom.copy(_lookCurrent);
      animHasVia = false;
      animDurationMs = TRANSITION_DURATION_MS;
      animTargetKey = `${placeRef.current.id}:${vp.id}`;

      if (obj) {
        const pose = computeSurfacePose(vp, obj);
        _camToPos.copy(pose.camPos);
        _lookTo.copy(pose.lookPos);
      } else {
        _camToPos.set(vp.cameraPosition[0], vp.cameraPosition[1], vp.cameraPosition[2]);
        _lookTo.set(vp.cameraLookAt[0], vp.cameraLookAt[1], vp.cameraLookAt[2]);
      }

      animStartMs = performance.now();
      animActive = true;
      setIsTransitioning(true);
      setHoveredTarget(null);
      applyHoverVisual(null);
      requestRender();
    };

    const buildStaticPlaceShell = (pl: PlaceData, vpId: string, completed: boolean) => {
      disposeGroupResources(placeStaticGroup);
      lastShellViewpointKey =
        pl.id === 'sanctuarium_numerorum' && vpId === 'vp_molo_sanctuarium'
          ? `${pl.id}:dock`
          : `${pl.id}:main`;

      const maxTreesAtPlaceStart = pl.viewpoints.reduce(
        (max, item) => Math.max(max, item.maxTrees ?? 12),
        0
      );
      const shell = buildEnvironmentShell(pl.environmentTheme, {
        maxTrees: maxTreesAtPlaceStart,
        seed: pl.id,
        placeId: pl.id,
        viewpointId: vpId,
        maxAnisotropy,
        isCompleted: completed,
      });
      currentShell = shell;
      scene.background = new THREE.Color(shell.skyColor);
      scene.fog = new THREE.FogExp2(shell.fogColor, shell.fogDensity);
      placeStaticGroup.add(shell.group);

      landmarkAnchorVec.set(
        shell.landmarkAnchor[0],
        shell.landmarkAnchor[1],
        shell.landmarkAnchor[2]
      );

      const atm = shell.atmosphereConfig;
      const hemiLight = new THREE.HemisphereLight(
        atm.hemiSkyColor,
        atm.hemiGroundColor,
        atm.hemiIntensity
      );
      placeStaticGroup.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(atm.sunColor, atm.sunIntensity);
      keyLight.position.set(atm.sunPosition[0], atm.sunPosition[1], atm.sunPosition[2]);
      keyLight.castShadow = !isSoftwareGl && currentQuality !== 'low';
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 72;
      keyLight.shadow.camera.left = -26;
      keyLight.shadow.camera.right = 26;
      keyLight.shadow.camera.top = 26;
      keyLight.shadow.camera.bottom = -26;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.022;
      keyLight.shadow.radius = 2.8;
      currentKeyLight = keyLight;
      placeStaticGroup.add(keyLight);

      const rimLight = new THREE.DirectionalLight(
        atm.isOutdoorWarm ? 0xbae6fd : 0xc7d2fe,
        0.4
      );
      rimLight.position.set(-16, 6.5, -16);
      placeStaticGroup.add(rimLight);

      const decorAnim = buildDecorativeAnimations(pl.environmentTheme, pl.id, pl.id);
      placeStaticGroup.add(decorAnim.group);
      currentDecorController = decorAnim.controller;
      currentDecorController.setAnimationsEnabled(animationsEnabledRef.current);

      applyQualityTier(currentQuality);
    };

    const refreshCompletionVisuals = (pl: PlaceData, vp: ViewpointData, completed: boolean) => {
      buildStaticPlaceShell(pl, vp.id, completed);
      requestRender();
    };

    const loadPlace = (
      pl: PlaceData,
      vp: ViewpointData,
      collectedIds: string[],
      states: Record<string, ObjectStateId>
    ) => {
      if (paceTimeoutId !== null) {
        window.clearTimeout(paceTimeoutId);
        paceTimeoutId = null;
      }
      animActive = false;
      animHasVia = false;
      lastPropsViewpointKey = '';
      propExtraMeshes = [];
      foregroundExtraMeshes = [];
      disposeInWorldSurface();

      buildStaticPlaceShell(pl, vp.id, isPlaceCompletedRef.current);
      syncInteractiveContent(pl, vp, collectedIds, states, solvedObjectIdsRef.current);
      transitionTo(pl, vp, false);
      touchPreviewExitIdRef.current = null;
      setTouchPreviewExitId(null);
      applyHoverVisual(null);
      setHoveredTarget(null);
    };

    const hoverTargetById = (id: string | null) => {
      if (!id) {
        applyHoverVisual(null);
        setHoveredTarget(null);
        return;
      }
      const reg = registrations.find((r) => r.metadata.id === id);
      if (!reg) return;
      applyHoverVisual(reg.metadata.id);
      setHoveredTarget(reg.metadata);
    };

    const activateExitById = (exitId: string) => {
      const foundExit = viewpointRef.current.exits.find((ex) => ex.id === exitId);
      touchPreviewExitIdRef.current = null;
      suppressNextExitNavRef.current = null;
      setTouchPreviewExitId(null);
      applyHoverVisual(null);
      setHoveredTarget(null);
      if (foundExit) {
        onSelectExitRef.current({
          id: foundExit.id,
          label: foundExit.label,
          description: foundExit.description,
          style: foundExit.style,
          position: foundExit.position,
          targetPlaceId: foundExit.targetPlaceId,
          targetViewpointId: foundExit.targetViewpointId,
          requiresStoryFlag: foundExit.requiresStoryFlag,
          lockedHint: foundExit.lockedHint,
        });
      }
    };

    engineRef.current = {
      loadPlace,
      refreshCompletionVisuals,
      transitionTo,
      focusOnObject,
      syncInWorldSurface,
      approachExit,
      lookAtExit,
      hoverTargetById,
      activateExitById,
      setAnimationsActive,
      syncInteractiveContent,
    };

    // Caricamento iniziale del luogo corrente con manifest condiviso
    prevPlaceIdRef.current = placeRef.current.id;
    prevViewpointIdRef.current = viewpointRef.current.id;
    prevPlaceCompletedRef.current = isPlaceCompletedRef.current;
    loadPlace(placeRef.current, viewpointRef.current, collectedRef.current, statesRef.current);

    if (!isSpriteManifestSettled()) {
      ensureSpriteManifestLoaded().then(() => {
        if (disposed || !engineRef.current) return;
        engineRef.current.syncInteractiveContent(
          placeRef.current,
          viewpointRef.current,
          collectedRef.current,
          statesRef.current
        );
      });
    }

    const updatePointerNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      return true;
    };

    const pickInteraction = (clientX: number, clientY: number): InteractionMetadata | null => {
      if (!updatePointerNdc(clientX, clientY)) return null;
      camera.updateMatrixWorld();
      interactiveGroup.updateMatrixWorld(true);
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObjects(hitMeshes, false);
      if (hits.length === 0) return null;
      const meta = hits[0].object.userData?.interaction as InteractionMetadata | undefined;
      return meta ?? null;
    };

    const pickInWorldControl = (clientX: number, clientY: number): InWorldControlDef | null => {
      if (!currentInWorldSurface) return null;
      if (!updatePointerNdc(clientX, clientY)) return null;
      camera.updateMatrixWorld();
      inWorldSurfaceGroup.updateMatrixWorld(true);
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObjects(currentInWorldSurface.hitMeshes, false);
      if (hits.length === 0) return null;
      return (hits[0].object.userData?.inWorldControl as InWorldControlDef | undefined) ?? null;
    };

    let lastHoverCheck = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (focusedObjectRef.current) {
        if (currentInWorldSurface && e.pointerType === 'mouse') {
          const ctrl = pickInWorldControl(e.clientX, e.clientY);
          currentInWorldSurface.setHoveredControl(ctrl?.id ?? null);
          renderer.domElement.style.cursor = ctrl ? 'pointer' : 'default';
          requestRender();
        }
        return;
      }
      if (e.pointerType !== 'mouse') return;
      const now = performance.now();
      if (now - lastHoverCheck < 45) return;
      lastHoverCheck = now;

      const meta = pickInteraction(e.clientX, e.clientY);
      touchPreviewExitIdRef.current = null;
      setTouchPreviewExitId(null);
      applyHoverVisual(meta ? meta.id : null);
      setHoveredTarget(meta);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (focusedObjectRef.current) {
        if (currentInWorldSurface) {
          const ctrl = pickInWorldControl(e.clientX, e.clientY);
          if (ctrl) {
            currentInWorldSurface.setHoveredControl(ctrl.id);
            requestRender();
          }
        }
        return;
      }
      if (e.pointerType === 'mouse') return;
      const meta = pickInteraction(e.clientX, e.clientY);
      if (!meta) {
        touchPreviewExitIdRef.current = null;
        suppressNextExitNavRef.current = null;
        setTouchPreviewExitId(null);
        applyHoverVisual(null);
        setHoveredTarget(null);
        return;
      }
      if (meta.kind === 'exit') {
        if (touchPreviewExitIdRef.current !== meta.id) {
          touchPreviewExitIdRef.current = meta.id;
          suppressNextExitNavRef.current = meta.id;
          setTouchPreviewExitId(meta.id);
        } else {
          suppressNextExitNavRef.current = null;
        }
      } else {
        touchPreviewExitIdRef.current = null;
        suppressNextExitNavRef.current = null;
        setTouchPreviewExitId(null);
      }
      applyHoverVisual(meta.id);
      setHoveredTarget(meta);
    };

    const onPointerLeave = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const related = e.relatedTarget as HTMLElement | null;
      if (related && related.closest('[data-exit-marker-overlay="true"]')) {
        return;
      }
      applyHoverVisual(null);
      setHoveredTarget(null);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (focusedObjectRef.current) {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        const ctrl = pickInWorldControl(e.clientX, e.clientY);
        if (ctrl) {
          currentInWorldSurface?.setHoveredControl(null);
          onInWorldControlRef.current?.(ctrl.id);
          requestRender();
        }
        return;
      }
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const meta = pickInteraction(e.clientX, e.clientY);
      if (!meta) {
        if (e.pointerType !== 'mouse') {
          touchPreviewExitIdRef.current = null;
          suppressNextExitNavRef.current = null;
          setTouchPreviewExitId(null);
          applyHoverVisual(null);
          setHoveredTarget(null);
        }
        return;
      }

      if (meta.kind === 'object') {
        const foundObj = viewpointRef.current.objects.find((o) => o.id === meta.id);
        if (foundObj) {
          onSelectObjectRef.current(foundObj);
        }
      } else if (meta.kind === 'exit' && meta.targetViewpointId) {
        if (e.pointerType !== 'mouse' && suppressNextExitNavRef.current === meta.id) {
          suppressNextExitNavRef.current = null;
          return;
        }
        activateExitById(meta.id);
      }
    };

    const canvas = renderer.domElement;
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointercancel', onPointerLeave);
    canvas.addEventListener('pointerup', onPointerUp);

    const win = window as unknown as {
      __TERRARKANA_SCENE_HELPER__?: {
        getProjectedTargets: () => Array<{
          id: string;
          kind: 'object' | 'exit';
          name: string;
          exitStyle?: ExitStyle;
          targetPlaceId?: string;
          targetViewpointId?: string;
          clientX: number;
          clientY: number;
        }>;
        isExitArrowVisible: (exitId: string) => boolean;
        getCameraPosition: () => Vec3Tuple;
        getCameraLookAt: () => Vec3Tuple;
        getFocusedObjectId: () => string | null;
        getSceneStats: () => {
          visibleTrees: number;
          ambientPropCount: number;
          foregroundCount: number;
          shadowsEnabled: boolean;
          measuredFps: number;
          qualityTier: QualityTier;
          animationsEnabled: boolean;
          directionalShadowConfigured: boolean;
          shadowCastMeshCount: number;
          contactShadowCount: number;
          aoPatchCount: number;
          totalExtraDetailCount: number;
          visibleExtraDetailCount: number;
        };
        reportFpsSampleForTest?: (fps: number) => void;
        getInWorldSurfaceActive: () => boolean;
        getInWorldControls: () => Array<{
          id: string;
          kind: string;
          label: string;
          value?: string;
          clientX: number;
          clientY: number;
        }>;
        hasSanctuariumPierWater: () => boolean;
        isObjectSolvedVisual: (objectId: string) => boolean;
        getPlaceVisualStatus: () => {
          placeId: string;
          layoutKind: string;
          landmarkName: string;
          landmarkInView: boolean;
          landmarkNdc: Vec3Tuple;
          skyHex: string;
          groundHex: string;
          isPlaceCompleted: boolean;
          completionEffectLabel: string;
        };
      };
    };

    win.__TERRARKANA_SCENE_HELPER__ = {
      getProjectedTargets: () => {
        const rect = canvas.getBoundingClientRect();
        camera.updateMatrixWorld();
        return registrations.map((reg) => {
          _projVec.copy(reg.worldAnchor).project(camera);
          return {
            id: reg.metadata.id,
            kind: reg.metadata.kind,
            name: reg.metadata.name,
            exitStyle: reg.metadata.exitStyle,
            targetPlaceId: reg.metadata.targetPlaceId,
            targetViewpointId: reg.metadata.targetViewpointId,
            clientX: rect.left + ((_projVec.x + 1) / 2) * rect.width,
            clientY: rect.top + ((-_projVec.y + 1) / 2) * rect.height,
          };
        });
      },
      isExitArrowVisible: (exitId: string) => {
        const reg = registrations.find((r) => r.metadata.id === exitId);
        return Boolean(reg?.hoverArrowTarget?.visible);
      },
      getCameraPosition: () => [camera.position.x, camera.position.y, camera.position.z],
      getCameraLookAt: () => [_lookCurrent.x, _lookCurrent.y, _lookCurrent.z],
      getFocusedObjectId: () => focusedObjectRef.current?.id ?? null,
      getSceneStats: () => {
        let shadowCastMeshCount = 0;
        let contactShadowCount = 0;
        let aoPatchCount = 0;
        scene.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (!mesh.isMesh) return;
          // Salta nodi dentro gruppi nascosti o invisibili
          let cur: THREE.Object3D | null = mesh;
          while (cur) {
            if (!cur.visible) return;
            cur = cur.parent;
          }
          if (mesh.castShadow && !mesh.userData.noShadowCast) {
            shadowCastMeshCount += 1;
          }
          if (mesh.userData.isContactShadow || mesh.name.endsWith('_contact_shadow')) {
            contactShadowCount += 1;
          }
          if (mesh.userData.isAo) {
            aoPatchCount += 1;
          }
        });
        const allExtra = [
          ...(currentShell?.extraDetailMeshes ?? []),
          ...propExtraMeshes,
          ...foregroundExtraMeshes,
        ];
        const visibleExtraDetailCount = allExtra.filter((m) => m.visible).length;

        return {
          visibleTrees: currentShell ? currentShell.trees.filter((t) => t.visible).length : 0,
          ambientPropCount: ambientPropsGroup.children.reduce(
            (acc, g) => acc + g.children.length,
            0
          ),
          foregroundCount: foregroundGroup.children.reduce(
            (acc, g) => acc + g.children.length,
            0
          ),
          shadowsEnabled: renderer.shadowMap.enabled,
          measuredFps: lastMeasuredFps,
          qualityTier: currentQuality,
          animationsEnabled: animationsEnabledRef.current,
          directionalShadowConfigured: Boolean(
            currentKeyLight &&
              currentKeyLight.shadow.mapSize.x >= 2048 &&
              renderer.shadowMap.type === THREE.PCFSoftShadowMap
          ),
          shadowCastMeshCount,
          contactShadowCount,
          aoPatchCount,
          totalExtraDetailCount: allExtra.length,
          visibleExtraDetailCount,
        };
      },
      reportFpsSampleForTest: (fps: number) => {
        evaluateFpsSample(fps);
        requestRender();
      },
      getInWorldSurfaceActive: () => Boolean(currentInWorldSurface),
      getInWorldControls: () => {
        if (!currentInWorldSurface) return [];
        const rect = canvas.getBoundingClientRect();
        camera.updateMatrixWorld();
        inWorldSurfaceGroup.updateMatrixWorld(true);
        const worldPt = new THREE.Vector3();
        return currentInWorldSurface.controls.map((ctrl) => {
          worldPt.copy(ctrl.localAnchor).applyMatrix4(currentInWorldSurface!.group.matrixWorld);
          _projVec.copy(worldPt).project(camera);
          return {
            id: ctrl.def.id,
            kind: ctrl.def.kind,
            label: ctrl.def.label,
            value: ctrl.def.value,
            clientX: rect.left + ((_projVec.x + 1) / 2) * rect.width,
            clientY: rect.top + ((-_projVec.y + 1) / 2) * rect.height,
          };
        });
      },
      hasSanctuariumPierWater: () => {
        let found = false;
        placeStaticGroup.traverse((obj) => {
          if (obj.name === 'sanctuarium_pier_water') found = true;
        });
        return found;
      },
      isObjectSolvedVisual: (objectId: string) => {
        const reg = registrations.find((r) => r.metadata.id === objectId);
        return Boolean(reg?.group.userData?.isSolvedObject);
      },
      getPlaceVisualStatus: () => {
        camera.updateMatrixWorld();
        _projVec.copy(landmarkAnchorVec).project(camera);
        const inView =
          Math.abs(_projVec.x) <= 0.92 &&
          Math.abs(_projVec.y) <= 0.92 &&
          _projVec.z > -1 &&
          _projVec.z < 1;
        return {
          placeId: placeRef.current.id,
          layoutKind: currentShell?.layoutKind ?? 'temple_sanctuary',
          landmarkName: currentShell?.landmarkName ?? placeRef.current.name,
          landmarkInView: inView,
          landmarkNdc: [_projVec.x, _projVec.y, _projVec.z],
          skyHex: `#${(currentShell?.skyColor ?? 0).toString(16).padStart(6, '0')}`,
          groundHex: `#${(currentShell?.groundColor ?? 0).toString(16).padStart(6, '0')}`,
          isPlaceCompleted: Boolean(isPlaceCompletedRef.current),
          completionEffectLabel: completionEffectLabelRef.current ?? '',
        };
      },
    };

    return () => {
      disposed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (paceTimeoutId !== null) window.clearTimeout(paceTimeoutId);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointercancel', onPointerLeave);
      canvas.removeEventListener('pointerup', onPointerUp);
      delete win.__TERRARKANA_SCENE_HELPER__;

      disposeInWorldSurface();
      disposeGroupResources(interactiveGroup);
      disposeGroupResources(foregroundGroup);
      disposeGroupResources(ambientPropsGroup);
      disposeGroupResources(exitPathsGroup);
      disposeGroupResources(placeStaticGroup);
      for (const tex of spriteTextureCache.values()) {
        tex.dispose();
      }
      spriteTextureCache.clear();
      envTarget.dispose();
      renderer.dispose();
      engineRef.current = null;
      setHoveredTarget(null);
    };
  }, []);

  const skipNextSyncRef = useRef<boolean>(false);

  // Cambio luogo senza distruggere il contesto WebGL o rigenerare RoomEnvironment
  useEffect(() => {
    if (!engineRef.current) return;
    if (prevPlaceIdRef.current === place.id) {
      skipNextSyncRef.current = true;
      return;
    }
    prevPlaceIdRef.current = place.id;
    prevViewpointIdRef.current = viewpoint.id;
    prevFocusedObjectIdRef.current = null;
    prevPlaceCompletedRef.current = isPlaceCompleted;
    skipNextSyncRef.current = true;
    engineRef.current.loadPlace(place, viewpoint, collectedObjectIds, objectStates);
  }, [place.id]);

  // Rigenera l'architettura della scena quando il luogo viene appena completato
  useEffect(() => {
    if (!engineRef.current) return;
    if (prevPlaceIdRef.current !== place.id) return;
    if (prevPlaceCompletedRef.current === isPlaceCompleted) return;
    prevPlaceCompletedRef.current = isPlaceCompleted;
    engineRef.current.refreshCompletionVisuals(place, viewpoint, isPlaceCompleted);
  }, [place, viewpoint, isPlaceCompleted]);

  // Transizione di ~0,5 s al cambio punto di vista e sincronizzazione oggetti
  useEffect(() => {
    if (!engineRef.current) return;
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }
    if (prevPlaceIdRef.current !== place.id) return;
    const viewpointChanged = prevViewpointIdRef.current !== viewpoint.id;
    prevViewpointIdRef.current = viewpoint.id;
    if (viewpointChanged) {
      prevFocusedObjectIdRef.current = null;
    }
    engineRef.current.syncInteractiveContent(
      place,
      viewpoint,
      collectedObjectIds,
      objectStates,
      solvedObjectIds
    );
    if (viewpointChanged) {
      engineRef.current.transitionTo(place, viewpoint, true, viewpointExitPosRef.current);
    }
  }, [place, viewpoint, collectedObjectIds, objectStates, solvedObjectIds]);

  // Avvicinamento camera di 0,5 s sulla superficie dell'oggetto di gioco e ritorno al punto di vista
  useEffect(() => {
    if (!engineRef.current) return;
    const nextId = focusedObject?.id ?? null;
    if (prevFocusedObjectIdRef.current === nextId) return;
    prevFocusedObjectIdRef.current = nextId;
    engineRef.current.focusOnObject(viewpointRef.current, focusedObject);
  }, [focusedObject?.id]);

  // Sincronizzazione superficie 3D diegetica montata direttamente sull'oggetto di gioco
  useEffect(() => {
    if (!engineRef.current) return;
    engineRef.current.syncInWorldSurface(inWorldPayload, viewpointRef.current, focusedObject);
  }, [inWorldPayload, focusedObject]);

  // Movimento camera verso l'uscita quando si parte verso un altro luogo
  useEffect(() => {
    if (!exitApproach || !engineRef.current) return;
    engineRef.current.approachExit(exitApproach.position);
  }, [exitApproach]);

  // Sposta e orienta la camera verso l'uscita selezionata dal Diario ("Uscite da qui")
  useEffect(() => {
    if (!lookAtExitTarget || !engineRef.current) return;
    engineRef.current.lookAtExit(viewpointRef.current, lookAtExitTarget.position);
  }, [lookAtExitTarget]);

  // Aggiorna l'attivazione delle animazioni ambientali dal menu senza ricostruire la scena
  useEffect(() => {
    engineRef.current?.setAnimationsActive(animationsEnabled);
  }, [animationsEnabled]);

  const effectiveTransitioning = isTransitioning || settledViewpointKey !== currentViewpointKey;

  const hoverPlacement = useMemo<ProjectedHoverPlacement | null>(() => {
    if (!hoveredTarget || focusedObject) return null;
    const coord = overlaySnapshot.targetsById[hoveredTarget.id];
    const displayText =
      hoveredTarget.kind === 'exit'
        ? formatExitDestinationLabel({
            label: hoveredTarget.name,
            style: hoveredTarget.exitStyle ?? 'path',
          })
        : hoveredTarget.name;

    if (!coord || !coord.inFront) {
      return { xPct: 50, yPct: 16, placeAbove: false, compact: false };
    }

    const buildPlacement = (compact: boolean): ProjectedHoverPlacement & { overlap: number } => {
      const estW = compact
        ? Math.min(23, Math.max(10, displayText.length * 0.8 + 4.8))
        : Math.min(29, Math.max(12, displayText.length * 0.96 + 5.8));
      const estH = compact ? 5.2 : 6.4;
      const halfW = estW / 2;
      const clampedX = Math.max(halfW + 2.5, Math.min(100 - halfW - 2.5, coord.xPct));

      const evalCandidate = (topEdge: number, placeAbove: boolean) => {
        const clampedTop = Math.max(10.5, Math.min(82 - estH, topEdge));
        const box = {
          left: clampedX - halfW,
          right: clampedX + halfW,
          top: clampedTop,
          bottom: clampedTop + estH,
        };
        let overlap = 0;
        for (const objBox of overlaySnapshot.objectBoxes) {
          if (objBox.id === hoveredTarget.id) continue;
          overlap += rectOverlapArea(box, objBox);
        }
        return {
          xPct: clampedX,
          yPct: placeAbove ? clampedTop + estH : clampedTop,
          placeAbove,
          compact,
          overlap,
        };
      };

      const aboveBase = Math.min(coord.yPct - 4.2, coord.topYPct - 0.8) - estH;
      const aboveCandidate = evalCandidate(aboveBase, true);
      const belowCandidate = evalCandidate(coord.yPct + 3.8, false);

      if (hoveredTarget.kind === 'exit') {
        if (belowCandidate.overlap === 0 && coord.yPct + 3.8 + estH <= 81) {
          return belowCandidate;
        }
        if (aboveCandidate.overlap <= belowCandidate.overlap) {
          return aboveCandidate;
        }
        return belowCandidate;
      }

      return aboveCandidate.overlap <= belowCandidate.overlap ? aboveCandidate : belowCandidate;
    };

    const normal = buildPlacement(false);
    if (normal.overlap <= 0.1) {
      return normal;
    }
    const compact = buildPlacement(true);
    return compact.overlap <= normal.overlap ? compact : normal;
  }, [hoveredTarget, focusedObject, overlaySnapshot]);

  const hoveredLabelText = hoveredTarget
    ? hoveredTarget.kind === 'exit'
      ? formatExitDestinationLabel({
          label: hoveredTarget.name,
          style: hoveredTarget.exitStyle ?? 'path',
        })
      : hoveredTarget.name
    : '';

  return (
    <div
      className="relative w-full h-full overflow-hidden"
      data-testid="terrarkana-3d-scene"
      data-place-id={place.id}
      data-viewpoint-id={viewpoint.id}
      data-focused-object={focusedObject?.id ?? ''}
      data-transitioning={effectiveTransitioning ? 'true' : 'false'}
    >
      <div
        ref={hostRef}
        className="terrarkana-three-host w-full h-full"
        aria-label={`Scena 3D di ${place.name} - ${viewpoint.name}`}
      />

      {/* Penombra perimetrale leggera quando la camera si avvicina a un oggetto di gioco (lascia nitidi l'oggetto 3D e il luogo) */}
      {focusedObject && (
        <div
          aria-hidden="true"
          data-testid="scene-penumbra-vignette"
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(ellipse 68% 66% at 50% 50%, rgba(2, 6, 23, 0.0) 0%, rgba(2, 6, 23, 0.24) 70%, rgba(2, 6, 23, 0.56) 100%)',
          }}
        />
      )}

      {/* Icone discrete ancorate alla posizione 3D delle uscite in vista (nessuna etichetta fissa visibile) */}
      {!focusedObject && !effectiveTransitioning && overlaySnapshot.exitMarkers.map((marker) => {
        const isHovered = hoveredTarget?.id === marker.id;
        return (
          <button
            key={marker.id}
            type="button"
            data-exit-marker-overlay="true"
            data-testid={`exit-marker-${marker.id}`}
            aria-label={marker.name}
            style={{
              left: `${marker.xPct}%`,
              top: `${marker.yPct}%`,
            }}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'mouse') return;
              engineRef.current?.hoverTargetById(marker.id);
            }}
            onPointerMove={(e) => {
              if (e.pointerType !== 'mouse') return;
              if (hoveredTarget?.id !== marker.id) {
                engineRef.current?.hoverTargetById(marker.id);
              }
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'mouse') return;
              engineRef.current?.hoverTargetById(null);
            }}
            onPointerDown={(e) => {
              if (e.pointerType === 'mouse') return;
              e.stopPropagation();
              if (touchPreviewExitIdRef.current !== marker.id) {
                touchPreviewExitIdRef.current = marker.id;
                suppressNextExitNavRef.current = marker.id;
                setTouchPreviewExitId(marker.id);
                engineRef.current?.hoverTargetById(marker.id);
              } else {
                suppressNextExitNavRef.current = null;
              }
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (suppressNextExitNavRef.current === marker.id) {
                suppressNextExitNavRef.current = null;
                return;
              }
              engineRef.current?.activateExitById(marker.id);
            }}
            className={`absolute z-15 -translate-x-1/2 -translate-y-1/2 w-[4.4cqh] h-[4.4cqh] rounded-full flex items-center justify-center border shadow-md cursor-pointer transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-amber-400 ${
              isHovered
                ? 'scale-110 bg-amber-500 text-slate-950 border-amber-200'
                : marker.isPlacePortal
                ? 'bg-slate-950/80 text-sky-300 border-sky-300/65 hover:scale-105'
                : 'bg-slate-950/80 text-amber-300 border-amber-300/65 hover:scale-105'
            }`}
          >
            <ExitStyleIcon style={marker.style} className="w-[2.2cqh] h-[2.2cqh]" />
          </button>
        );
      })}

      {/* Unica etichetta ancorata in 3D al passaggio del mouse o al tocco su smartphone */}
      {hoveredTarget && hoverPlacement && !focusedObject && (
        <div
          data-testid="hover-label"
          data-compact={hoverPlacement.compact ? 'true' : 'false'}
          data-placement={hoverPlacement.placeAbove ? 'above' : 'below'}
          style={{
            left: `${hoverPlacement.xPct}%`,
            top: `${hoverPlacement.yPct}%`,
            transform: hoverPlacement.placeAbove ? 'translate(-50%, -100%)' : 'translate(-50%, 0)',
          }}
          onClick={
            hoveredTarget.kind === 'exit' && touchPreviewExitId === hoveredTarget.id
              ? () => engineRef.current?.activateExitById(hoveredTarget.id)
              : undefined
          }
          className={`absolute z-25 rounded-[1.0cqh] bg-slate-950/94 border border-amber-400/80 text-slate-50 font-semibold shadow-2xl flex items-center gap-[0.55cqw] whitespace-nowrap ${
            hoveredTarget.kind === 'exit' && touchPreviewExitId === hoveredTarget.id
              ? 'pointer-events-auto cursor-pointer'
              : 'pointer-events-none'
          } ${
            hoverPlacement.compact
              ? 'px-[0.95cqw] py-[0.5cqh] text-[2.65cqh]'
              : 'px-[1.2cqw] py-[0.72cqh] text-[3.0cqh]'
          }`}
        >
          {hoveredTarget.kind === 'exit' ? (
            <>
              <span
                data-testid="hover-exit-arrow"
                className="inline-flex items-center shrink-0 text-amber-300"
              >
                <ExitStyleIcon
                  style={hoveredTarget.exitStyle ?? 'path'}
                  className={hoverPlacement.compact ? 'w-[2.4cqh] h-[2.4cqh]' : 'w-[2.7cqh] h-[2.7cqh]'}
                />
              </span>
              <span>{hoveredLabelText}</span>
              {touchPreviewExitId === hoveredTarget.id && (
                <ChevronRight
                  className="w-[2.2cqh] h-[2.2cqh] text-amber-300 shrink-0"
                  aria-hidden="true"
                />
              )}
            </>
          ) : (
            <span>{hoveredLabelText}</span>
          )}
        </div>
      )}
    </div>
  );
};
