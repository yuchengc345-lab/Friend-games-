import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { Player, PlayerPose, PublicRoom, TelevisionProjection } from "../../shared/types";
import { distance2d, SEAT_TRANSFORMS, clampPose } from "./lobbyTypes";
import { joystickInput, movementFromKeys, normalizeMovement, wrapAngle } from "./controls";

interface LivingRoomSceneProps {
  room: PublicRoom;
  playerId: string | null;
  televisionProjection?: TelevisionProjection | null;
  onPose: (pose: PlayerPose) => void;
  onNearbySeatChange: (seatIndex: number | null) => void;
}

interface AvatarObjects {
  group: THREE.Group;
  body: THREE.Mesh;
  label: THREE.Sprite;
}

interface SeatMarkerObjects {
  mesh: THREE.Mesh;
}

interface BuiltRoom {
  group: THREE.Group;
  tvScreen: THREE.Mesh;
}

const MOVE_SPEED = 4.5;
const POSE_SEND_INTERVAL_MS = 90;
const JOYSTICK_RADIUS = 58;
const JOYSTICK_TOUCH_RADIUS = 78;
const LOUNGE_ROOM_SCALE = 3;
const LOUNGE_WIDTH = 9.5 * LOUNGE_ROOM_SCALE;
const LOUNGE_DEPTH = 6.2 * LOUNGE_ROOM_SCALE;
const LOUNGE_HALF_WIDTH = LOUNGE_WIDTH / 2;
const LOUNGE_HALF_DEPTH = LOUNGE_DEPTH / 2;
const LOUNGE_WALL_HEIGHT = 3.1 * LOUNGE_ROOM_SCALE;
const LOUNGE_WALL_CENTER_Y = LOUNGE_WALL_HEIGHT / 2;

export const FIRST_PERSON_CAMERA_SETTINGS = {
  height: 1.35,
  lookDistance: 3.4,
  minPitch: -1.25,
  maxPitch: 1.25
} as const;

export const NIGHT_TECH_LOUNGE_PALETTE = {
  background: "#eaf3fb",
  floor: "#d9e4ed",
  floorTrim: "#b8d8ea",
  primaryNeon: "#38bdf8",
  secondaryNeon: "#a78bfa",
  sofa: "#c8d8e8",
  sofaTrim: "#edf6ff",
  display: "#f7fbff",
  glass: "#bae6fd",
  skylineNear: "#cfdde8",
  skylineFar: "#e7eef5"
} as const;

export const NIGHT_TECH_LOUNGE_OBJECT_NAMES = {
  root: "night-tech-lounge-root",
  skyline: "night-city-skyline",
  glass: "tinted-glass-shell",
  floorLights: "floor-light-guides",
  sofas: "competition-sofas",
  displayWall: "quiz-display-wall",
  seatMarkers: "integrated-seat-markers"
} as const;

export const WALLPAPER_TEXTURE_PATHS = {
  front: "/lounge-wallpapers/wallpaper-front.jpg",
  back: "/lounge-wallpapers/wallpaper-back.jpg",
  left: "/lounge-wallpapers/wallpaper-left.jpg",
  right: "/lounge-wallpapers/wallpaper-right.jpg"
} as const;

