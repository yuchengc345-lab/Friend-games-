import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { Player, PlayerPose, PublicRoom } from "../../shared/types";
import { distance2d, SEAT_TRANSFORMS, clampPose } from "./lobbyTypes";
import { joystickInput, movementFromKeys, normalizeMovement, wrapAngle } from "./controls";

interface LivingRoomSceneProps {
  room: PublicRoom;
  playerId: string | null;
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

const MOVE_SPEED = 2.25;
const CAMERA_DISTANCE = 5.2;
const CAMERA_HEIGHT = 3.2;
const POSE_SEND_INTERVAL_MS = 90;
const JOYSTICK_RADIUS = 58;
const JOYSTICK_TOUCH_RADIUS = 78;

export default function LivingRoomScene({ room, playerId, onPose, onNearbySeatChange }: LivingRoomSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const roomRef = useRef(room);
  const playerIdRef = useRef(playerId);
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
    onPoseRef.current = onPose;
    onNearbySeatChangeRef.current = onNearbySeatChange;
  }, [onPose, onNearbySeatChange]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#e9eef6");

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

    const ambient = new THREE.HemisphereLight("#ffffff", "#9fb0c8", 1.5);
    scene.add(ambient);
    const key = new THREE.DirectionalLight("#ffffff", 2.4);
    key.position.set(2, 5, 4);
    key.castShadow = true;
    scene.add(key);

    const roomGroup = buildRoom(scene);

    const avatars = new Map<string, AvatarObjects>();
    const seatMarkers = createSeatMarkers(scene);
    const keys = new Set<string>();
    const joystickElement = mount.querySelector<HTMLDivElement>(".joystick-hint");
    const drag = { active: false, lastX: 0, cameraYaw: 0 };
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
        drag.lastX = event.clientX;
        drag.cameraYaw = wrapAngle(drag.cameraYaw - dx * 0.008);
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
        updateCamera(camera, me.pose, drag.cameraYaw);
      }
      updateSeatMarkers(seatMarkers, currentRoom, nearbySeatForMarkers);

      renderer.render(scene, camera);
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
      for (const avatar of avatars.values()) {
        disposeGroup(avatar.group);
      }
      for (const marker of seatMarkers.values()) {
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

function buildRoom(scene: THREE.Scene) {
  const roomGroup = new THREE.Group();
  scene.add(roomGroup);

  const floorMaterial = new THREE.MeshStandardMaterial({ color: "#d8c9b1", roughness: 0.8 });
  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: "#dcecff",
    metalness: 0,
    opacity: 0.24,
    roughness: 0.05,
    side: THREE.DoubleSide,
    transparent: true,
    transmission: 0.72
  });
  const frameMaterial = new THREE.MeshStandardMaterial({ color: "#a7b7ca", roughness: 0.45 });
  const sofaMaterial = new THREE.MeshStandardMaterial({ color: "#4464a8", roughness: 0.7 });
  const rugMaterial = new THREE.MeshStandardMaterial({ color: "#31446f", roughness: 0.72 });
  const sofaAccentMaterial = new THREE.MeshStandardMaterial({ color: "#6f8fd0", roughness: 0.65 });
  const tvMaterial = new THREE.MeshStandardMaterial({ color: "#101722", roughness: 0.45 });
  const lightMaterial = new THREE.MeshStandardMaterial({ color: "#65d4ff", emissive: "#1d8fd1", emissiveIntensity: 1.4 });
  const hillMaterial = new THREE.MeshStandardMaterial({ color: "#78a974", roughness: 0.9 });
  const cityMaterial = new THREE.MeshStandardMaterial({ color: "#9fb0c6", roughness: 0.7 });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.12, 6.2), floorMaterial);
  floor.position.set(0, -0.06, 0);
  floor.receiveShadow = true;
  roomGroup.add(floor);

  addOutdoorScenery(roomGroup, hillMaterial, cityMaterial);
  addRug(roomGroup, rugMaterial);

  addGlassWall(roomGroup, new THREE.Vector3(0, 1.55, -3.05), new THREE.Vector3(9.5, 3.1, 0.08), glassMaterial, frameMaterial);
  addGlassWall(roomGroup, new THREE.Vector3(-4.75, 1.55, 0), new THREE.Vector3(0.08, 3.1, 6.2), glassMaterial, frameMaterial);
  addGlassWall(roomGroup, new THREE.Vector3(4.75, 1.55, 0), new THREE.Vector3(0.08, 3.1, 6.2), glassMaterial, frameMaterial);

  for (const seat of SEAT_TRANSFORMS) {
    addSofa(roomGroup, seat, sofaMaterial, sofaAccentMaterial);
  }

  addQuizDisplayWall(roomGroup, tvMaterial, lightMaterial);
  return roomGroup;
}

