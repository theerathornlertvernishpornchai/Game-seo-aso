import { Game as MainGame } from './scenes/Game';
import { MARKET_HEIGHT, MARKET_WIDTH, MarketRun } from './scenes/MarketRun';
import { AUTO, Game, Scale } from 'phaser';
import { Preloader } from './scenes/Preloader';

const StartGame = (parent: string) => {
    const arcade = new URLSearchParams(window.location.search).get('mode') === 'arcade';
    return new Game({
        type: AUTO,
        width: arcade ? 1024 : MARKET_WIDTH,
        height: arcade ? 768 : MARKET_HEIGHT,
        parent,
        backgroundColor: '#121e29',
        scale: {
            mode: Scale.FIT,
            autoCenter: Scale.CENTER_BOTH
        },
        scene: [new Preloader(arcade), arcade ? MainGame : MarketRun]
    });
}

export default StartGame;
