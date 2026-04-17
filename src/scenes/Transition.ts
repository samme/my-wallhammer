import { Scene, GameObjects } from "phaser";
import { SceneData } from "./MainGame";

export type TransitionData = SceneData & { next: string }

export default class Transition extends Scene implements TransitionData {
    name: string;
    number: number;
    next: string;
    width: number;
    center_width: number;
    height: number;
    center_height: number;
    scoreCoins: GameObjects.BitmapText;
    scoreCoinsLogo: GameObjects.Sprite;
    constructor() {
        super("Transition");
    }
    init(data: TransitionData) {
        this.name = data.name;
        this.number = data.number;
        this.next = data.next;
    }
    create() {
        const messages = ["TUTORIAL", "STAGE 1", "STAGE 2", "STAGE 3", "STAGE 4"];
        this.width = +this.sys.game.config.width;
        this.height = +this.sys.game.config.height;
        this.center_width = this.width / 2;
        this.center_height = this.height / 2;

        if (this.number === 5) this.loadOutro();

        this.addScore();

        this.add.sprite(this.center_width, this.center_height - 170, "walt");
        this.add
            .bitmapText(
                this.center_width,
                this.center_height - 20,
                "mario",
                messages[this.number],
                40
            )
            .setOrigin(0.5);
        this.add
            .bitmapText(
                this.center_width,
                this.center_height + 20,
                "mario",
                "Ready?",
                30
            )
            .setOrigin(0.5);
        this.input.keyboard!.on("keydown-ENTER", () => this.loadNext(), this);
        this.input.keyboard!.on("keydown-SPACE", () => this.loadNext(), this);
        this.time.delayedCall(
            3000,
            () => {
                this.loadNext();
            },
            undefined,
            this
        );
    }

    loadNext() {
        this.scene.start("Game", { name: this.name, number: this.number });
    }

    loadOutro() {
        this.scene.start("Outro", { name: this.name, number: this.number });
    }

    addScore() {
        this.scoreCoins = this.add
            .bitmapText(
                this.center_width + 32,
                this.center_height - 100,
                "mario",
                "x" + this.registry.get("coins"),
                30
            )
            .setDropShadow(0, 4, 0x222222, 0.9)
            .setOrigin(0.5)
            .setScrollFactor(0);
        this.scoreCoinsLogo = this.add
            .sprite(this.center_width - 32, this.center_height - 100, "Coin")
            .setScale(0.7)
            .setOrigin(0.5)
            .setScrollFactor(0);
        if (!this.anims.get('coinscore')) {
            this.anims.create({
                key: "coinscore",
                frames: this.anims.generateFrameNumbers("Coin", { start: 0, end: 7 }),
                frameRate: 8,
            })
        }
        this.scoreCoinsLogo.play({ key: "coinscore", repeat: -1 });
    }
}