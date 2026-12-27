import * as THREE from 'three';

export interface OrbitState {
  yaw: number;
  pitch: number;
  distance: number;
  targetYaw: number;
  targetPitch: number;
  targetDistance: number;
}

export class PhotoModeController {
  private active = false;
  private domElement: HTMLElement | null = null;
  private dragging = false;
  private lastX = 0;
  private lastY = 0;

  readonly orbit: OrbitState = {
    yaw: -0.62,
    pitch: 0.24,
    distance: 6.4,
    targetYaw: -0.62,
    targetPitch: 0.24,
    targetDistance: 6.4,
  };

  private readonly onPointerDown = (e: PointerEvent): void => {
    if (!this.active) return;
    this.dragging = true;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
  };

  private readonly onPointerMove = (e: PointerEvent): void => {
    if (!this.active || !this.dragging) return;
    const dx = e.clientX - this.lastX;
    const dy = e.clientY - this.lastY;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
    this.orbit.targetYaw -= dx * 0.008;
    this.orbit.targetPitch = THREE.MathUtils.clamp(
      this.orbit.targetPitch + dy * 0.006,
      0.06,
      0.95
    );
  };

  private readonly onPointerUp = (): void => {
    this.dragging = false;
  };

  private readonly onWheel = (e: WheelEvent): void => {
    if (!this.active) return;
    e.preventDefault();
    this.orbit.targetDistance = THREE.MathUtils.clamp(
      this.orbit.targetDistance + e.deltaY * 0.004,
      3.8,
      11.0
    );
  };

  attach(el: HTMLElement): void {
    this.detach();
    this.domElement = el;
    el.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    el.addEventListener('wheel', this.onWheel, { passive: false });
  }

  setEnabled(enabled: boolean): void {
    this.active = enabled;
    if (!enabled) this.dragging = false;
  }

  isEnabled(): boolean {
    return this.active;
  }

  resetOrbit(): void {
    this.orbit.targetYaw = -0.62;
    this.orbit.targetPitch = 0.24;
    this.orbit.targetDistance = 6.4;
  }

  update(dt: number, snap = false): void {
    if (snap) {
      this.orbit.yaw = this.orbit.targetYaw;
      this.orbit.pitch = this.orbit.targetPitch;
      this.orbit.distance = this.orbit.targetDistance;
      return;
    }
    this.orbit.yaw = THREE.MathUtils.damp(this.orbit.yaw, this.orbit.targetYaw, 8, dt);
    this.orbit.pitch = THREE.MathUtils.damp(this.orbit.pitch, this.orbit.targetPitch, 8, dt);
    this.orbit.distance = THREE.MathUtils.damp(
      this.orbit.distance,
      this.orbit.targetDistance,
      8,
      dt
    );
  }

  captureDataUrl(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera
  ): string | null {
    try {
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL('image/png');
    } catch {
      return null;
    }
  }

  downloadPng(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    filename = 'initial-k-genting-photo.png'
  ): string | null {
    const dataUrl = this.captureDataUrl(renderer, scene, camera);
    if (!dataUrl || typeof document === 'undefined') return dataUrl;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return dataUrl;
  }

  detach(): void {
    if (this.domElement) {
      this.domElement.removeEventListener('pointerdown', this.onPointerDown);
      this.domElement.removeEventListener('wheel', this.onWheel);
      this.domElement = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointermove', this.onPointerMove);
      window.removeEventListener('pointerup', this.onPointerUp);
      window.removeEventListener('pointercancel', this.onPointerUp);
    }
    this.dragging = false;
  }
}
