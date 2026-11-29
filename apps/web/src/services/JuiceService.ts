import Phaser from 'phaser';

export type FeedbackTier = 'small' | 'medium' | 'large';

const TRAUMA_AMOUNT: Record<FeedbackTier, number> = {
  small: 0.16,
  medium: 0.42,
  large: 0.78,
};

/**
 * Hệ thống Game Feel 3 tầng chuẩn skill `game-feel`:
 * Trauma-based camera shake, overlap-safe hit-stop, squash & stretch, particle bursts & floating popups.
 */
class JuiceService {
  public reduceMotion = false;
  private trauma = 0;
  private shakeTime = 0;
  private hitStopId = 0;
  private scaleTweens = new WeakMap<object, Phaser.Tweens.Tween>();

  constructor() {
    if (typeof window !== 'undefined') {
      this.reduceMotion = window.localStorage.getItem('dcl_reduce_motion') === '1';
    }
  }

  public toggleReduceMotion(): boolean {
    this.reduceMotion = !this.reduceMotion;
    window.localStorage.setItem('dcl_reduce_motion', this.reduceMotion ? '1' : '0');
    if (this.reduceMotion) {
      this.trauma = 0;
    }
    return this.reduceMotion;
  }

  public addTrauma(tier: FeedbackTier): void {
    if (this.reduceMotion) return;
    this.trauma = Math.min(1, this.trauma + TRAUMA_AMOUNT[tier]);
  }

  public stepTrauma(scene: Phaser.Scene, realDeltaSec: number): void {
    const cam = scene.cameras?.main;
    if (!cam) return;

    if (this.trauma <= 0 || this.reduceMotion) {
      if (cam.scrollX !== 0 || cam.scrollY !== 0) {
        cam.setScroll(0, 0);
      }
      return;
    }

    const decay = 1.6;
    this.trauma = Math.max(0, this.trauma - decay * realDeltaSec);
    const shake = this.trauma * this.trauma;
    this.shakeTime += realDeltaSec * 32;

    const maxOffset = 26;
    const ox = maxOffset * shake * Math.sin(this.shakeTime * 1.7);
    const oy = maxOffset * 0.7 * shake * Math.sin(this.shakeTime * 2.3);
    cam.setScroll(ox, oy);

    if (this.trauma === 0) {
      cam.setScroll(0, 0);
    }
  }

  /**
   * Hit-stop chống kẹt timeScale khi nhiều đòn trúng liên tiếp (real-time timer).
   */
  public hitStop(scene: Phaser.Scene, durationMs = 55, slowScale = 0.08): void {
    if (this.reduceMotion || !scene?.time) return;
    this.hitStopId += 1;
    const myId = this.hitStopId;
    scene.time.timeScale = slowScale;
    scene.tweens.timeScale = slowScale;

    window.setTimeout(() => {
      if (myId === this.hitStopId && scene && scene.time && scene.tweens) {
        scene.time.timeScale = 1.0;
        scene.tweens.timeScale = 1.0;
      }
    }, durationMs);
  }

  public popScale(
    scene: Phaser.Scene,
    target: Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Transform,
    sx = 1.24,
    sy = 0.8,
    duration = 200,
  ): void {
    if (!scene?.tweens || !target) return;
    const prev = this.scaleTweens.get(target);
    if (prev) {
      prev.stop();
    }
    target.setScale(sx, sy);
    const tw = scene.tweens.add({
      targets: target,
      scaleX: 1,
      scaleY: 1,
      duration,
      ease: 'Back.Out',
    });
    this.scaleTweens.set(target, tw);
  }

