import Phaser from 'phaser';
import type { CharacterId, CharacterState, CheckinPose } from '@dichualanh/shared';
import { faceCamService } from '../services/FaceCamService';

const LAYER_COLORS = [0xe05a47, 0x2b8ead, 0xf5b041, 0x8e44ad, 0x2e7d5b];

export class PaperDollActor extends Phaser.GameObjects.Container {
  public readonly charId: CharacterId;
  private shadow: Phaser.GameObjects.Ellipse;
  private bodyPivot: Phaser.GameObjects.Container;
  private leftLeg: Phaser.GameObjects.Graphics;
  private rightLeg: Phaser.GameObjects.Graphics;
  private torso: Phaser.GameObjects.Graphics;
  private leftArm: Phaser.GameObjects.Graphics;
  private rightArm: Phaser.GameObjects.Graphics;
  private headImage: Phaser.GameObjects.Image;
  private overlayGraphics: Phaser.GameObjects.Graphics;
  private nameTag: Phaser.GameObjects.Text;
  private bubbleBox: Phaser.GameObjects.Container;
  private bubbleText: Phaser.GameObjects.Text;
  private bubbleBg: Phaser.GameObjects.Graphics;

  private canvasTexKey: string;
  private walkPhase = 0;
  private knockbackTimer = 0;
  private currentPose: CheckinPose = 'normal';
  private lastCharState: CharacterState;
  private frameCounter = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    charState: CharacterState,
  ) {
    super(scene, x, y);
    this.charId = charState.id;
    this.lastCharState = charState;
    this.canvasTexKey = `paperdoll_face_${this.charId}_${scene.scene.key}`;

    this.shadow = scene.add.ellipse(0, 6, 56, 18, 0x2c241e, 0.28);
    this.add(this.shadow);

    this.bodyPivot = scene.add.container(0, 0);
    this.add(this.bodyPivot);

    this.leftLeg = scene.add.graphics();
    this.rightLeg = scene.add.graphics();
    this.torso = scene.add.graphics();
    this.leftArm = scene.add.graphics();
    this.rightArm = scene.add.graphics();
    this.overlayGraphics = scene.add.graphics();

    this.ensureFaceTexture(charState);
    this.headImage = scene.add.image(0, -76, this.canvasTexKey);
    this.headImage.setDisplaySize(64, 64);

    this.bodyPivot.add([
      this.leftLeg,
      this.rightLeg,
      this.leftArm,
      this.torso,
      this.rightArm,
      this.headImage,
      this.overlayGraphics,
    ]);

    this.nameTag = scene.add
      .text(0, 22, charState.name, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#2c241e',
        backgroundColor: '#fff8ea',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5, 0);
    this.add(this.nameTag);

    // Speech bubble
    this.bubbleBox = scene.add.container(0, -135);
    this.bubbleBg = scene.add.graphics();
    this.bubbleText = scene.add
      .text(0, 0, '', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#2c241e',
        align: 'center',
        wordWrap: { width: 175 },
      })
      .setOrigin(0.5);
    this.bubbleBox.add([this.bubbleBg, this.bubbleText]);
    this.bubbleBox.setVisible(false);
    this.add(this.bubbleBox);

    this.redrawParts(charState);
    scene.add.existing(this);
    this.setDepth(this.y);
  }

  private ensureFaceTexture(charState: CharacterState): void {
    const faceCanvas = faceCamService.getUpdatedFaceCanvas(
      charState.fallbackFace,
      charState.id === 'player' ? '#ffe0bd' : '#f7d1ab',
      charState.id === 'buddy',
    );
    if (this.scene.textures.exists(this.canvasTexKey)) {
      this.scene.textures.remove(this.canvasTexKey);
    }
    this.scene.textures.addCanvas(this.canvasTexKey, faceCanvas);
  }

  public syncFromState(charState: CharacterState, pose: CheckinPose = 'normal'): void {
    this.lastCharState = charState;
    this.currentPose = pose;
    this.redrawParts(charState);
  }

  public setPose(pose: CheckinPose): void {
    this.currentPose = pose;
    this.redrawParts(this.lastCharState);
  }

  public redrawParts(charState: CharacterState): void {
    const p = charState.physiology;
    const widthBonus = p.extraShirtLayers * 5;
    const torsoW = 38 + widthBonus * 2;
    const isSunburned = p.sunburnLevel > 0;
    const skinColor = isSunburned ? 0xff7b6b : 0xffdfba;

    // Legs
    this.leftLeg.clear();
    this.leftLeg.fillStyle(0x3a4e6c, 1);
    this.leftLeg.lineStyle(2.5, 0x2c241e, 1);
    this.leftLeg.fillRoundedRect(-14, -22, 11, 24, 4);
    this.leftLeg.strokeRoundedRect(-14, -22, 11, 24, 4);

    this.rightLeg.clear();
    this.rightLeg.fillStyle(0x3a4e6c, 1);
    this.rightLeg.lineStyle(2.5, 0x2c241e, 1);
    this.rightLeg.fillRoundedRect(3, -22, 11, 24, 4);
    this.rightLeg.strokeRoundedRect(3, -22, 11, 24, 4);

    // Torso (phồng lên khi mặc chồng áo ở sân bay!)
    this.torso.clear();
    this.torso.fillStyle(charState.shirtColor, 1);
    this.torso.lineStyle(3, 0x2c241e, 1);
    this.torso.fillRoundedRect(-torsoW / 2, -56, torsoW, 38, 10);
    this.torso.strokeRoundedRect(-torsoW / 2, -56, torsoW, 38, 10);

    // Các cổ áo mặc chồng nhiều lớp
    for (let i = 0; i < p.extraShirtLayers; i++) {
      const col = LAYER_COLORS[i % LAYER_COLORS.length];
      this.torso.fillStyle(col, 1);
      this.torso.fillRoundedRect(-torsoW / 2 + 4 + i * 2, -54 + i * 5, torsoW - 8 - i * 4, 8, 3);
      this.torso.strokeRoundedRect(-torsoW / 2 + 4 + i * 2, -54 + i * 5, torsoW - 8 - i * 4, 8, 3);
    }

    // Arms theo tư thế Check-in
    this.leftArm.clear();
    this.rightArm.clear();
    this.leftArm.fillStyle(skinColor, 1);
    this.rightArm.fillStyle(skinColor, 1);
    this.leftArm.lineStyle(2.5, 0x2c241e, 1);
    this.rightArm.lineStyle(2.5, 0x2c241e, 1);

    if (this.currentPose === 'heart') {
      // Giơ 2 tay vòng qua đầu tạo hình trái tim
      this.leftArm.fillRoundedRect(-torsoW / 2 - 6, -98, 12, 42, 6);
      this.leftArm.strokeRoundedRect(-torsoW / 2 - 6, -98, 12, 42, 6);
      this.rightArm.fillRoundedRect(torsoW / 2 - 6, -98, 12, 42, 6);
      this.rightArm.strokeRoundedRect(torsoW / 2 - 6, -98, 12, 42, 6);
      this.bodyPivot.setScale(1, 1);
      this.bodyPivot.setPosition(0, 0);
    } else if (this.currentPose === 'peace') {
      this.leftArm.fillRoundedRect(-torsoW / 2 - 12, -52, 12, 28, 6);
      this.leftArm.strokeRoundedRect(-torsoW / 2 - 12, -52, 12, 28, 6);
      this.rightArm.fillRoundedRect(torsoW / 2 + 2, -88, 12, 36, 6);
      this.rightArm.strokeRoundedRect(torsoW / 2 + 2, -88, 12, 36, 6);
      this.bodyPivot.setScale(1, 1);
      this.bodyPivot.setPosition(0, 0);
    } else if (this.currentPose === 'handstand') {
      this.leftArm.fillRoundedRect(-torsoW / 2 - 10, -80, 12, 34, 6);
      this.leftArm.strokeRoundedRect(-torsoW / 2 - 10, -80, 12, 34, 6);
      this.rightArm.fillRoundedRect(torsoW / 2 - 2, -80, 12, 34, 6);
      this.rightArm.strokeRoundedRect(torsoW / 2 - 2, -80, 12, 34, 6);
      this.bodyPivot.setScale(1, -1);
      this.bodyPivot.setPosition(0, -96);
    } else {
      this.leftArm.fillRoundedRect(-torsoW / 2 - 10, -52, 11, 28, 5);
      this.leftArm.strokeRoundedRect(-torsoW / 2 - 10, -52, 11, 28, 5);
      this.rightArm.fillRoundedRect(torsoW / 2 - 1, -52, 11, 28, 5);
      this.rightArm.strokeRoundedRect(torsoW / 2 - 1, -52, 11, 28, 5);
      this.bodyPivot.setScale(1, 1);
      this.bodyPivot.setPosition(0, 0);
    }

    // Overlay thương tích: Cục u đầu đỏ, mắt thâm gấu trúc, băng gạc
    this.overlayGraphics.clear();
    if (p.bruiseLevel >= 1) {
      // Cục u to đùng trên đỉnh trán
      this.overlayGraphics.fillStyle(0xe05a47, 1);
      this.overlayGraphics.lineStyle(2.5, 0x2c241e, 1);
      this.overlayGraphics.fillCircle(12, -104, 9);
      this.overlayGraphics.strokeCircle(12, -104, 9);
      this.overlayGraphics.fillStyle(0xffc2b8, 1);
      this.overlayGraphics.fillCircle(10, -106, 3);
    }
    if (p.bruiseLevel >= 2) {
      // Quầng thâm tím quanh mắt phải
      this.overlayGraphics.fillStyle(0x5b3b75, 0.72);
      this.overlayGraphics.fillEllipse(10, -78, 16, 12);
    }
    if (p.bruiseLevel >= 3) {
      // Băng gạc chữ thập trên má
      this.overlayGraphics.fillStyle(0xffffff, 1);
      this.overlayGraphics.lineStyle(2, 0x2c241e, 1);
      this.overlayGraphics.fillRoundedRect(-20, -72, 15, 7, 2);
      this.overlayGraphics.strokeRoundedRect(-20, -72, 15, 7, 2);
    }
    if (p.stress >= 60) {
      // Khói tức giận bốc trên đầu
      this.overlayGraphics.fillStyle(0x8c7b70, 0.75);
      this.overlayGraphics.fillCircle(-14, -112, 6);
      this.overlayGraphics.fillCircle(-8, -121, 5);
    }
  }

  public triggerKnockback(dirX: number): void {
    this.knockbackTimer = 0.45;
    this.scene.tweens.add({
      targets: this,
      x: Phaser.Math.Clamp(this.x + dirX * 55, 70, 890),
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
    const w = Math.max(96, this.bubbleText.width + 20);
    const h = Math.max(32, this.bubbleText.height + 14);
    this.bubbleBg.clear();
    this.bubbleBg.fillStyle(0xfffdf8, 0.98);
    this.bubbleBg.lineStyle(2.5, 0x2c241e, 1);
    this.bubbleBg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    this.bubbleBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    this.bubbleBox.setVisible(true);

    this.scene.time.delayedCall(durationMs, () => {
      if (this.scene && this.bubbleBox) {
        this.bubbleBox.setVisible(false);
      }
    });
  }

  public stepAnimation(dtSec: number, vx: number, vy: number): void {
    this.frameCounter++;
    // Cập nhật mặt webcam hoặc fallback định kỳ
    if (this.frameCounter % 2 === 0 && this.scene.textures.exists(this.canvasTexKey)) {
      const faceCanvas = faceCamService.getUpdatedFaceCanvas(
        this.lastCharState.fallbackFace,
        this.lastCharState.id === 'player' ? '#ffe0bd' : '#f7d1ab',
        this.lastCharState.id === 'buddy',
      );
      const tex = this.scene.textures.get(this.canvasTexKey) as Phaser.Textures.CanvasTexture;
      const ctx = tex.getContext();
      ctx.clearRect(0, 0, faceCanvas.width, faceCanvas.height);
      ctx.drawImage(faceCanvas, 0, 0);
      tex.refresh();
    }

    if (this.knockbackTimer > 0) {
      this.knockbackTimer -= dtSec;
    }

    const speed = Math.hypot(vx, vy);
    if (speed > 2) {
      this.walkPhase += dtSec * 13;
      const bob = Math.abs(Math.sin(this.walkPhase)) * 5;
      if (this.currentPose !== 'handstand') {
        this.bodyPivot.y = -bob;
      }
      this.leftLeg.y = Math.sin(this.walkPhase) * 4;
      this.rightLeg.y = -Math.sin(this.walkPhase) * 4;
      if (Math.abs(vx) > 2) {
        this.headImage.setFlipX(vx < 0);
      }
    } else {
      // Nhịp thở nhẹ đứng yên
      this.walkPhase += dtSec * 3;
      if (this.currentPose !== 'handstand') {
        this.bodyPivot.y = Math.sin(this.walkPhase) * 1.5;
      }
      this.leftLeg.y = 0;
      this.rightLeg.y = 0;
    }

    this.setDepth(this.y);
  }
}
