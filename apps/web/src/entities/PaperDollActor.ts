import Phaser from 'phaser';
import type { CharacterId, CharacterState, CheckinPose, OutfitId } from '@dichualanh/shared';
import { faceCamService } from '../services/FaceCamService';
import { soundManager } from '../services/SoundManager';
import { gameStore } from '../state/gameStore';

const INK = 0x582b26;
const INK_HEX = '#582b26';
const HEAD_TEX_SIZE = 320;
const FALLBACK_BODY_KEY = 'chibi_body_fallback';

/**
 * Nhân vật Chibi tỉ lệ ~1.5 đầu chuẩn 35100cfd.jpeg:
 * - Thân trên + chân trái/phải tách lớp sạch từ sprite AI (`_upper`, `_leg_l`, `_leg_r`) -> bước chân trái/phải xen kẽ tự nhiên, KHÔNG nhấp nhô lò xo!
 * - Đầu/tóc/mắt vẽ đồng bộ nét mảnh 4.6px khớp 100% với thân AI & NPC sân bay (hoặc MediaPipe AI Face-Cam).
 */
export class PaperDollActor extends Phaser.GameObjects.Container {
  public readonly charId: CharacterId;
  private shadow: Phaser.GameObjects.Ellipse;
  private bodyPivot: Phaser.GameObjects.Container;
  private leftLegImg: Phaser.GameObjects.Image;
  private rightLegImg: Phaser.GameObjects.Image;
  private bodyUpperImg: Phaser.GameObjects.Image;
  private headImage: Phaser.GameObjects.Image;
  private overlayGraphics: Phaser.GameObjects.Graphics;
  private nameTag: Phaser.GameObjects.Text;
  private bubbleBox: Phaser.GameObjects.Container;
  private bubbleText: Phaser.GameObjects.Text;
  private bubbleBg: Phaser.GameObjects.Graphics;

