import { GameObjects, Physics, Scene } from "phaser";

class Blow extends GameObjects.Rectangle {
    declare body: Physics.Arcade.Body
    constructor(scene: Scene, x: number, y: number, width = 32, height = 32, type = "") {
        super(scene, x, y, width, height, 0xffffff);
        this.type = type;
        this.y = y;
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.body.setAllowGravity(false);
        this.scene.tweens.add({
            targets: this,
            duration: 300,
            scale: { from: 1, to: 0 },
            onComplete: () => {
                this.destroy();
            },
        });
    }
}

export default Blow;