export default function LivingRoomScene({
  room,
  playerId,
  televisionProjection = null,
  onPose,
  onNearbySeatChange
}: LivingRoomSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const roomRef = useRef(room);
  const playerIdRef = useRef(playerId);
  const televisionProjectionRef = useRef<TelevisionProjection | null>(televisionProjection);
  const onPoseRef = useRef(onPose);
  const onNearbySeatChangeRef = useRef(onNearbySeatChange);
  const [renderError, setRenderError] = useState(false);

  useEffect(() => {
    roomRef.current = room;
  }, [room]);

  useEffect(() => {
    playerIdRef.current = playerId;
  }, [playerId]);

  useEffect(() => {
    televisionProjectionRef.current = televisionProjection;
  }, [televisionProjection]);

  useEffect(() => {
    onPoseRef.current = onPose;
    onNearbySeatChangeRef.current = onNearbySeatChange;
  }, [onPose, onNearbySeatChange]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(NIGHT_TECH_LOUNGE_PALETTE.background);

    const camera = new THREE.PerspectiveCamera(55, mount.clientWidth / mount.clientHeight, 0.1, 100);
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
      setRenderError(false);
    } catch {
      setRenderError(true);
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    mount.appendChild(renderer.domElement);

    const ambient = new THREE.HemisphereLight("#ffffff", "#c9d9e6", 1.35);
    scene.add(ambient);
    const key = new THREE.DirectionalLight("#ffffff", 1.75);
    key.position.set(2.2, 5.2, 3.6);
    key.castShadow = true;
    scene.add(key);
    const rim = new THREE.PointLight(NIGHT_TECH_LOUNGE_PALETTE.primaryNeon, 0.75, 7);
    rim.position.set(0, 2.5, 2.1);
    scene.add(rim);

    const builtRoom = buildRoom(scene);
    const roomGroup = builtRoom.group;
    const tvScreen = builtRoom.tvScreen;
    const surveillanceCamera = createSurveillanceCamera();
    const surveillanceTarget = new THREE.WebGLRenderTarget(1024, 576, {
      depthBuffer: true,
      stencilBuffer: false
    });
    const surveillanceMaterial = new THREE.MeshBasicMaterial({ map: surveillanceTarget.texture });
    const rankingMaterial = new THREE.MeshBasicMaterial({ color: "#f8fbff" });
    let rankingTexture: THREE.CanvasTexture | null = null;
    let rankingProjectionKey = "";

    const avatars = new Map<string, AvatarObjects>();
    const seatMarkers = createSeatMarkers(scene);
    const keys = new Set<string>();
    const joystickElement = mount.querySelector<HTMLDivElement>(".joystick-hint");
    const drag = { active: false, lastX: 0, lastY: 0, cameraYaw: 0, cameraPitch: 0 };
    const joystick = { active: false, id: -1, centerX: 0, centerY: 0, input: { forward: 0, right: 0 } };
    let lastTime = performance.now();
    let lastPoseSent = 0;
    let currentNearbySeat: number | null = null;
    let animationFrame = 0;

    function onKeyDown(event: KeyboardEvent) {
      keys.add(event.key.toLowerCase());
    }

    function onKeyUp(event: KeyboardEvent) {
      keys.delete(event.key.toLowerCase());
    }

    function pointerDown(event: PointerEvent) {
      const rect = renderer.domElement.getBoundingClientRect();
      const localX = event.clientX - rect.left;
      const localY = event.clientY - rect.top;
      const joystickCenter = getFixedJoystickCenter(rect);
      const isJoystickZone = Math.hypot(localX - joystickCenter.x, localY - joystickCenter.y) <= JOYSTICK_TOUCH_RADIUS;
      if (isJoystickZone) {
        joystick.active = true;
        joystick.id = event.pointerId;
        joystick.centerX = rect.left + joystickCenter.x;
        joystick.centerY = rect.top + joystickCenter.y;
        joystick.input = joystickInput(joystick.centerX, joystick.centerY, event.clientX, event.clientY, JOYSTICK_RADIUS);
        updateJoystickVisual(joystickElement, true, joystick.input.right * JOYSTICK_RADIUS, -joystick.input.forward * JOYSTICK_RADIUS);
      } else {
        drag.active = true;
        drag.lastX = event.clientX;
        drag.lastY = event.clientY;
      }
      renderer.domElement.setPointerCapture(event.pointerId);
    }

    function pointerMove(event: PointerEvent) {
      if (joystick.active && joystick.id === event.pointerId) {
        joystick.input = joystickInput(joystick.centerX, joystick.centerY, event.clientX, event.clientY, JOYSTICK_RADIUS);
        updateJoystickVisual(
          joystickElement,
          true,
          joystick.input.right * JOYSTICK_RADIUS,
          -joystick.input.forward * JOYSTICK_RADIUS
        );
        return;
      }
      if (drag.active) {
        const dx = event.clientX - drag.lastX;
        const dy = event.clientY - drag.lastY;
        drag.lastX = event.clientX;
        drag.lastY = event.clientY;
        drag.cameraYaw = wrapAngle(drag.cameraYaw - dx * 0.008);
        drag.cameraPitch = clampPitch(drag.cameraPitch - dy * 0.006);
      }
    }

    function pointerUp(event: PointerEvent) {
      if (joystick.id === event.pointerId) {
        joystick.active = false;
        joystick.id = -1;
        joystick.input = { forward: 0, right: 0 };
        updateJoystickVisual(joystickElement, false, 0, 0);
      }
      drag.active = false;
    }

    function resize() {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("resize", resize);
    renderer.domElement.addEventListener("pointerdown", pointerDown);
    renderer.domElement.addEventListener("pointermove", pointerMove);
    renderer.domElement.addEventListener("pointerup", pointerUp);
    renderer.domElement.addEventListener("pointercancel", pointerUp);

    function animate(time: number) {
      const dt = Math.min(0.05, (time - lastTime) / 1000);
      lastTime = time;
      const currentRoom = roomRef.current;
      syncAvatars(scene, avatars, currentRoom.players);

      const me = currentRoom.players.find((player) => player.id === playerIdRef.current);
      if (me && !me.seated && currentRoom.lobbyMode === "living-room") {
        const input = normalizeMovement({
          forward: movementFromKeys(keys).forward + joystick.input.forward,
          right: movementFromKeys(keys).right + joystick.input.right
        });
        if (Math.abs(input.forward) > 0.01 || Math.abs(input.right) > 0.01) {
          const forward = new THREE.Vector3(Math.sin(drag.cameraYaw), 0, Math.cos(drag.cameraYaw));
          const right = new THREE.Vector3(-Math.cos(drag.cameraYaw), 0, Math.sin(drag.cameraYaw));
          const moveX = forward.x * input.forward + right.x * input.right;
          const moveZ = forward.z * input.forward + right.z * input.right;
          const nextPose = clampPose({
            x: me.pose.x + moveX * MOVE_SPEED * dt,
            z: me.pose.z + moveZ * MOVE_SPEED * dt,
            rotation: wrapAngle(Math.atan2(moveX, moveZ))
          });
          me.pose = nextPose;
          if (time - lastPoseSent > POSE_SEND_INTERVAL_MS) {
            lastPoseSent = time;
            onPoseRef.current(nextPose);
          }
        }
      }

      let nearbySeatForMarkers: number | null = null;
      if (me) {
        const nearbySeat = findNearbySeat(me, currentRoom);
        if (nearbySeat !== currentNearbySeat) {
          currentNearbySeat = nearbySeat;
          onNearbySeatChangeRef.current(nearbySeat);
        }
        nearbySeatForMarkers = currentNearbySeat;
        updateCamera(camera, me.pose, drag.cameraYaw, drag.cameraPitch);
      }
      updateSeatMarkers(seatMarkers, currentRoom, nearbySeatForMarkers);

      const projection = televisionProjectionRef.current;
      if (projection?.mode === "rankings" && projection.expiresAt > Date.now()) {
        const nextProjectionKey = `${projection.expiresAt}:${projection.rankings
          .map((entry) => `${entry.playerId}:${entry.score}`)
          .join("|")}`;
        if (nextProjectionKey !== rankingProjectionKey) {
          rankingTexture?.dispose();
          rankingTexture = renderRankingProjectionTexture(projection);
          rankingMaterial.map = rankingTexture;
          rankingMaterial.needsUpdate = true;
          rankingProjectionKey = nextProjectionKey;
        }
        if (tvScreen.material !== rankingMaterial) {
          tvScreen.material = rankingMaterial;
        }
      } else {
        renderSurveillanceFeed(renderer, scene, tvScreen, surveillanceCamera, surveillanceTarget);
        if (tvScreen.material !== surveillanceMaterial) {
          tvScreen.material = surveillanceMaterial;
        }
      }

      setLocalAvatarVisibility(avatars, playerIdRef.current, false);
      renderer.render(scene, camera);
      setLocalAvatarVisibility(avatars, playerIdRef.current, true);
      animationFrame = requestAnimationFrame(animate);
    }

    animationFrame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("resize", resize);
      renderer.domElement.removeEventListener("pointerdown", pointerDown);
      renderer.domElement.removeEventListener("pointermove", pointerMove);
      renderer.domElement.removeEventListener("pointerup", pointerUp);
      renderer.domElement.removeEventListener("pointercancel", pointerUp);
      scene.remove(roomGroup);
      disposeGroup(roomGroup);
      surveillanceTarget.dispose();
      if (tvScreen.material !== surveillanceMaterial) {
        surveillanceMaterial.dispose();
      }
      if (tvScreen.material !== rankingMaterial) {
        rankingTexture?.dispose();
        rankingMaterial.dispose();
      }
      for (const avatar of avatars.values()) {
        disposeGroup(avatar.group);
      }
      for (const marker of seatMarkers.values()) {
        marker.mesh.parent?.remove(marker.mesh);
        scene.remove(marker.mesh);
        marker.mesh.geometry.dispose();
        const material = marker.mesh.material;
        if (Array.isArray(material)) {
          material.forEach((item) => item.dispose());
        } else {
          material.dispose();
        }
      }
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div className="living-room-scene" ref={mountRef}>
      {renderError ? (
        <div className="scene-fallback" role="status">
          <strong>3D 客廳無法啟動</strong>
          <span>這個瀏覽器目前無法建立 WebGL 畫面，請換用支援硬體加速的瀏覽器或裝置。</span>
        </div>
      ) : null}
      <div className="joystick-hint">
        <span />
      </div>
    </div>
  );
}

interface LoungeMaterials {
  floor: THREE.Material;
  floorTrim: THREE.Material;
  glass: THREE.Material;
  frame: THREE.Material;
  sofa: THREE.Material;
  sofaAccent: THREE.Material;
  display: THREE.Material;
  neon: THREE.Material;
  neonPink: THREE.Material;
  skylineNear: THREE.Material;
  skylineFar: THREE.Material;
}

interface WallpaperWall {
  texturePath: string;
  position: [number, number, number];
  rotationY: number;
  size: [number, number];
}

interface WallSurface {
  position: [number, number, number];
  rotationY: number;
  size: [number, number];
}

const WALLPAPER_WALLS: WallpaperWall[] = [
  {
    texturePath: WALLPAPER_TEXTURE_PATHS.front,
    position: [0, LOUNGE_WALL_CENTER_Y, LOUNGE_HALF_DEPTH + 0.06],
    rotationY: Math.PI,
    size: [LOUNGE_WIDTH, LOUNGE_WALL_HEIGHT]
  },
  {
    texturePath: WALLPAPER_TEXTURE_PATHS.back,
    position: [0, LOUNGE_WALL_CENTER_Y, -LOUNGE_HALF_DEPTH - 0.06],
    rotationY: 0,
    size: [LOUNGE_WIDTH, LOUNGE_WALL_HEIGHT]
  },
  {
    texturePath: WALLPAPER_TEXTURE_PATHS.left,
    position: [-LOUNGE_HALF_WIDTH - 0.06, LOUNGE_WALL_CENTER_Y, 0],
    rotationY: Math.PI / 2,
    size: [LOUNGE_DEPTH, LOUNGE_WALL_HEIGHT]
  },
  {
    texturePath: WALLPAPER_TEXTURE_PATHS.right,
    position: [LOUNGE_HALF_WIDTH + 0.06, LOUNGE_WALL_CENTER_Y, 0],
    rotationY: -Math.PI / 2,
    size: [LOUNGE_DEPTH, LOUNGE_WALL_HEIGHT]
  }
];

const WALLPAPER_INTEGRATION_SURFACES: WallSurface[] = [
  { position: [0, LOUNGE_WALL_CENTER_Y, LOUNGE_HALF_DEPTH + 0.02], rotationY: Math.PI, size: [LOUNGE_WIDTH, LOUNGE_WALL_HEIGHT] },
  { position: [0, LOUNGE_WALL_CENTER_Y, -LOUNGE_HALF_DEPTH - 0.02], rotationY: 0, size: [LOUNGE_WIDTH, LOUNGE_WALL_HEIGHT] },
  { position: [-LOUNGE_HALF_WIDTH - 0.02, LOUNGE_WALL_CENTER_Y, 0], rotationY: Math.PI / 2, size: [LOUNGE_DEPTH, LOUNGE_WALL_HEIGHT] },
  { position: [LOUNGE_HALF_WIDTH + 0.02, LOUNGE_WALL_CENTER_Y, 0], rotationY: -Math.PI / 2, size: [LOUNGE_DEPTH, LOUNGE_WALL_HEIGHT] }
];

function createLoungeMaterials(): LoungeMaterials {
  const palette = NIGHT_TECH_LOUNGE_PALETTE;
  return {
    floor: new THREE.MeshStandardMaterial({
      color: palette.floor,
      roughness: 0.55,
      metalness: 0.06
    }),
    floorTrim: new THREE.MeshStandardMaterial({
      color: palette.floorTrim,
      emissive: palette.primaryNeon,
      emissiveIntensity: 0.25,
      roughness: 0.36
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: palette.glass,
      metalness: 0,
      opacity: 0.24,
      roughness: 0.08,
      side: THREE.DoubleSide,
      transparent: true,
      transmission: 0.32
    }),
    frame: new THREE.MeshStandardMaterial({
      color: "#d8e5ef",
      roughness: 0.4,
      metalness: 0.18
    }),
    sofa: new THREE.MeshStandardMaterial({
      color: palette.sofa,
      roughness: 0.58,
      metalness: 0.08
    }),
    sofaAccent: new THREE.MeshStandardMaterial({
      color: palette.sofaTrim,
      roughness: 0.48,
      metalness: 0.08
    }),
    display: new THREE.MeshStandardMaterial({
      color: palette.display,
      emissive: "#dceefa",
      emissiveIntensity: 0.25,
      roughness: 0.42
    }),
    neon: new THREE.MeshStandardMaterial({
      color: palette.primaryNeon,
      emissive: palette.primaryNeon,
      emissiveIntensity: 0.95,
      roughness: 0.25
    }),
    neonPink: new THREE.MeshStandardMaterial({
      color: palette.secondaryNeon,
      emissive: palette.secondaryNeon,
      emissiveIntensity: 0.65,
      roughness: 0.28
    }),
    skylineNear: new THREE.MeshStandardMaterial({
      color: palette.skylineNear,
      emissive: "#d7e6f0",
      emissiveIntensity: 0.12,
      roughness: 0.72
    }),
    skylineFar: new THREE.MeshStandardMaterial({
      color: palette.skylineFar,
      roughness: 0.84
    })
  };
}

function buildRoom(scene: THREE.Scene): BuiltRoom {
  const roomGroup = new THREE.Group();
  roomGroup.name = NIGHT_TECH_LOUNGE_OBJECT_NAMES.root;
  scene.add(roomGroup);

  const materials = createLoungeMaterials();

  const floor = new THREE.Mesh(new THREE.BoxGeometry(LOUNGE_WIDTH, 0.12, LOUNGE_DEPTH), materials.floor);
  floor.position.set(0, -0.06, 0);
  floor.receiveShadow = true;
  roomGroup.add(floor);

  addOutdoorScenery(roomGroup, materials);
  addWallpaperWalls(roomGroup);
  addWallpaperIntegrationLayer(roomGroup, materials);
  addGlassShell(roomGroup, materials);
  addFloorLightGuides(roomGroup, materials);
  addRug(roomGroup, materials.floorTrim);
  addCompetitionSofas(roomGroup, materials);
  const tvScreen = addQuizDisplayWall(roomGroup, materials);

  return { group: roomGroup, tvScreen };
}

function addOutdoorScenery(target: THREE.Object3D, materials: LoungeMaterials) {
  const group = new THREE.Group();
  group.name = NIGHT_TECH_LOUNGE_OBJECT_NAMES.skyline;
  target.add(group);

  const horizon = new THREE.Mesh(new THREE.BoxGeometry(12, 0.08, 0.08), materials.neon);
  horizon.position.set(0, 1.05, -LOUNGE_HALF_DEPTH - 1.5);
  group.add(horizon);

  for (let i = 0; i < 18; i += 1) {
    const height = 0.35 + (i % 5) * 0.22;
    const width = 0.28 + (i % 3) * 0.08;
    const material = i % 2 === 0 ? materials.skylineNear : materials.skylineFar;
    const block = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.26), material);
    block.position.set((-4.4 + i * 0.52) * LOUNGE_ROOM_SCALE, height / 2, -LOUNGE_HALF_DEPTH - 0.72);
    group.add(block);
  }
}

