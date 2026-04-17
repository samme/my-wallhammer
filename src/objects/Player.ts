import { GameObjects, Physics, Types, Input, Animations, Math as PhaserMath } from "phaser";
import { GameScene } from "../scenes/MainGame";
import Blow from "./Blow";
import Brick from "./Brick";
import { JumpSmoke } from "./Particle";

class Player extends GameObjects.Sprite {
    declare body: Physics.Arcade.Body
    declare scene: GameScene
    cursor: Types.Input.Keyboard.CursorKeys;
    spaceBar: Input.Keyboard.Key;
    down: Input.Keyboard.Key;
    right: boolean;
    jumping: boolean;
    building: boolean;
    falling: boolean;
    mjolnir: boolean;
    walkVelocity: number;
    jumpVelocity: number;
    invincible: boolean;
    health: number;
    dead: boolean;
    W: Input.Keyboard.Key;
    A: Input.Keyboard.Key;
    S: Input.Keyboard.Key;
    D: Input.Keyboard.Key;
    constructor(scene: GameScene, x: number, y: number, health = 10) {
        super(scene, x, y, "walt");
        this.setOrigin(0.5);
        this.cursor = this.scene.input.keyboard!.createCursorKeys();
        this.spaceBar = this.scene.input.keyboard!.addKey(
            Input.Keyboard.KeyCodes.SPACE
        );
        this.down = this.scene.input.keyboard!.addKey(
            Input.Keyboard.KeyCodes.DOWN
        );
        this.right = true;

        // this.scene.physics.add.existing(this);
        // this.scene.physics.world.enable(this);
        // this.body.setAllowGravity(true);
        this.body?.setGravityY(100);
        this.body?.setSize(48, 60);
        this.init();
        this.jumping = false;
        this.building = false;
        this.falling = false;
        this.mjolnir = false;
        this.walkVelocity = 200;
        this.jumpVelocity = -400;
        this.invincible = false;

        this.health = health;

        this.dead = false;

        this.W = this.scene.input.keyboard!.addKey(Input.Keyboard.KeyCodes.W);
        this.A = this.scene.input.keyboard!.addKey(Input.Keyboard.KeyCodes.A);
        this.S = this.scene.input.keyboard!.addKey(Input.Keyboard.KeyCodes.S);
        this.D = this.scene.input.keyboard!.addKey(Input.Keyboard.KeyCodes.D);
    }
    init() {
        if (!this.scene.anims.get('startidle')) {
            this.scene.anims.create({
                key: "startidle",
                frames: this.scene.anims.generateFrameNumbers("walt", {
                    start: 0,
                    end: 1,
                }),
                frameRate: 3,
                repeat: -1,
            });
        }

        if (!this.scene.anims.get('playeridle')) {
            this.scene.anims.create({
                key: "playeridle",
                frames: this.scene.anims.generateFrameNumbers("walt", {
                    start: 2,
                    end: 3,
                }),
                frameRate: 3,
                repeat: -1,
            });
        }

        if (!this.scene.anims.get('playerwalk')) {
            this.scene.anims.create({
                key: "playerwalk",
                frames: this.scene.anims.generateFrameNumbers("walt", {
                    start: 4,
                    end: 6,
                }),
                frameRate: 10,
                repeat: -1,
            });
        }

        if (!this.scene.anims.get('playerjump')) {
            this.scene.anims.create({
                key: "playerjump",
                frames: this.scene.anims.generateFrameNumbers("walt", {
                    start: 4,
                    end: 4,
                }),
                frameRate: 1,
            });
        }

        if (!this.scene.anims.get('playerhammer')) {
            this.scene.anims.create({
                key: "playerhammer",
                frames: this.scene.anims.generateFrameNumbers("walt", {
                    start: 7,
                    end: 8,
                }),
                frameRate: 10,
            });
        }

        if (!this.scene.anims.get('playerbuild')) {
            this.scene.anims.create({
                key: "playerbuild",
                frames: this.scene.anims.generateFrameNumbers("walt", {
                    start: 9,
                    end: 10,
                }),
                frameRate: 10,
                repeat: 2,
            });
        }

        if (!this.scene.anims.get('playerdead')) {
            this.scene.anims.create({
                key: "playerdead",
                frames: this.scene.anims.generateFrameNumbers("walt", {
                    start: 11,
                    end: 15,
                }),
                frameRate: 5,
            });
        }

        this.anims.play("startidle", true);
        this.on("animationcomplete", this.animationComplete, this);
    }