function addOutdoorScenery(
  target: THREE.Object3D,
  hillMaterial: THREE.Material,
  cityMaterial: THREE.Material
) {
  const hillBack = new THREE.Mesh(new THREE.BoxGeometry(11, 1.3, 0.18), hillMaterial);
  hillBack.position.set(0, 0.58, -4.45);
  target.add(hillBack);

  const hillSide = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, 7.2), hillMaterial);
  hillSide.position.set(-6.1, 0.48, 0);
  target.add(hillSide);

  for (let i = 0; i < 9; i += 1) {
    const height = 0.45 + (i % 4) * 0.18;
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.42, height, 0.32), cityMaterial);
    block.position.set(-3.9 + i * 0.95, height / 2, -4.02);
    target.add(block);
  }
}

function addRug(target: THREE.Object3D, material: THREE.Material) {
  const rug = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.035, 1.65), material);
  rug.position.set(0, 0.01, 0.6);
  rug.receiveShadow = true;
  target.add(rug);
}

function addSofa(
  target: THREE.Object3D,
  seat: { x: number; z: number },
  sofaMaterial: THREE.Material,
  accentMaterial: THREE.Material
) {
  const group = new THREE.Group();
  group.position.set(seat.x, 0, seat.z);

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.34, 0.88), sofaMaterial);
  base.position.set(0, 0.2, 0);
  base.castShadow = true;
  group.add(base);

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.82, 0.18), sofaMaterial);
  back.position.set(0, 0.62, -0.44);
  back.castShadow = true;
  group.add(back);

  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.54, 0.88), sofaMaterial);
    arm.position.set(side * 0.71, 0.42, 0);
    arm.castShadow = true;
    group.add(arm);
  }

  const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.08, 0.62), accentMaterial);
  cushion.position.set(0, 0.42, 0.08);
  cushion.castShadow = true;
  group.add(cushion);

  target.add(group);
}

function addQuizDisplayWall(
  target: THREE.Object3D,
  tvMaterial: THREE.Material,
  lightMaterial: THREE.Material
) {
  const panel = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.65, 0.14), tvMaterial);
  panel.position.set(0, 1.25, 2.34);
  panel.rotation.y = Math.PI;
  target.add(panel);

  const header = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.12, 0.08), lightMaterial);
  header.position.set(0, 1.92, 2.24);
  target.add(header);

  for (const x of [-1.35, 1.35]) {
    const sideLight = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.32, 0.08), lightMaterial);
    sideLight.position.set(x, 1.25, 2.23);
    target.add(sideLight);
  }

  const stand = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.34, 0.5), new THREE.MeshStandardMaterial({ color: "#70583f" }));
  stand.position.set(0, 0.25, 2.58);
  target.add(stand);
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
  for (const seat of SEAT_TRANSFORMS) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.025, 28),
      new THREE.MeshStandardMaterial({ color: "#f6d66f", emissive: "#000000", roughness: 0.45 })
    );
    mesh.position.set(seat.x, 0.035, seat.z + 0.48);
    scene.add(mesh);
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
      material.color.set("#facc15");
      material.emissive.set("#f59e0b");
      material.emissiveIntensity = 0.7;
    } else if (seat.occupantId) {
      material.color.set("#34d399");
      material.emissive.set("#047857");
      material.emissiveIntensity = 0.35;
    } else {
      material.color.set("#e5e7eb");
      material.emissive.set("#000000");
      material.emissiveIntensity = 0;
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
    context.fillStyle = "rgba(24, 33, 47, 0.88)";
    context.roundRect(8, 10, 240, 44, 12);
    context.fill();
    context.fillStyle = "#ffffff";
    context.font = "700 24px sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, 128, 33);
  }
  return new THREE.CanvasTexture(canvas);
}

function updateCamera(camera: THREE.PerspectiveCamera, pose: PlayerPose, yaw: number) {
  const offset = new THREE.Vector3(Math.sin(yaw) * -CAMERA_DISTANCE, CAMERA_HEIGHT, Math.cos(yaw) * -CAMERA_DISTANCE);
  camera.position.set(pose.x + offset.x, CAMERA_HEIGHT, pose.z + offset.z);
  camera.lookAt(pose.x, 0.8, pose.z);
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
