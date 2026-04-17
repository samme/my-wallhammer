import { GameObjects, Scene, Physics, Math as PhaserMath } from "phaser";

export class Smoke extends GameObjects.Rectangle {
    color: number;
    constructor(scene: Scene, x: number, y: number, width: number, height: number, color = 0xffffff, gravity = false) {
        width = width || PhaserMath.Between(10, 25);
        height = height || PhaserMath.Between(10, 25);
        super(scene, x, y, width, height, color);
        scene.add.existing(this);
        this.color = color;
        this.init();
    }

    init() {
        this.scene.tweens.add({
            targets: this,
            duration: 800,
            scale: { from: 1, to: 0 },
            onComplete: () => {
                this.destroy();
            },
        });
    }
}

export class RockSmoke extends GameObjects.Rectangle {
    declare body: Physics.Arcade.Body
    constructor(scene: Scene, x: number, y: number, width: number, height: number, color = 0xffeaab, gravity = false) {
        width = width || PhaserMath.Between(30, 55);
        height = height || PhaserMath.Between(30, 55);
        super(scene, x, y, width, height, color);
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.body.setAllowGravity(false);
        this.body.setVelocityY(-100);
        this.init();
    }

    init() {
        this.scene.tweens.add({
            targets: this,
            duration: 800,
            scale: { from: 1, to: 0 },
            onComplete: () => {
                this.destroy();
            },
        });
    }
}

export class JumpSmoke extends GameObjects.Rectangle {
    declare body: Physics.Arcade.Body
    constructor(scene: Scene, x: number, y: number, width: number = 0, height: number = 0, color = 0xffeaab, gravity = false) {
        width = width || PhaserMath.Between(10, 25);
        height = height || PhaserMath.Between(10, 25);
        super(scene, x, y, width, height, color);
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.body.setAllowGravity(false);
        this.body.setVelocityX(PhaserMath.Between(-20, 20));
        this.init();
    }

    init() {
        this.scene.tweens.add({
            targets: this,
            duration: 800,
            scale: { from: 1, to: 0 },
            onComplete: () => {
                this.destroy();
            },
        });
    }
}

export class Debris extends GameObjects.Rectangle {
    declare body: Physics.Arcade.Body
    constructor(scene: Scene, x: number, y: number, color = 0xb03e00, width: number = 0, height: number = 0, gravity = false) {
        width = width || PhaserMath.Between(15, 30);
        height = height || PhaserMath.Between(15, 30);
        super(scene, x, y + 5, width, height, color);
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.body.setAllowGravity(true);
        this.body.setVelocityX(PhaserMath.Between(-50, 50));
        this.body.setVelocityY(width * height);
    }
}