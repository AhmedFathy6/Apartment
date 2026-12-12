import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PointerLockControls } from '@react-three/drei';
import { CapsuleCollider, RigidBody, useAfterPhysicsStep, useBeforePhysicsStep } from '@react-three/rapier';
import type { RapierRigidBody } from '@react-three/rapier';
import { Vector3 } from 'three';
import { SOFA } from '../../data/furnitureForms';
import { SPAWN_WORLD, roomAt, toPlanX } from '../../data/plan';
import { SEATS, SIT_RADIUS, seatWorld, seatYaw, seatedEyeHeight } from '../../data/seats';
import { useKeyboard } from '../../hooks/useKeyboard';
import { IS_TOUCH } from '../../lib/device';
import { touchInput } from '../../store/touchInput';
import { playerState, useStore } from '../../store/useStore';

/**
 * FIRST-PERSON CAMERA + CHARACTER CONTROLLER
 * ------------------------------------------
 * The player is a dynamic Rapier rigid body with a capsule collider:
 *   • gravity keeps it on the floor slab
 *   • wall / furniture colliders stop it — no walking through walls
 *   • rotation is locked so the capsule never tips over
 *
 * Each physics step we steer the body's horizontal velocity towards the
 * direction requested by the keyboard (exponential smoothing → soft
 * acceleration and braking). After the step the camera is snapped to the
 * capsule's eye position. Mouse look is handled by drei's
 * <PointerLockControls/>, which rotates the same camera.
 *
 * Controls:  W/A/S/D or ↑/↓ = move · mouse or ←/→ (Q/E) = look · Shift = run
 *            Space = jump · Esc = release the mouse
 * Touch:     on-screen joystick = move · drag = look (see TouchControls.tsx);
 *            pointer lock is not used on touch devices.
 *
 * SITTING: near a seat (data/seats.ts) the HUD offers "Sit" (key X). While
 * seated the body stays where it stood; only the camera moves to the seat
 * at seated eye height and turns to face the way the seat faces. Mouse /
 * drag look still works; X or any movement input stands up again.
 */

const CAPSULE_RADIUS = 0.25;
const CAPSULE_HALF_HEIGHT = 0.55; // cylinder part → total height 1.60 m
const BODY_CENTRE_Y = CAPSULE_HALF_HEIGHT + CAPSULE_RADIUS; // 0.80 m when standing on the floor
const EYE_OFFSET = 0.82; // eye height ≈ 1.62 m
const RUN_MULTIPLIER = 1.8;
const ACCELERATION = 12; // higher = snappier response
const KEY_TURN_SPEED = 1.9; // rad/s for arrow-key turning
const JUMP_SPEED = 3.4;
const TOUCH_LOOK_SPEED = 0.0055; // radians per dragged CSS pixel
const MAX_PITCH = 1.45; // ≈ 83°, never flip over

