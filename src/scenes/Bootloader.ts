import { Scene, GameObjects } from "phaser";

export default class Bootloader extends Scene {
    loadBar: GameObjects.Graphics;
    progressBar: GameObjects.Graphics;
    constructor() {
        super("Bootloader");
    }
    preload() {
        this.load.setPath('assets')

        this.createBars();
        this.load.on(
            "progress",
            (value: number) => {
                this.progressBar.clear();
                this.progressBar.fillStyle(0xf09937, 1);
                this.progressBar.fillRect(
                    this.cameras.main.width / 4,
                    this.cameras.main.height / 2 - 16,
                    (this.cameras.main.width / 2) * value,
                    16
                );
            },
            this
        );

        this.load.on(
            "complete",
            () => {
                this.scene.start("Splash");
            },
            this
        );

        Array(5)
            .fill(0)
            .forEach((_, i) => {
                this.load.audio(`music${i}`, `sounds/music${i}.mp3`);
            });

        this.load.image("pello", "images/pello.png");
        this.load.image("landscape", "images/landscape.png");

        this.load.audio("build", "sounds/build.mp3");
        this.load.audio("coin", "sounds/coin.mp3");
        this.load.audio("death", "sounds/death.mp3");
        this.load.audio("jump", "sounds/jump.mp3");
        this.load.audio("kill", "sounds/kill.mp3");
        this.load.audio("land", "sounds/land.mp3");
        this.load.audio("lunchbox", "sounds/lunchbox.mp3");
        this.load.audio("prize", "sounds/prize.mp3");
        this.load.audio("stone_fail", "sounds/stone_fail.mp3");
        this.load.audio("stone", "sounds/stone.mp3");
        this.load.audio("foedeath", "sounds/foedeath.mp3");
        this.load.audio("stage", "sounds/stage.mp3");
        this.load.audio("splash", "sounds/splash.mp3");

        Array(2)
            .fill(0)
            .forEach((_, i) => {
                this.load.image(`brick${i}`, `images/brick${i}.png`);
            });

        Array(5)
            .fill(0)
            .forEach((_, i) => {
                this.load.image(
                    `platform${i + 2}`
                    ,
                    `images/platform${i + 2}.png`
                );
            });

        this.load.bitmapFont(
            "mario",
            "fonts/mario.png",
            "fonts/mario.xml"
        );

        this.load.spritesheet("walt", "images/walt.png", {
            frameWidth: 64,
            frameHeight: 64,
        });

        Array(5)
            .fill(0)
            .forEach((_, i) => {
                this.load.tilemapTiledJSON(`scene${i}`
                    , `maps/scene${i}.json`);
            });

        this.load.image("softbricks", "maps/softbricks.png");
        this.load.image("bricks", "maps/bricks.png");
        this.load.image("background", "maps/background.png");

        this.load.image("Chain", "images/chain.png");

        this.load.spritesheet("Bat", "images/bat.png", {
            frameWidth: 32,
            frameHeight: 32,
        });
        this.load.spritesheet("Zombie", "images/zombie.png", {
            frameWidth: 64,
            frameHeight: 64,
        });
        this.load.spritesheet("Coin", "images/coin.png", {
            frameWidth: 64,
            frameHeight: 64,
        });
        this.load.spritesheet("Lunchbox", "images/lunchbox.png", {
            frameWidth: 64,
            frameHeight: 64,
        });
        this.load.spritesheet("Hammer", "images/hammer.png", {
            frameWidth: 64,
            frameHeight: 64,
        });
        this.load.spritesheet("Speed", "images/speed.png", {
            frameWidth: 64,
            frameHeight: 64,
        });
        this.load.spritesheet("Boots", "images/boots.png", {
            frameWidth: 64,
            frameHeight: 64,
        });
        this.load.spritesheet("Star", "images/star.png", {
            frameWidth: 64,
            frameHeight: 64,
        });
        this.load.bitmapFont(
            "hammerfont",
            "fonts/hammer.png",
            "fonts/hammer.xml"
        );
        this.registry.set("score", 0);
        this.registry.set("coins", 0);
    }
    createBars() {
        this.loadBar = this.add.graphics();
        this.loadBar.fillStyle(0xca6702, 1);
        this.loadBar.fillRect(
            this.cameras.main.width / 4 - 2,
            this.cameras.main.height / 2 - 18,
            this.cameras.main.width / 2 + 4,
            20
        );
        this.progressBar = this.add.graphics();
    }
}