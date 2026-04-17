import { GameObjects, Physics, Scene } from "phaser";

class Turn extends GameObjects.Rectangle {
    declare body: Physics.Arcade.Body
    constructor(scene: Scene, x: number, y: number, width = 32, height = 32, type = "") {
        super(scene, x, y, width, height, 0xffffff);
        this.type = type;
        this.setAlpha(0);
        this.x = x;
        this.y = y;
        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.body.immovable = true;
        this.body.moves = false;
    }

    disable() {
        this.visible = false;
        this.destroy();
    }

    destroy() {
        super.destroy();
    }
}

export default Turn;