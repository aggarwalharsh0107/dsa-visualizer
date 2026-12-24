/**
 * Reusable step-by-step animation player.
 * Supports Play, Pause, Step Forward, Step Backward, Reset, and dynamic speed.
 */
export class StepPlayer {
  constructor({ onRender, onStatusChange, onProgress, onFinish }) {
    this.steps = [];
    this.index = -1;
    this.playing = false;
    this.timer = null;
    this.speed = 60; // 1 (slow) to 100 (fast)
    this.onRender = onRender;
    this.onStatusChange = onStatusChange || (() => {});
    this.onProgress = onProgress || (() => {});
    this.onFinish = onFinish || (() => {});
  }

  getDelayMs() {
    const clamped = Math.max(1, Math.min(100, this.speed));
    return Math.round(620 * Math.pow(0.935, clamped));
  }

  setSpeed(speed) {
    this.speed = Number(speed);
  }

  load(steps) {
    this.pause();
    this.steps = Array.isArray(steps) ? steps : [];
    this.index = -1;
    this.onProgress(0, this.steps.length);
  }

  hasSteps() {
    return this.steps.length > 0;
  }

  isFinished() {
    return this.steps.length > 0 && this.index >= this.steps.length - 1;
  }

  play() {
    if (!this.hasSteps()) return;
    if (this.isFinished()) {
      this.index = -1;
    }
    this.playing = true;
    this.onStatusChange("running");
    this.scheduleNext();
  }

  pause() {
    this.playing = false;
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.onStatusChange(this.isFinished() ? "done" : "paused");
  }

  toggle() {
    if (this.playing) {
      this.pause();
    } else {
      this.play();
    }
  }

  stepForward() {
    if (!this.hasSteps()) return false;
    if (this.index < this.steps.length - 1) {
      this.index += 1;
      const step = this.steps[this.index];
      this.onRender(step, this.index, this.steps.length);
      this.onProgress(this.index + 1, this.steps.length);
      if (this.index === this.steps.length - 1) {
        this.playing = false;
        this.onStatusChange("done");
        this.onFinish(step);
      }
      return true;
    }
    return false;
  }

  stepBackward() {
    if (!this.hasSteps()) return false;
    this.pause();
    if (this.index > 0) {
      this.index -= 1;
      const step = this.steps[this.index];
      this.onRender(step, this.index, this.steps.length);
      this.onProgress(this.index + 1, this.steps.length);
      return true;
    }
    return false;
  }

  reset() {
    this.pause();
    this.index = -1;
    this.onProgress(0, this.steps.length);
    this.onStatusChange("ready");
  }

  clear() {
    this.pause();
    this.steps = [];
    this.index = -1;
    this.onProgress(0, 0);
    this.onStatusChange("idle");
  }

  scheduleNext() {
    if (!this.playing) return;
    const advanced = this.stepForward();
    if (advanced && this.playing) {
      this.timer = setTimeout(() => {
        this.timer = null;
        this.scheduleNext();
      }, this.getDelayMs());
    }
  }
}