function addRug(target: THREE.Object3D, material: THREE.Material) {
  const rug = new THREE.Mesh(new THREE.BoxGeometry(5.7 * LOUNGE_ROOM_SCALE, 0.035, 1.65 * LOUNGE_ROOM_SCALE), material);
  rug.position.set(0, 0.01, 0.6 * LOUNGE_ROOM_SCALE);
  rug.receiveShadow = true;
  target.add(rug);
}

function addWallpaperWalls(target: THREE.Object3D) {
  const group = new THREE.Group();
  group.name = "user-wallpaper-walls";
  target.add(group);

  const loader = new THREE.TextureLoader();
  for (const wall of WALLPAPER_WALLS) {
    const texture = loader.load(wall.texturePath);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;

    const material = new THREE.MeshBasicMaterial({
      color: "#ffffff",
      map: texture,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(wall.size[0], wall.size[1]), material);
    mesh.position.set(...wall.position);
    mesh.rotation.y = wall.rotationY;
    group.add(mesh);
  }
}

function addWallpaperIntegrationLayer(target: THREE.Object3D, materials: LoungeMaterials) {
  const group = new THREE.Group();
  group.name = "wallpaper-integration-layer";
  target.add(group);

  const tintMaterial = new THREE.MeshBasicMaterial({
    color: "#f6fbff",
    opacity: 0.24,
    side: THREE.DoubleSide,
    transparent: true
  });

  for (const surface of WALLPAPER_INTEGRATION_SURFACES) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(surface.size[0], surface.size[1]), tintMaterial);
    mesh.position.set(...surface.position);
    mesh.rotation.y = surface.rotationY;
    group.add(mesh);
  }

  addWallFrame(group, materials);
}

