export const STATE = {
  IDLE: "idle",
  WAITING: "waiting",
  READY: "ready",
  RESULT: "result",
  FAILED: "failed",
};

const MIN_DELAY_MS = 1000;
const MAX_DELAY_MS = 12000;

export class ReactionGame {
  constructor({ onStateChange }) {
    this.state = STATE.IDLE;
    this.onStateChange = onStateChange;
    this.timerId = null;
    this.readyAt = 0;
  }

  start() {
    this._setState(STATE.WAITING);
    const delay = MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS);
    this.timerId = setTimeout(() => {
      this.readyAt = performance.now();
      this._setState(STATE.READY);
    }, delay);
  }

  handleClick() {
    switch (this.state) {
      case STATE.IDLE:
        this.start();
        break;
      case STATE.WAITING:
        clearTimeout(this.timerId);
        this._setState(STATE.FAILED);
        break;
      case STATE.READY: {
        const ms = Math.round(performance.now() - this.readyAt);
        this._setState(STATE.RESULT, { ms });
        break;
      }
      case STATE.FAILED:
        this.reset();
        break;
      default:
        break;
    }
  }

  reset() {
    clearTimeout(this.timerId);
    this._setState(STATE.IDLE);
  }

  _setState(state, payload) {
    this.state = state;
    this.onStateChange(state, payload);
  }
}
