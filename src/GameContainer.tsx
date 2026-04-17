import { Types, Game as PhaserGame, Scale } from "phaser";
import React, { Component } from "react";
import Bootloader from "./scenes/Bootloader";
import Outro from "./scenes/Outro";
import Splash from "./scenes/Splash";
import Transition from "./scenes/Transition";
import MainGame from "./scenes/MainGame";

const config: Types.Core.GameConfig = {
  width: 1000,
  height: 800,
  scale: {
    mode: Scale.FIT,
    autoCenter: Scale.CENTER_BOTH,
  },
  autoRound: false,
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 300 },
      //debug: true,
    },
  },
  parent: 'game',
  title: 'Wallhammer',
  scene: [Bootloader, Splash, Transition, MainGame, Outro],
};

interface GameProps {
  initializeGame(game: PhaserGame | null): void;
  game: PhaserGame | null;
}

export default class GameContainer extends Component<GameProps> {
  componentDidMount() {
    this.props.initializeGame(new PhaserGame(config));
  }
  render() {
    return <div id="game" />;
  }
}