function addWallFrame(group: THREE.Group, materials: LoungeMaterials) {
  const columnGeometry = new THREE.BoxGeometry(0.09, LOUNGE_WALL_HEIGHT, 0.09);
  for (const [x, z] of [
    [-LOUNGE_HALF_WIDTH + 0.08, -LOUNGE_HALF_DEPTH + 0.08],
    [LOUNGE_HALF_WIDTH - 0.08, -LOUNGE_HALF_DEPTH + 0.08],
    [-LOUNGE_HALF_WIDTH + 0.08, LOUNGE_HALF_DEPTH - 0.08],
    [LOUNGE_HALF_WIDTH - 0.08, LOUNGE_HALF_DEPTH - 0.08],
    [-2.4 * LOUNGE_ROOM_SCALE, LOUNGE_HALF_DEPTH - 0.08],
    [2.4 * LOUNGE_ROOM_SCALE, LOUNGE_HALF_DEPTH - 0.08]
  ]) {
    const column = new THREE.Mesh(columnGeometry, materials.frame);
    column.position.set(x, LOUNGE_WALL_CENTER_Y, z);
    group.add(column);
  }

  for (const z of [-LOUNGE_HALF_DEPTH, LOUNGE_HALF_DEPTH]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(LOUNGE_WIDTH - 0.15, 0.08, 0.08), materials.frame);
    rail.position.set(0, LOUNGE_WALL_HEIGHT - 0.02, z);
    group.add(rail);

    const glow = new THREE.Mesh(new THREE.BoxGeometry(LOUNGE_WIDTH - 1.1, 0.035, 0.035), materials.neon);
    glow.position.set(0, LOUNGE_WALL_HEIGHT - 0.72, z + (z > 0 ? -0.05 : 0.05));
    group.add(glow);
  }

  for (const x of [-LOUNGE_HALF_WIDTH, LOUNGE_HALF_WIDTH]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, LOUNGE_DEPTH - 0.15), materials.frame);
    rail.position.set(x, LOUNGE_WALL_HEIGHT - 0.02, 0);
    group.add(rail);

    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, LOUNGE_DEPTH - 1.1), materials.neonPink);
    glow.position.set(x + (x > 0 ? -0.05 : 0.05), LOUNGE_WALL_HEIGHT - 0.84, 0);
    group.add(glow);
  }
}

