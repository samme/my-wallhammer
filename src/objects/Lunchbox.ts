import { GameObjects, Physics, Scene, Math as PhaserMath } from "phaser";

class LunchBox extends GameObjects.Sprite {
    declare body: Physics.Arcade.Body
    disabled: boolean;
    prizeSprite: GameObjects.Sprite;
    constructor(scene: Scene, x: number, y: number, name = "Lunchbox") {
        super(scene, x, y, name);
        this.scene = scene;
        this.name = this.texture.key;
        this.setScale(1);
        this.setOrigin(0.5);

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.body.immovable = true;
        this.body.moves = false;
        this.disabled = false;
        this.init();
    }

    /*
      Inits the animations and it adds a little tween effect to make the lunchbox move up and down.
      */
    init() {
        if (!this.scene.anims.get(this.name)) {
            this.scene.anims.create({
                key: this.name,
                frames: this.scene.anims.generateFrameNumbers(this.name, {
                    start: 0,
                    end: 0,
                }),
                frameRate: 1,
            });
        }

        if (!this.scene.anims.get(this.name + "opened")) {
            this.scene.anims.create({
                key: this.name + "opened",
                frames: this.scene.anims.generateFrameNumbers(this.name, {
                    start: 1,
                    end: 1,
                }),
                frameRate: 1,
            });
        }

        this.anims.play(this.name, true);
        this.scene.tweens.add({
            targets: this,
            duration: 500,
            y: this.y - 20,
            repeat: -1,
            yoyo: true,
        });
    }

    /*
      This is called when the player picks the lunchbox. It plays the opened animation and calls the `showPrize` method.
      */
    pick() {
        this.anims.play(this.name + "opened", true);
        this.showPrize();
        this.disabled = true;
        this.scene.time.delayedCall(
            1000,
            () => {
                this.destroy();
                this.prizeSprite.destroy();
            },
            undefined,
            this
        );
    }

    /*
      This method picks a random prize and it shows it to the player when picking the lunchbox. It plays a tween animation and calls the `applyPrize` method from the player.
      */
    showPrize() {
        const prize = ["Boots", "Haammer", "Coin", "Star", "Speed"];
        const selectedPrize = PhaserMath.RND.pick(prize);
        this.scene.player.applyPrize(selectedPrize);
        this.prizeSprite = this.scene.add
            .sprite(this.x, this.y, selectedPrize)
            .setOrigin(0.5)
            .setScale(0.8);
        this.scene.tweens.add({
            targets: this.prizeSprite,
            duration: 500,
            y: { from: this.y, to: this.y - 64 },
            onComplete: () => {
                this.scene.playAudio("prize");
            },
        });
    }
}

export default LunchBox;
