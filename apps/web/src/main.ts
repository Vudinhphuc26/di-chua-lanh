import Phaser from 'phaser';
import { AirportTransitScene } from './scenes/AirportTransitScene';
import { GoldenBridgeCheckinScene } from './scenes/GoldenBridgeCheckinScene';
import { HomePackingScene } from './scenes/HomePackingScene';
import { gameStore } from './state/gameStore';
import './style.css';

gameStore.syncHudDom();

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'phaser-container',
  width: 960,
  height: 540,
  backgroundColor: '#f8ebd2',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  render: {
    preserveDrawingBuffer: true, // Cần thiết để chụp ảnh Polaroid từ canvas WebGL
  },
  scene: [HomePackingScene, AirportTransitScene, GoldenBridgeCheckinScene],
};

new Phaser.Game(config);
