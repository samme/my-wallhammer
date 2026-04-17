import { Physics, Scene, Animations } from "phaser";

export type Foe = Physics.Arcade.Sprite & Enemy

export interface Enemy{
    turn : () => void
    death : () => void
}

export default class Bat extends Physics.Arcade.Sprite implements Enemy{
    declare body: Physics.Arcade.Body
    direction: number;
    dead: boolean;
    constructor(scene: Scene, x: number, y: number, type = "right") {
        super(scene, x, y, "Bat");
        this.name = this.texture.key;
        this.scene.physics.add.existing(this);
        this.scene.physics.world.enable(this);
        this.body.setAllowGravity(false);
        this.scene.add.existing(this);
        this.direction = type === "right" ? 1 : -1;

        this.init();
    }

    init() {
        if (!this.scene.anims.get(this.name)) {
            this.scene.anims.create({
                key: this.name,
                frames: this.scene.anims.generateFrameNumbers(this.name, {
                    start: 0,
                    end: 1,
                }),
                frameRate: 5,
                repeat: -1,
            });
        }

        if (!this.scene.anims.get(this.name + "death")) {
            this.scene.anims.create({
                key: this.name + "death",
                frames: this.scene.anims.generateFrameNumbers(this.name, {
                    start: 2,
                    end: 5,
                }),
                frameRate: 5,
            });
        }

        this.anims.play(this.name, true);
        this.body.setVelocityX(this.direction * 150);
        this.flipX = this.direction > 0;
        this.on("animationcomplete", this.animationComplete, this);
    }

    turn() {
        this.direction = -this.direction;
        this.flipX = this.direction > 0;
        this.body.setVelocityX(this.direction * 150);
    }

    death() {
        this.dead = true;
        this.body.enable = false;
        this.body.rotation = 0;
        this.anims.play(this.name + "death");
    }

    animationComplete(animation: Animations.Animation, frame) {
        if (animation.key === this.name + "death") {
            this.destroy();
        }
    }
}
