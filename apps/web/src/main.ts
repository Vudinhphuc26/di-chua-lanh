import Phaser from 'phaser';
import type { TripState } from '@dichualanh/shared';
import { AirportTransitScene } from './scenes/AirportTransitScene';
import { GoldenBridgeCheckinScene } from './scenes/GoldenBridgeCheckinScene';
import { HomePackingScene } from './scenes/HomePackingScene';
import { coopClient } from './services/CoopClient';
import { gameStore } from './state/gameStore';
import './style.css';

gameStore.syncHudDom();

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'phaser-container',
  width: 1920,
  height: 1080,
  backgroundColor: '#f5dfba',
  antialias: true,
  roundPixels: false,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    preserveDrawingBuffer: true,
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    powerPreference: 'high-performance',
  },
  scene: [HomePackingScene, AirportTransitScene, GoldenBridgeCheckinScene],
};

const game = new Phaser.Game(config);

const stageViewport = document.querySelector<HTMLElement>('.stage-viewport');
const syncCanvasFit = () => {
  if (!stageViewport) return;
  const availW = Math.max(160, Math.floor(stageViewport.clientWidth));
  const availH = Math.max(90, Math.floor(stageViewport.clientHeight));
  game.scale.setParentSize(availW, availH);
  game.scale.refresh();
};

if (stageViewport && typeof ResizeObserver !== 'undefined') {
  let rafId = 0;
  const observer = new ResizeObserver(() => {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(syncCanvasFit);
  });
  observer.observe(stageViewport);
  window.requestAnimationFrame(syncCanvasFit);
}

const SCENE_KEY_MAP: Record<TripState['currentScene'], string> = {
  home: 'HomePackingScene',
  airport: 'AirportTransitScene',
  golden_bridge: 'GoldenBridgeCheckinScene',
};

gameStore.setSceneChangeHandler((nextScene) => {
  const targetKey = SCENE_KEY_MAP[nextScene];
  for (const active of game.scene.getScenes(true)) {
    if (active.scene.key !== targetKey) {
      active.scene.start(targetKey);
      return;
    }
  }
  game.scene.start(targetKey);
});

// Tự động vào phòng Co-op nếu mở bằng link mời (?room=XXXXXX)
const initialRoomCode = new URLSearchParams(window.location.search).get('room');
if (initialRoomCode) {
  void coopClient.connectToRoom(initialRoomCode).catch((err) => {
    gameStore.trip.lastEventMessage = (err as Error).message;
    gameStore.syncHudDom();
  });
}