  public flyItemArc(
    scene: Phaser.Scene,
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    textureKey: string,
    onArrive?: () => void,
  ): void {
    if (!scene?.add || !scene.textures.exists(textureKey)) {
      onArrive?.();
      return;
    }

    const ghost = scene.add.image(fromX, fromY, textureKey).setDepth(5500).setScale(0.75);
    const midX = (fromX + toX) / 2;
    const midY = Math.min(fromY, toY) - 140;

    scene.tweens.add({
      targets: ghost,
      x: midX,
      y: midY,
      angle: 140,
      scale: 0.95,
      duration: 140,
      ease: 'Quad.Out',
      onComplete: () => {
        if (!scene?.tweens) {
          ghost.destroy();
          onArrive?.();
          return;
        }
        scene.tweens.add({
          targets: ghost,
          x: toX,
          y: toY,
          angle: 360,
          scale: 0.4,
          duration: 150,
          ease: 'Quad.In',
          onComplete: () => {
            ghost.destroy();
            if (scene.textures.exists('fx_dust')) {
              const puff = scene.add.particles(toX, toY, 'fx_dust', {
                speed: { min: 80, max: 210 },
                scale: { start: 0.65, end: 0 },
                alpha: { start: 0.85, end: 0 },
                lifespan: 280,
                emitting: false,
              });
              puff.setDepth(5400);
              puff.explode(10);
              scene.time.delayedCall(340, () => puff.destroy());
            }
            onArrive?.();
          },
        });
      },
    });
  }

  public burstImpactParticles(
    scene: Phaser.Scene,
    x: number,
    y: number,
    calloutText?: string,
  ): void {
    if (!scene?.add) return;

    if (scene.textures.exists('fx_star')) {
      const stars = scene.add.particles(x, y, 'fx_star', {
        speed: { min: 200, max: 440 },
        angle: { min: 0, max: 360 },
        scale: { start: 1.0, end: 0 },
        rotate: { min: 0, max: 360 },
        lifespan: 440,
        gravityY: 420,
        emitting: false,
      });
      stars.setDepth(6100);
      stars.explode(14);
      scene.time.delayedCall(520, () => stars.destroy());
    }

    if (calloutText) {
      const tag = scene.add
        .text(x, y - 64, calloutText, {
          fontFamily: '"Be Vietnam Pro", "Segoe UI", sans-serif',
          fontSize: '46px',
          fontStyle: 'bold',
          color: '#e05a47',
          stroke: '#fff8ea',
          strokeThickness: 10,
          resolution: 2,
        })
        .setOrigin(0.5)
        .setDepth(6200)
        .setScale(0.4);

      scene.tweens.add({
        targets: tag,
        scale: 1.15,
        y: y - 135,
        duration: 240,
        ease: 'Back.Out',
        onComplete: () => {
          scene.tweens.add({
            targets: tag,
            alpha: 0,
            y: y - 170,
            duration: 280,
            delay: 260,
            onComplete: () => tag.destroy(),
          });
        },
      });
    }
  }

  public spawnFloatingMoney(
    scene: Phaser.Scene,
    x: number,
    y: number,
    text: string,
    isNegative = true,
  ): void {
    if (!scene?.add) return;
    const pop = scene.add
      .text(x, y, text, {
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: '36px',
        fontStyle: 'bold',
        color: isNegative ? '#e05a47' : '#2e7d5b',
        stroke: '#fff8ea',
        strokeThickness: 8,
        resolution: 2,
      })
      .setOrigin(0.5)
      .setDepth(6200);

    scene.tweens.add({
      targets: pop,
      y: y - 120,
      alpha: 0,
      duration: 1100,
      ease: 'Cubic.Out',
      onComplete: () => pop.destroy(),
    });
  }

  public burstConfetti(scene: Phaser.Scene, x: number, y: number): void {
    if (!scene?.add || !scene.textures.exists('fx_confetti')) return;
    const emitter = scene.add.particles(x, y, 'fx_confetti', {
      speed: { min: 260, max: 620 },
      angle: { min: 210, max: 330 },
      tint: [0xe05a47, 0xf5b041, 0x2e7d5b, 0x2b8ead],
      scale: { start: 1.1, end: 0.45 },
      rotate: { min: 0, max: 360 },
      gravityY: 520,
      lifespan: 1200,
      emitting: false,
    });
    emitter.setDepth(6200);
    emitter.explode(42);
    scene.time.delayedCall(1250, () => emitter.destroy());
  }
}

export const juiceService = new JuiceService();