function addGlassShell(target: THREE.Object3D, materials: LoungeMaterials) {
  const group = new THREE.Group();
  group.name = NIGHT_TECH_LOUNGE_OBJECT_NAMES.glass;
  target.add(group);

  addGlassWall(
    group,
    new THREE.Vector3(0, LOUNGE_WALL_CENTER_Y, -LOUNGE_HALF_DEPTH),
    new THREE.Vector3(LOUNGE_WIDTH, LOUNGE_WALL_HEIGHT, 0.08),
    materials.glass,
    materials.frame
  );
  addGlassWall(
    group,
    new THREE.Vector3(-LOUNGE_HALF_WIDTH, LOUNGE_WALL_CENTER_Y, 0),
    new THREE.Vector3(0.08, LOUNGE_WALL_HEIGHT, LOUNGE_DEPTH),
    materials.glass,
    materials.frame
  );
  addGlassWall(
    group,
    new THREE.Vector3(LOUNGE_HALF_WIDTH, LOUNGE_WALL_CENTER_Y, 0),
    new THREE.Vector3(0.08, LOUNGE_WALL_HEIGHT, LOUNGE_DEPTH),
    materials.glass,
    materials.frame
  );
}

function addFloorLightGuides(target: THREE.Object3D, materials: LoungeMaterials) {
  const group = new THREE.Group();
  group.name = NIGHT_TECH_LOUNGE_OBJECT_NAMES.floorLights;
  target.add(group);

  for (const x of [-2.55, -0.85, 0.85, 2.55]) {
    const guide = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.018, 3.6 * LOUNGE_ROOM_SCALE), materials.neon);
    guide.position.set(x * LOUNGE_ROOM_SCALE, 0.035, -0.2 * LOUNGE_ROOM_SCALE);
    group.add(guide);
  }

  const stageLine = new THREE.Mesh(new THREE.BoxGeometry(6.4 * LOUNGE_ROOM_SCALE, 0.018, 0.05), materials.neonPink);
  stageLine.position.set(0, 0.04, 1.72 * LOUNGE_ROOM_SCALE);
  group.add(stageLine);
}