export function Player(): JSX.Element {
  const body = useRef<RapierRigidBody>(null);
  const keys = useKeyboard();
  const camera = useThree((s) => s.camera);
  const setLocked = useStore((s) => s.setLocked);

  // Scratch vectors, reused every frame (no garbage).
  const forward = useRef(new Vector3());
  const right = useRef(new Vector3());
  const wish = useRef(new Vector3());

  /** Rotates the camera to a compass heading (yaw), keeping it level. */
  const setYaw = (yaw: number): void => {
    camera.rotation.order = 'YXZ';
    camera.rotation.set(0, yaw, 0);
  };

  useEffect(() => {
    setYaw(SPAWN_WORLD.yaw);
    camera.position.set(SPAWN_WORLD.x, BODY_CENTRE_Y + EYE_OFFSET, SPAWN_WORLD.z);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera]);

  // Sitting down: turn to face the way the seat faces.
  const seatedId = useStore((s) => s.seatedId);
  useEffect(() => {
    const seat = SEATS.find((s) => s.id === seatedId);
    if (seat) setYaw(seatYaw(seat));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seatedId]);

  // Keyboard turning (works without pointer lock, e.g. on a trackpad) and touch look.
  useFrame((_, delta) => {
    const k = keys.current;
    const turn = (k.has('ArrowLeft') || k.has('KeyQ') ? 1 : 0) - (k.has('ArrowRight') || k.has('KeyE') ? 1 : 0);
    camera.rotation.order = 'YXZ';
    if (turn !== 0) camera.rotation.y += turn * KEY_TURN_SPEED * Math.min(delta, 0.05);

    if (touchInput.lookDX !== 0 || touchInput.lookDY !== 0) {
      camera.rotation.y -= touchInput.lookDX * TOUCH_LOOK_SPEED;
      camera.rotation.x = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, camera.rotation.x - touchInput.lookDY * TOUCH_LOOK_SPEED));
      touchInput.lookDX = 0;
      touchInput.lookDY = 0;
    }
  });

  useBeforePhysicsStep((world) => {
    const rb = body.current;
    if (!rb) return;
    const dt = world.timestep;
    const { speed, teleportTarget, clearTeleport } = useStore.getState();

    // --- Teleport requests (reset button, mini-map click) -----------------
    if (teleportTarget) {
      rb.setTranslation({ x: teleportTarget.x, y: BODY_CENTRE_Y + 0.02, z: teleportTarget.z }, true);
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      if (teleportTarget.yaw !== undefined) setYaw(teleportTarget.yaw);
      clearTeleport();
      return;
    }

    // --- Desired direction on the horizontal plane ------------------------
    const k = keys.current;
    // Keyboard (digital) + touch joystick (analog), combined.
    const moveZ = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) - touchInput.moveY;
    const moveX = (k.has('KeyD') ? 1 : 0) - (k.has('KeyA') ? 1 : 0) + touchInput.moveX;

    camera.getWorldDirection(forward.current);
    forward.current.y = 0;
    forward.current.normalize();
    right.current.set(-forward.current.z, 0, forward.current.x); // forward rotated 90° clockwise

    // Seated: stay put; any movement input means "stand up".
    if (useStore.getState().seatedId) {
      if (Math.abs(moveZ) + Math.abs(moveX) > 0.25) {
        useStore.getState().stand();
      } else {
        rb.setLinvel({ x: 0, y: rb.linvel().y, z: 0 }, true);
        return;
      }
    }

    wish.current.set(0, 0, 0).addScaledVector(forward.current, moveZ).addScaledVector(right.current, moveX);
    if (wish.current.lengthSq() > 0) {
      const run = k.has('ShiftLeft') || k.has('ShiftRight') ? RUN_MULTIPLIER : 1;
      // Clamp to length 1 (diagonals not faster) but keep a gentle joystick push slow.
      if (wish.current.lengthSq() > 1) wish.current.normalize();
      wish.current.multiplyScalar(speed * run);
    }

    // --- Smooth walking: ease the current velocity towards the target -----
    const v = rb.linvel();
    const blend = 1 - Math.exp(-ACCELERATION * dt);
    let vy = v.y;
    const grounded = rb.translation().y < BODY_CENTRE_Y + 0.03 && Math.abs(v.y) < 0.2;
    if (k.has('Space') && grounded) vy = JUMP_SPEED;
    rb.setLinvel({ x: v.x + (wish.current.x - v.x) * blend, y: vy, z: v.z + (wish.current.z - v.z) * blend }, true);
  });

  useAfterPhysicsStep(() => {
    const rb = body.current;
    if (!rb) return;
    const p = rb.translation();

    // Safety net: if the body ever leaves the world, put it back at the entrance.
    if (p.y < -3 || !Number.isFinite(p.y)) {
      useStore.getState().resetCamera();
      return;
    }

    const state = useStore.getState();
    const seat = state.seatedId ? SEATS.find((s) => s.id === state.seatedId) : undefined;

    // Camera follows the capsule at eye height — or sits on the chosen seat.
    let cx = p.x;
    let cz = p.z;
    if (seat) {
      const w = seatWorld(seat);
      cx = w.x;
      cz = w.z;
      camera.position.set(cx, seatedEyeHeight(seat.kind, SOFA[state.style].seatH), cz);
    } else {
      camera.position.set(p.x, p.y + EYE_OFFSET, p.z);
    }

    // Publish position + heading for the mini-map and HUD.
    camera.getWorldDirection(forward.current);
    playerState.x = cx;
    playerState.z = cz;
    playerState.yaw = Math.atan2(-forward.current.x, -forward.current.z);

    const room = roomAt(toPlanX(cx), cz); // room data is in plan coordinates
    if (room && room.id !== state.currentRoom) state.setCurrentRoom(room.id);

    // Closest seat within reach → "Sit" prompt.
    let near: string | null = null;
    if (!seat && state.showFurniture) {
      let best = SIT_RADIUS * SIT_RADIUS;
      for (const s of SEATS) {
        const w = seatWorld(s);
        const d = (w.x - p.x) ** 2 + (w.z - p.z) ** 2;
        if (d < best) {
          best = d;
          near = s.id;
        }
      }
    }
    if (near !== state.nearSeatId) state.setNearSeat(near);
  });

  return (
    <>
      <RigidBody
        ref={body}
        type="dynamic"
        colliders={false}
        position={[SPAWN_WORLD.x, BODY_CENTRE_Y + 0.02, SPAWN_WORLD.z]}
        enabledRotations={[false, false, false]}
        canSleep={false}
        ccd
        linearDamping={0}
      >
        <CapsuleCollider args={[CAPSULE_HALF_HEIGHT, CAPSULE_RADIUS]} friction={0} restitution={0} />
      </RigidBody>

      {/* Mouse look. Clicking the start overlay locks the pointer; Esc releases it. */}
      {!IS_TOUCH && (
        <PointerLockControls selector="#start-overlay" onLock={() => setLocked(true)} onUnlock={() => setLocked(false)} />
      )}
    </>
  );
}