  private canvasTexKey: string;
  private walkPhase = 0;
  private lastStepHalfCycle = 0;
  private knockbackTimer = 0;
  private currentPose: CheckinPose = 'normal';
  private lastCharState: CharacterState;
  private currentOutfitId: OutfitId = 'denim_overalls';
  private frameCounter = 0;
  private facingLeft = false;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    charState: CharacterState,
  ) {
    super(scene, x, y);
    this.charId = charState.id;
    this.lastCharState = charState;
    this.canvasTexKey = `msfarm_${this.charId}_${scene.scene.key}_head`;

    this.shadow = scene.add.ellipse(0, 4, 92, 24, 0x582b26, 0.24);
    this.add(this.shadow);

    this.bodyPivot = scene.add.container(0, 0);
    this.add(this.bodyPivot);

    this.ensureFallbackBodyTexture();
    this.ensureDedicatedHeadTexture(charState);

    const initOutfit = charState.appearance?.outfitId ?? 'denim_overalls';
    this.currentOutfitId = initOutfit;

    // 3 lớp thân + chân trái/phải đồng tâm 320x320 (origin 0.5, 0.95 -> đặt gót chân đúng tại y=0)
    this.leftLegImg = scene.add
      .image(0, 2, this.resolveTexKey(initOutfit, '_leg_l'))
      .setOrigin(0.5, 0.95)
      .setDisplaySize(136, 136);
    this.rightLegImg = scene.add
      .image(0, 2, this.resolveTexKey(initOutfit, '_leg_r'))
      .setOrigin(0.5, 0.95)
      .setDisplaySize(136, 136);
    this.bodyUpperImg = scene.add
      .image(0, 2, this.resolveUpperKey(initOutfit))
      .setOrigin(0.5, 0.95)
      .setDisplaySize(136, 136);

    // Đầu lớn tỉ lệ ~1.5 đầu ngồi khít lên phần cổ thân
    this.headImage = scene.add.image(0, -124, this.canvasTexKey).setDisplaySize(134, 134);

    this.overlayGraphics = scene.add.graphics();

    this.bodyPivot.add([
      this.leftLegImg,
      this.rightLegImg,
      this.bodyUpperImg,
      this.headImage,
      this.overlayGraphics,
    ]);

    this.nameTag = scene.add
      .text(0, 20, charState.name, {
        fontFamily: '"Baloo 2", "Nunito", sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: INK_HEX,
        backgroundColor: '#fbf2dd',
        padding: { x: 14, y: 4 },
        resolution: 2,
      })
      .setOrigin(0.5, 0);
    this.add(this.nameTag);

    this.bubbleBox = scene.add.container(0, -242);
    this.bubbleBg = scene.add.graphics();
    this.bubbleText = scene.add
      .text(0, 0, '', {
        fontFamily: '"Baloo 2", "Nunito", sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: INK_HEX,
        align: 'center',
        wordWrap: { width: 340 },
        resolution: 2,
      })
      .setOrigin(0.5);
    this.bubbleBox.add([this.bubbleBg, this.bubbleText]);
    this.bubbleBox.setVisible(false);
    this.add(this.bubbleBox);

    this.redrawParts(charState);
    scene.add.existing(this);
    this.setDepth(this.y);
  }

  private resolveTexKey(outfit: OutfitId, suffix: '_leg_l' | '_leg_r'): string {
    const k = `body_${outfit}${suffix}`;
    return this.scene.textures.exists(k) ? k : FALLBACK_BODY_KEY;
  }

  private resolveUpperKey(outfit: OutfitId): string {
    const upper = `body_${outfit}_upper`;
    if (this.scene.textures.exists(upper)) return upper;
    const full = `body_${outfit}`;
    return this.scene.textures.exists(full) ? full : FALLBACK_BODY_KEY;
  }

  private ensureFallbackBodyTexture(): void {
    if (this.scene.textures.exists(FALLBACK_BODY_KEY)) return;
    const tex = this.scene.textures.createCanvas(FALLBACK_BODY_KEY, 320, 320);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.strokeStyle = INK_HEX;
    ctx.lineWidth = 6;
    ctx.fillStyle = '#709eb9';
    ctx.beginPath();
    ctx.roundRect(96, 95, 128, 175, 48);
    ctx.fill();
    ctx.stroke();
    tex.refresh();
  }

  private getFaceCanvasForActor(charState: CharacterState, blinkClosed: boolean): HTMLCanvasElement {
    const isLocal = this.charId === gameStore.localSlot;
    const remoteImg = isLocal ? null : gameStore.getRemoteFaceImage(this.charId);
    const appearance = charState.appearance ?? {
      outfitId: 'denim_overalls',
      hairStyle: 'long_wavy',
      hairColor: '#ffde37',
      skinTone: '#fed7b2',
      shirtColor: charState.shirtColor,
      expression: charState.fallbackFace,
      accessory: 'none',
    };
    return faceCamService.getUpdatedFaceCanvas(appearance, isLocal, remoteImg, blinkClosed);
  }

  private ensureDedicatedHeadTexture(charState: CharacterState): void {
    if (this.scene.textures.exists(this.canvasTexKey)) {
      this.scene.textures.remove(this.canvasTexKey);
    }
    const canvasTex = this.scene.textures.createCanvas(
      this.canvasTexKey,
      HEAD_TEX_SIZE,
      HEAD_TEX_SIZE,
    );
    if (canvasTex) {
      this.paintHeadOntoTexture(canvasTex, charState, false);
    }
  }

  private paintHeadOntoTexture(
    canvasTex: Phaser.Textures.CanvasTexture,
    charState: CharacterState,
    blinkClosed: boolean,
  ): void {
    const srcCanvas = this.getFaceCanvasForActor(charState, blinkClosed);
    const ctx = canvasTex.getContext();
    ctx.clearRect(0, 0, HEAD_TEX_SIZE, HEAD_TEX_SIZE);
    ctx.drawImage(srcCanvas, 0, 0, HEAD_TEX_SIZE, HEAD_TEX_SIZE);
    canvasTex.refresh();
  }

  public syncFromState(charState: CharacterState, pose: CheckinPose = 'normal'): void {
    this.lastCharState = charState;
    this.currentPose = pose;
    const isMe = this.charId === gameStore.localSlot;
    this.nameTag.setText(isMe ? `${charState.name} ★` : charState.name);
    this.redrawParts(charState);

    if (this.scene.textures.exists(this.canvasTexKey)) {
      const tex = this.scene.textures.get(this.canvasTexKey) as Phaser.Textures.CanvasTexture;
      this.paintHeadOntoTexture(tex, charState, false);
    }
  }

  public setPose(pose: CheckinPose): void {
    this.currentPose = pose;
    this.redrawParts(this.lastCharState);
  }

  public redrawParts(charState: CharacterState): void {
    const nextOutfit = charState.appearance?.outfitId ?? 'denim_overalls';
    this.currentOutfitId = nextOutfit;

    const hasSplit = this.scene.textures.exists(`body_${nextOutfit}_upper`);
    this.bodyUpperImg.setTexture(this.resolveUpperKey(nextOutfit)).setDisplaySize(136, 136);
    if (hasSplit) {
      this.leftLegImg
        .setVisible(true)
        .setTexture(this.resolveTexKey(nextOutfit, '_leg_l'))
        .setDisplaySize(136, 136);
      this.rightLegImg
        .setVisible(true)
        .setTexture(this.resolveTexKey(nextOutfit, '_leg_r'))
        .setDisplaySize(136, 136);
    } else {
      this.leftLegImg.setVisible(false);
      this.rightLegImg.setVisible(false);
    }

    const p = charState.physiology;

    if (this.currentPose === 'handstand') {
      this.bodyPivot.setScale(1, -1);
      this.bodyPivot.setPosition(0, -178);
      this.bodyPivot.setAngle(0);
    } else if (this.currentPose === 'peace') {
      this.bodyPivot.setScale(1.04, 0.98);
      this.bodyPivot.setPosition(0, -6);
      this.bodyPivot.setAngle(-6);
    } else if (this.currentPose === 'heart') {
      this.bodyPivot.setScale(1.02, 1);
      this.bodyPivot.setPosition(0, -2);
      this.bodyPivot.setAngle(4);
    } else {
      this.bodyPivot.setScale(1, 1);
      this.bodyPivot.setPosition(0, 0);
      this.bodyPivot.setAngle(0);
    }

    this.overlayGraphics.clear();
    if (this.currentPose === 'heart') {
      this.overlayGraphics.fillStyle(0xe5595d, 1);
      this.overlayGraphics.lineStyle(3, INK, 1);
      this.overlayGraphics.fillCircle(-6, -204, 10);
      this.overlayGraphics.fillCircle(6, -204, 10);
      this.overlayGraphics.fillTriangle(-15, -200, 15, -200, 0, -182);
    }
    if (p.extraShirtLayers > 0) {
      this.overlayGraphics.fillStyle(0xffe5aa, 1);
      this.overlayGraphics.lineStyle(3, INK, 1);
      this.overlayGraphics.fillRoundedRect(24, -68, 30, 24, 9);
      this.overlayGraphics.strokeRoundedRect(24, -68, 30, 24, 9);
    }
    if (p.bruiseLevel >= 1) {
      this.overlayGraphics.fillStyle(0xe5595d, 1);
      this.overlayGraphics.lineStyle(3.5, INK, 1);
      this.overlayGraphics.fillCircle(26, -170, 13);
      this.overlayGraphics.strokeCircle(26, -170, 13);
      this.overlayGraphics.fillStyle(0xffc2b8, 1);
      this.overlayGraphics.fillCircle(22, -174, 4.5);
    }
    if (p.bruiseLevel >= 2) {
      this.overlayGraphics.fillStyle(0x5b3b75, 0.72);
      this.overlayGraphics.fillEllipse(18, -118, 20, 13);
    }
    if (p.bruiseLevel >= 3) {
      this.overlayGraphics.fillStyle(0xffffff, 1);
      this.overlayGraphics.lineStyle(3, INK, 1);
      this.overlayGraphics.fillRoundedRect(-35, -108, 24, 10, 4);
      this.overlayGraphics.strokeRoundedRect(-35, -108, 24, 10, 4);
    }
    if (p.stress >= 60) {
      this.overlayGraphics.fillStyle(0x8c7b70, 0.78);
      this.overlayGraphics.fillCircle(-30, -188, 10);
      this.overlayGraphics.fillCircle(-18, -204, 8);
    }
    if (p.bladderUrgency >= 70) {
      this.overlayGraphics.fillStyle(0x5ea8dc, 0.9);
      this.overlayGraphics.fillCircle(-46, -140, 8);
    }
  }

  private spawnFootstepDust(): void {
    if (!this.scene || !this.scene.textures.exists('fx_dust')) return;
    const dust = this.scene.add
      .image(this.x + (this.facingLeft ? 14 : -14), this.y + 2, 'fx_dust')
      .setScale(0.38)
      .setAlpha(0.55)
      .setDepth(this.y - 2);
    this.scene.tweens.add({
      targets: dust,
      x: dust.x + (this.facingLeft ? 18 : -18),
      y: dust.y - 10,
      scale: 0.65,
      alpha: 0,
      duration: 320,
      ease: 'Quad.Out',
      onComplete: () => dust.destroy(),
    });
  }

  public triggerKnockback(dirX: number): void {
    this.knockbackTimer = 0.45;
    this.scene.tweens.add({
      targets: this,
      x: Phaser.Math.Clamp(this.x + dirX * 110, 140, 1780),
      angle: dirX * 26,
      duration: 180,
      yoyo: true,
      ease: 'Back.Out',
      onComplete: () => {
        this.setAngle(0);
      },
    });
  }

  public say(text: string, durationMs = 2600): void {
    this.bubbleText.setText(text);
    const w = Math.max(180, this.bubbleText.width + 36);
    const h = Math.max(58, this.bubbleText.height + 24);
    this.bubbleBg.clear();
    this.bubbleBg.fillStyle(0xfbf2dd, 0.98);
    this.bubbleBg.lineStyle(3.5, INK, 1);
    this.bubbleBg.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
    this.bubbleBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);
    this.bubbleBox.setVisible(true);

    this.scene.time.delayedCall(durationMs, () => {
      if (this.scene && this.bubbleBox) {
        this.bubbleBox.setVisible(false);
      }
    });
  }

  public stepAnimation(dtSec: number, vx: number, vy: number): void {
    this.frameCounter++;
    const blinkClosed = this.frameCounter % 150 > 143;

    if (this.frameCounter % 2 === 0 && this.scene.textures.exists(this.canvasTexKey)) {
      const tex = this.scene.textures.get(this.canvasTexKey) as Phaser.Textures.CanvasTexture;
      this.paintHeadOntoTexture(tex, this.lastCharState, blinkClosed);
    }

    if (this.knockbackTimer > 0) {
      this.knockbackTimer -= dtSec;
    }

    const speed = Math.hypot(vx, vy);
    if (speed > 2) {
      this.walkPhase += dtSec * 12.5;
      const halfCycle = Math.floor(this.walkPhase / Math.PI);
      if (halfCycle !== this.lastStepHalfCycle) {
        this.lastStepHalfCycle = halfCycle;
        if (this.charId === gameStore.localSlot) {
          soundManager.playFootstep();
        }
        this.spawnFootstepDust();
      }

      if (Math.abs(vx) > 2) {
        this.facingLeft = vx < 0;
        this.leftLegImg.setFlipX(this.facingLeft);
        this.rightLegImg.setFlipX(this.facingLeft);
        this.bodyUpperImg.setFlipX(this.facingLeft);
        this.headImage.setFlipX(this.facingLeft);
      }

      const stride = Math.sin(this.walkPhase); // -1 .. +1
      const liftL = Math.max(0, Math.cos(this.walkPhase)) * 7;
      const liftR = Math.max(0, -Math.cos(this.walkPhase)) * 7;

      // Đôi chân bước xen kẽ tiến-lùi & nhấc nhẹ khỏi sàn
      this.leftLegImg.setPosition(stride * 12, 2 - liftL);
      this.leftLegImg.setAngle(-stride * 12);
      this.rightLegImg.setPosition(-stride * 12, 2 - liftR);
      this.rightLegImg.setAngle(stride * 12);

      // Thân trên & đầu đi lướt ổn định (KHÔNG nhấp nhô lò xo!)
      if (this.currentPose !== 'handstand') {
        const settle = Math.abs(Math.sin(this.walkPhase)) * 2.4;
        this.bodyPivot.y = 0;
        this.bodyPivot.setScale(1, 1);
        this.bodyPivot.angle = (this.facingLeft ? -1 : 1) * 2.4;
        this.bodyUpperImg.y = 2 - settle;
        this.headImage.y = -124 - settle * 1.1;
      }
      this.shadow.setScale(0.95, 1);
    } else {
      this.walkPhase += dtSec * 2.8;
      // Trả mượt đôi chân về tư thế đứng nghiêm
      this.leftLegImg.x = Phaser.Math.Linear(this.leftLegImg.x, 0, 0.28);
      this.leftLegImg.y = Phaser.Math.Linear(this.leftLegImg.y, 2, 0.28);
      this.leftLegImg.angle = Phaser.Math.Linear(this.leftLegImg.angle, 0, 0.28);

      this.rightLegImg.x = Phaser.Math.Linear(this.rightLegImg.x, 0, 0.28);
      this.rightLegImg.y = Phaser.Math.Linear(this.rightLegImg.y, 2, 0.28);
      this.rightLegImg.angle = Phaser.Math.Linear(this.rightLegImg.angle, 0, 0.28);

      if (this.currentPose === 'normal') {
        const breath = Math.sin(this.walkPhase) * 1.2;
        this.bodyPivot.y = 0;
        this.bodyPivot.angle = 0;
        this.bodyPivot.setScale(1, 1);
        this.bodyUpperImg.y = 2 + breath;
        this.headImage.y = -124 + breath;
      }
      this.shadow.setScale(1, 1);
    }

    this.setDepth(this.y);
  }
}
