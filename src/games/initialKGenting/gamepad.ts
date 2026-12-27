import type { InputState } from './types';

export interface GamepadPollResult {
  connected: boolean;
  name: string | null;
  input: InputState;
  cycleCameraPressed: boolean;
  pausePressed: boolean;
}

const DEADZONE = 0.14;

function applyDeadzone(value: number, deadzone = DEADZONE): number {
  const abs = Math.abs(value);
  if (abs < deadzone) return 0;
  const scaled = (abs - deadzone) / (1 - deadzone);
  return Math.sign(value) * Math.min(1, scaled);
}

const EMPTY_RESULT: GamepadPollResult = {
  connected: false,
  name: null,
  input: {
    throttle: 0,
    brake: 0,
    steer: 0,
    drift: false,
    boost: false,
    lookBack: false,
  },
  cycleCameraPressed: false,
  pausePressed: false,
};

export class GamepadInputPoller {
  private prevCameraBtn = false;
  private prevPauseBtn = false;
  private connectedName: string | null = null;
  private bound = false;

  private readonly onConnected = (e: GamepadEvent): void => {
    this.connectedName = e.gamepad?.id || 'Gamepad';
  };

  private readonly onDisconnected = (): void => {
    this.connectedName = null;
    this.prevCameraBtn = false;
    this.prevPauseBtn = false;
  };

  bind(): void {
    if (this.bound || typeof window === 'undefined') return;
    this.bound = true;
    window.addEventListener('gamepadconnected', this.onConnected);
    window.addEventListener('gamepaddisconnected', this.onDisconnected);
  }

  poll(): GamepadPollResult {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return EMPTY_RESULT;
    }

    let pads: (Gamepad | null)[];
    try {
      pads = navigator.getGamepads();
    } catch {
      return EMPTY_RESULT;
    }

    const pad = Array.from(pads).find((p) => p && p.connected);
    if (!pad) {
      this.connectedName = null;
      this.prevCameraBtn = false;
      this.prevPauseBtn = false;
      return EMPTY_RESULT;
    }

    this.connectedName = pad.id || this.connectedName || 'Gamepad';

    const btnVal = (idx: number): number => {
      const b = pad.buttons[idx];
      if (!b) return 0;
      return typeof b.value === 'number' ? b.value : b.pressed ? 1 : 0;
    };
    const btnPressed = (idx: number): boolean => Boolean(pad.buttons[idx]?.pressed);

    const stickX = applyDeadzone(pad.axes[0] ?? 0);
    const dpadSteer = (btnPressed(15) ? 1 : 0) - (btnPressed(14) ? 1 : 0);
    const steer = Math.abs(stickX) > 0.01 ? stickX : dpadSteer;

    const throttle = Math.max(btnVal(7), btnPressed(0) ? 1 : 0);
    const brake = Math.max(btnVal(6), btnPressed(1) ? 1 : 0);
    const drift = btnPressed(2) || btnPressed(4);
    const boost = btnPressed(3) || btnPressed(5);
    const lookBack = btnPressed(8);

    const camNow = btnPressed(12) || btnPressed(10);
    const pauseNow = btnPressed(9);

    const cycleCameraPressed = camNow && !this.prevCameraBtn;
    const pausePressed = pauseNow && !this.prevPauseBtn;
    this.prevCameraBtn = camNow;
    this.prevPauseBtn = pauseNow;

    return {
      connected: true,
      name: this.connectedName,
      input: {
        throttle,
        brake,
        steer,
        drift,
        boost,
        lookBack,
      },
      cycleCameraPressed,
      pausePressed,
    };
  }

  getConnectedInfo(): { connected: boolean; name: string | null } {
    return {
      connected: this.connectedName !== null,
      name: this.connectedName,
    };
  }

  dispose(): void {
    if (!this.bound || typeof window === 'undefined') return;
    window.removeEventListener('gamepadconnected', this.onConnected);
    window.removeEventListener('gamepaddisconnected', this.onDisconnected);
    this.bound = false;
  }
}