function addCompetitionSofas(target: THREE.Object3D, materials: LoungeMaterials) {
  const group = new THREE.Group();
  group.name = NIGHT_TECH_LOUNGE_OBJECT_NAMES.sofas;
  target.add(group);

  for (const seat of SEAT_TRANSFORMS) {
    addSofa(group, seat, materials);
  }
}

function addSofa(target: THREE.Object3D, seat: { x: number; z: number }, materials: LoungeMaterials) {
  const group = new THREE.Group();
  group.position.set(seat.x, 0, seat.z);

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.34, 0.88), materials.sofa);
  base.position.set(0, 0.2, 0);
  base.castShadow = true;
  group.add(base);

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.82, 0.18), materials.sofa);
  back.position.set(0, 0.62, -0.44);
  back.castShadow = true;
  group.add(back);

  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.54, 0.88), materials.sofa);
    arm.position.set(side * 0.71, 0.42, 0);
    arm.castShadow = true;
    group.add(arm);
  }

  const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.08, 0.62), materials.sofaAccent);
  cushion.position.set(0, 0.42, 0.08);
  cushion.castShadow = true;
  group.add(cushion);

  const trimLight = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.04, 0.05), materials.neon);
  trimLight.position.set(0, 0.5, 0.44);
  group.add(trimLight);

  for (const side of [-1, 1]) {
    const sideTrim = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.3, 0.68), materials.neonPink);
    sideTrim.position.set(side * 0.78, 0.36, 0.04);
    group.add(sideTrim);
  }

  target.add(group);
}

function addQuizDisplayWall(target: THREE.Object3D, materials: LoungeMaterials) {
  const group = new THREE.Group();
  group.name = NIGHT_TECH_LOUNGE_OBJECT_NAMES.displayWall;
  target.add(group);

  const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(6.7, 3.84, 0.05), materials.frame);
  screenFrame.position.set(0, 2.2, 2.28 * LOUNGE_ROOM_SCALE);
  screenFrame.rotation.y = Math.PI;
  group.add(screenFrame);

  const panel = new THREE.Mesh(new THREE.BoxGeometry(6.0, 3.3, 0.14), materials.display);
  panel.position.set(0, 2.2, 2.22 * LOUNGE_ROOM_SCALE);
  panel.rotation.y = Math.PI;
  group.add(panel);

  const stand = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.34, 0.75), materials.floorTrim);
  stand.position.set(0, 0.25, 2.58 * LOUNGE_ROOM_SCALE);
  group.add(stand);

  addCeilingCameraModel(group, materials);
  return panel;
}

function addCeilingCameraModel(target: THREE.Object3D, materials: LoungeMaterials) {
  const cameraBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.28), materials.frame);
  cameraBody.position.set(0, LOUNGE_WALL_HEIGHT - 0.55, 2.58 * LOUNGE_ROOM_SCALE);
  target.add(cameraBody);

  const cameraLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.12, 18),
    new THREE.MeshStandardMaterial({
      color: "#152238",
      roughness: 0.25,
      metalness: 0.28
    })
  );
  cameraLens.position.set(0, LOUNGE_WALL_HEIGHT - 0.58, 2.42 * LOUNGE_ROOM_SCALE);
  cameraLens.rotation.x = Math.PI / 2;
  target.add(cameraLens);
}

function createSurveillanceCamera() {
  const camera = new THREE.PerspectiveCamera(58, 16 / 9, 0.1, 120);
  camera.position.set(0, LOUNGE_WALL_HEIGHT - 0.45, LOUNGE_HALF_DEPTH - 0.75);
  camera.lookAt(0, 0.55, -1.1 * LOUNGE_ROOM_SCALE);
  return camera;
}

