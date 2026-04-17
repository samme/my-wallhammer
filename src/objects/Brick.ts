import { GameObjects, Physics, Scene, Math as PhaserMath } from "phaser";

class Brick extends GameObjects.Sprite {
    declare body: Physics.Arcade.Body
    constructor(scene: Scene, x: number, y: number, name = "brick0") {
        super(scene, x, y, name);
        this.name = name;

        this.scene.add.existing(this);
        this.scene.physics.add.existing(this);
        this.body.immovable = true;
        this.body.moves = false;
        this.scene.tweens.add({
            targets: this,
            duration: 50,
            x: { from: this.x, to: this.x + PhaserMath.Between(-7, 7) },
            y: { from: this.y, to: this.y + PhaserMath.Between(-7, 7) },
            repeat: 5,
        });
    }
}

export default Brick;
