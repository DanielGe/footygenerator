import { gsap } from "gsap";

type TimelineOptions = {
  repeat?: number;
  yoyo?: boolean;
};

type Keyframe = {
  targetId: string;
  props: gsap.TweenVars;
  at: number;
};

export class TimelineBuilder {
  private readonly timeline = gsap.timeline({ paused: true });

  constructor(options?: TimelineOptions) {
    this.timeline.vars = { ...this.timeline.vars, repeat: options?.repeat ?? 0, yoyo: options?.yoyo ?? false };
  }

  addKeyframe({ targetId, props, at }: Keyframe) {
    const target = document.getElementById(targetId);
    if (!target) return;
    this.timeline.to(target, props, at);
  }

  play() {
    void this.timeline.play(0);
  }

  pause() {
    this.timeline.pause();
  }

  reset() {
    this.timeline.seek(0).pause();
  }
}