function renderSurveillanceFeed(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  screen: THREE.Mesh,
  camera: THREE.Camera,
  target: THREE.WebGLRenderTarget
) {
  const previousTarget = renderer.getRenderTarget();
  screen.visible = false;
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  renderer.setRenderTarget(previousTarget);
  screen.visible = true;
}

function renderRankingProjectionTexture(projection: TelevisionProjection) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 576;
  const context = canvas.getContext("2d");
  if (!context) return new THREE.CanvasTexture(canvas);

  const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, "#f8fcff");
  gradient.addColorStop(1, "#dff4ff");
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "rgba(56, 189, 248, 0.18)";
  context.fillRect(0, 0, canvas.width, 92);
  context.fillStyle = "#0f3148";
  context.font = "800 48px sans-serif";
  context.textAlign = "center";
  context.fillText("最終分數排名", canvas.width / 2, 62);

  projection.rankings.slice(0, 4).forEach((entry, index) => {
    const y = 142 + index * 92;
    context.fillStyle = index === 0 ? "rgba(250, 204, 21, 0.3)" : "rgba(255, 255, 255, 0.68)";
    context.strokeStyle = index === 0 ? "rgba(234, 179, 8, 0.74)" : "rgba(56, 189, 248, 0.34)";
    context.lineWidth = 4;
    context.beginPath();
    context.roundRect(120, y, 784, 68, 18);
    context.fill();
    context.stroke();

    context.fillStyle = index === 0 ? "#a16207" : "#0f86a8";
    context.font = "900 36px sans-serif";
    context.textAlign = "left";
    context.fillText(`#${index + 1}`, 156, y + 46);

    context.fillStyle = "#1f3142";
    context.font = "800 34px sans-serif";
    context.fillText(entry.nickname, 260, y + 45);

    context.fillStyle = "#0f3148";
    context.font = "900 34px sans-serif";
    context.textAlign = "right";
    context.fillText(`${entry.score} 分`, 850, y + 45);
  });

  context.fillStyle = "rgba(31, 49, 66, 0.72)";
  context.font = "700 24px sans-serif";
  context.textAlign = "center";
  context.fillText("30 秒後回到大廳即時鏡頭", canvas.width / 2, 530);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function addGlassWall(
  target: THREE.Object3D,
  position: THREE.Vector3,
  size: THREE.Vector3,
  glassMaterial: THREE.Material,
  frameMaterial: THREE.Material
) {
  const glass = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), glassMaterial);
  glass.position.copy(position);
  target.add(glass);

  const isSideWall = size.x < size.z;
  const width = isSideWall ? size.z : size.x;
  const horizontalSize = isSideWall ? new THREE.Vector3(0.1, 0.06, width) : new THREE.Vector3(width, 0.06, 0.1);
  const verticalSize = isSideWall ? new THREE.Vector3(0.1, size.y, 0.06) : new THREE.Vector3(0.06, size.y, 0.1);
  const frameOffset = width / 2;

  for (const y of [0.04, size.y - 0.04]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(horizontalSize.x, horizontalSize.y, horizontalSize.z), frameMaterial);
    frame.position.set(position.x, position.y - size.y / 2 + y, position.z);
    target.add(frame);
  }

  for (const side of [-1, 1]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(verticalSize.x, verticalSize.y, verticalSize.z), frameMaterial);
    frame.position.set(
      position.x + (isSideWall ? 0 : side * frameOffset),
      position.y,
      position.z + (isSideWall ? side * frameOffset : 0)
    );
    target.add(frame);
  }
}

function updateJoystickVisual(
  element: HTMLDivElement | null,
  active: boolean,
  stickX: number,
  stickY: number
) {
  if (!element) return;
  element.classList.toggle("active", active);
  element.style.setProperty("--stick-x", `${Math.round(stickX)}px`);
  element.style.setProperty("--stick-y", `${Math.round(stickY)}px`);
}

function getFixedJoystickCenter(rect: DOMRect) {
  const isMobile = rect.width <= 760;
  return {
    x: isMobile ? 78 : 80,
    y: rect.height - (isMobile ? 168 : 150)
  };
}

function createSeatMarkers(scene: THREE.Scene) {
  const markers = new Map<number, SeatMarkerObjects>();
  const group = new THREE.Group();
  group.name = NIGHT_TECH_LOUNGE_OBJECT_NAMES.seatMarkers;
  scene.add(group);

  for (const seat of SEAT_TRANSFORMS) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.025, 28),
      new THREE.MeshStandardMaterial({
        color: "#eef7ff",
        emissive: NIGHT_TECH_LOUNGE_PALETTE.primaryNeon,
        emissiveIntensity: 0.25,
        roughness: 0.35
      })
    );
    mesh.position.set(seat.x, 0.035, seat.z + 0.48);
    group.add(mesh);
    markers.set(seat.index, { mesh });
  }
  return markers;
}

