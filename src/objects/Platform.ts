import { GameObjects, Physics, Scene, Math as PhaserMath } from "phaser";

export default class Platform extends GameObjects.Container {
    declare body: Physics.Arcade.Body
    chain: GameObjects.Sprite;
    platform: GameObjects.Sprite;
    constructor(scene: Scene, x: number, y: number, size = 4, demo = false) {
        super(scene, x, y);
        this.x = x;
        this.y = y;
        this.scene.add.existing(this);
        this.scene.physics.add.existing(this);
        this.body.setAllowGravity(false);
        this.body.setBounce(1);
        this.body.setSize(size * 64, 64);
        this.body.setOffset(-2, -2);

        this.body.immovable = true;
        this.body.moves = false;
        this.chain = new GameObjects.Sprite(
            this.scene,
            size * 32 - 32,
            -2048,
            "chain"
        ).setOrigin(0);
        this.add(this.chain);
        this.platform = new GameObjects.Sprite(
            this.scene,
            0,
            0,
            "platform" + size
        ).setOrigin(0);
        this.add(this.platform);

        this.init();
    }

    init() {
        const type = PhaserMath.Between(0, 7);
        let offsetX = this.x;
        let offsetY = this.y;

        switch (type) {
            case 0:
                offsetX = PhaserMath.Between(-50, 50);
                break;
            case 1:
                offsetY = PhaserMath.Between(-50, 50);
                break;
            case 2:
                offsetX = PhaserMath.Between(-100, 100);
                offsetY = PhaserMath.Between(-100, 100);
                break;
            case 3:
            case 4:
            case 5:
            case 6:
            default:
                break;
        }

        this.scene.tweens.add({
            targets: this,
            duration: PhaserMath.Between(4000, 6000),
            x: { from: this.x, to: offsetX },
            y: { from: this.y, to: offsetY },
            repeat: -1,
            yoyo: true,
        });
    }
}