    update() {
        if (this.dead) return;
        if (this.jumping) {
            if (this.body.velocity.y >= 0) {
                this.body.setGravityY(700);
                this.falling = true;
            }
        }

        if (
            (Input.Keyboard.JustDown(this.cursor.up) ||
                Input.Keyboard.JustDown(this.W)) &&
            this.body.blocked.down // Player is on the floor
        ) { // Jump
            this.building = false;
            this.body.setVelocityY(this.jumpVelocity);
            this.body.setGravityY(400);
            this.anims.play("playerjump", true);
            this.scene.playAudio("jump");
            this.jumping = true;
            this.jumpSmoke();
        } else if (this.cursor.right.isDown || this.D.isDown) { // Walk right
            this.building = false;
            if (this.body.blocked.down) {
                this.anims.play("playerwalk", true);
            }
            this.right = true;
            this.flipX = this.body.velocity.x < 0;
            this.body.setVelocityX(this.walkVelocity);
        } else if (this.cursor.left.isDown || this.A.isDown) { // Walk left
            this.building = false;
            if (this.body.blocked.down) {
                this.anims.play("playerwalk", true);
            }
            this.right = false;
            this.flipX = true;
            this.body.setVelocityX(-this.walkVelocity);
        } else {
            if (this.body.blocked.down) {
                if (this.jumping) {
                    this.scene.playAudio("land");
                    this.landSmoke();
                }
                this.jumping = false;
                this.falling = false;

                if (!this.building) this.anims.play("playeridle", true);
            }

            this.body.setVelocityX(0);
        }

        if (Input.Keyboard.JustDown(this.spaceBar)) this.hammerBlow(); // Attack

        if (
            Input.Keyboard.JustDown(this.cursor.down) ||
            Input.Keyboard.JustDown(this.S)
        ) {
            this.buildBlock();
        }
    }

    landSmoke() {
        this.jumpSmoke(20);
    }

    jumpSmoke(offsetY = 10, varX: number = 0) {
        Array(PhaserMath.Between(3, 6))
            .fill(0)
            .forEach((i) => {
                const offset = varX || PhaserMath.Between(-1, 1) > 0 ? 1 : -1;
                varX = varX || PhaserMath.Between(0, 20);
                new JumpSmoke(this.scene, this.x + offset * varX, this.y + offsetY);
            });
    }

    buildBlock() {
        this.building = true;
        this.anims.play("playerbuild", true);
        this.scene.playAudio("build");
        const offsetX = this.right ? 64 : -64;
        const offsetY = this.jumpVelocity === -400 ? 0 : -128;
        this.buildSmoke(32, offsetX);
        this.scene.bricks.add(
            new Brick(this.scene, this.x + offsetX, this.y + offsetY)
        );
    }

    buildSmoke(offsetY = 10, offsetX: number) {
        Array(PhaserMath.Between(8, 14))
            .fill(0)
            .forEach((i) => {
                const varX = PhaserMath.Between(-20, 20);
                new JumpSmoke(this.scene, this.x + (offsetX + varX), this.y + offsetY);
            });
    }

    hammerBlow() {
        this.building = true;
        this.anims.play("playerhammer", true);
        const offsetX = this.right ? 32 : -32;
        const size = this.mjolnir ? 128 : 32;
        this.scene.blows.add(
            new Blow(this.scene, this.x + offsetX, this.y, size, size)
        );
    }

    turn() {
        this.right = !this.right;
    }

    animationComplete(animation: Animations.Animation, frame) {
        if (animation.key === "playerwalk") {
            this.anims.play("playeridle", true);
        }

        if (animation.key === "playerhammer" || animation.key === "playerbuild") {
            this.building = false;
            this.anims.play(this.jumping ? "playerjump" : "playeridle", true);
        }
    }

    hit() {
        this.health--;
        this.anims.play("playerdead", true);
        this.body.enable = false;
        if (this.health === 0) {
            this.die();
        }
    }

    die() {
        this.dead = true;
        this.anims.play("playerdead", true);
        this.body.immovable = true;
        this.body.moves = false;
        this.scene.restartScene();
    }

    applyPrize(prize: string) {
        switch (prize) {
            case "speed":
                this.walkVelocity = 330;
                this.flashPlayer();
                break;
            case "hammer":
                this.mjolnir = true;
                this.flashPlayer();
                break;
            case "boots":
                this.jumpVelocity = -600;
                this.flashPlayer();
                break;
            case "coin":
                this.scene.updateCoins();
                break;
            case "star":
                this.invincible = true;
                this.scene.tweens.add({
                    targets: this,
                    duration: 300,
                    alpha: { from: 0.7, to: 1 },
                    repeat: -1,
                });
                break;
            default:
                break;
        }
    }

    flashPlayer() {
        this.scene.tweens.add({
            targets: this,
            duration: 50,
            scale: { from: 1.2, to: 1 },
            repeat: 10,
        });
    }
}

export default Player;