function updateSeatMarkers(
  markers: Map<number, SeatMarkerObjects>,
  room: PublicRoom,
  nearbySeatIndex: number | null
) {
  for (const seat of room.seats) {
    const marker = markers.get(seat.index);
    if (!marker) continue;
    const material = marker.mesh.material as THREE.MeshStandardMaterial;
    if (seat.index === nearbySeatIndex) {
      material.color.set("#22d3ee");
      material.emissive.set(NIGHT_TECH_LOUNGE_PALETTE.primaryNeon);
      material.emissiveIntensity = 1.05;
    } else if (seat.occupantId) {
      material.color.set("#34d399");
      material.emissive.set("#10b981");
      material.emissiveIntensity = 0.55;
    } else {
      material.color.set("#eef7ff");
      material.emissive.set(NIGHT_TECH_LOUNGE_PALETTE.primaryNeon);
      material.emissiveIntensity = 0.25;
    }
  }
}

function syncAvatars(scene: THREE.Scene, avatars: Map<string, AvatarObjects>, players: Player[]) {
  const liveIds = new Set(players.map((player) => player.id));
  for (const [id, avatar] of avatars) {
    if (!liveIds.has(id)) {
      scene.remove(avatar.group);
      disposeGroup(avatar.group);
      avatars.delete(id);
    }
  }

  for (const player of players) {
    let avatar = avatars.get(player.id);
    if (!avatar) {
      avatar = createAvatar(player);
      avatars.set(player.id, avatar);
      scene.add(avatar.group);
    }
    const color = player.connected ? player.avatarColor : "#8a94a6";
    if (avatar.body.userData.color !== color) {
      const oldMaterial = avatar.body.material as THREE.Material;
      oldMaterial.dispose();
      avatar.body.material = new THREE.MeshStandardMaterial({ color, roughness: 0.55 });
      avatar.body.userData.color = color;
    }
    avatar.group.position.set(player.pose.x, 0, player.pose.z);
    avatar.group.rotation.y = player.pose.rotation;
    avatar.label.position.set(0, 1.65, 0);
  }
}

function setLocalAvatarVisibility(avatars: Map<string, AvatarObjects>, localPlayerId: string | null, visible: boolean) {
  if (!localPlayerId) return;
  const avatar = avatars.get(localPlayerId);
  if (avatar) {
    avatar.group.visible = visible;
  }
}

function createAvatar(player: Player): AvatarObjects {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.22, 0.58, 6, 12),
    new THREE.MeshStandardMaterial({ color: player.avatarColor, roughness: 0.55 })
  );
  body.position.set(0, 0.65, 0);
  body.castShadow = true;
  group.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 16, 16),
    new THREE.MeshStandardMaterial({ color: "#f2d2bd", roughness: 0.6 })
  );
  head.position.set(0, 1.22, 0);
  group.add(head);

  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: createLabelTexture(player.nickname), transparent: true }));
  label.scale.set(1.15, 0.32, 1);
  group.add(label);

  return { group, body, label };
}

function disposeGroup(group: THREE.Object3D) {
  const disposedMaterials = new Set<THREE.Material>();
  const disposedTextures = new Set<THREE.Texture>();

  group.traverse((object) => {
    if (!(object instanceof THREE.Mesh || object instanceof THREE.Sprite)) return;
    if ("geometry" in object && object.geometry) {
      object.geometry.dispose();
    }
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      if (!material || disposedMaterials.has(material)) continue;
      for (const value of Object.values(material)) {
        if (value instanceof THREE.Texture && !disposedTextures.has(value)) {
          value.dispose();
          disposedTextures.add(value);
        }
      }
      material.dispose();
      disposedMaterials.add(material);
    }
  });
}

function createLabelTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "rgba(255, 255, 255, 0.86)";
    context.roundRect(8, 10, 240, 44, 12);
    context.fill();
    context.fillStyle = "#1f3142";
    context.font = "700 24px sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, 128, 33);
  }
  return new THREE.CanvasTexture(canvas);
}

function updateCamera(camera: THREE.PerspectiveCamera, pose: PlayerPose, yaw: number, pitch: number) {
  const horizontalLookDistance = Math.cos(pitch) * FIRST_PERSON_CAMERA_SETTINGS.lookDistance;
  camera.position.set(pose.x, FIRST_PERSON_CAMERA_SETTINGS.height, pose.z);
  camera.lookAt(
    pose.x + Math.sin(yaw) * horizontalLookDistance,
    FIRST_PERSON_CAMERA_SETTINGS.height + Math.sin(pitch) * FIRST_PERSON_CAMERA_SETTINGS.lookDistance,
    pose.z + Math.cos(yaw) * horizontalLookDistance
  );
}

function clampPitch(pitch: number) {
  return Math.min(
    FIRST_PERSON_CAMERA_SETTINGS.maxPitch,
    Math.max(FIRST_PERSON_CAMERA_SETTINGS.minPitch, pitch)
  );
}

function findNearbySeat(player: Player, room: PublicRoom): number | null {
  if (player.seated || room.lobbyMode !== "living-room") return null;
  for (const seat of SEAT_TRANSFORMS) {
    const state = room.seats[seat.index];
    if (state?.occupantId) continue;
    if (distance2d(player.pose, seat) < 0.85) {
      return seat.index;
    }
  }
  return null;
}
