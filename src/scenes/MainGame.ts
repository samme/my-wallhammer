import { GameObjects, Scene, Sound, Tilemaps, Types, Math as PhaserMath } from 'phaser';
import Player from '../objects/Player';
import Bat, { Enemy, Foe } from '../objects/Bat';
import Zombie from '../objects/Zombie';
import Platform from '../objects/Platform';
import Turn from '../objects/Turn';
import LunchBox from '../objects/Lunchbox';
import Coin from '../objects/Coin';
import Blow from '../objects/Blow';
import Brick from '../objects/Brick';
import { Debris } from '../objects/Particle';

export interface GameScene extends Scene {
    playAudio: (key: SoundLibraryKey) => void
    restartScene: () => void
    updateCoins: () => void
    player: Player | null
}

export interface SceneData {
    name: string
    number: number
}

type SoundLibraryKey = "build" | "coin" | "death" | "jump" |
    "kill" | "land" | "lunchbox" | "prize" | "stone_fail" | "stone" | "foedeath" | "stage"

type SoundLibrary = {
    [K in SoundLibraryKey]: Sound.NoAudioSound | Sound.HTML5AudioSound | Sound.WebAudioSound
}

export default class MainGame extends Scene implements SceneData, GameScene {
    score: number;
    name: string;
    number: number;
    width: number;
    height: number;
    center_width: number;
    center_height: number;
    scoreCoins: GameObjects.BitmapText;
    scoreCoinsLogo: GameObjects.Sprite;
    tileMap: Tilemaps.Tilemap;
    tileSetBg: Tilemaps.Tileset | null;
    tileSet: Tilemaps.Tileset | null;
    platform: Tilemaps.TilemapLayer | Tilemaps.TilemapGPULayer;
    objectsLayer: Tilemaps.ObjectLayer | null;
    player: Player | null;
    scoreText: null;
    batGroup: GameObjects.Group;
    zombieGroup: GameObjects.Group;
    foesGroup: GameObjects.Group;
    turnGroup: GameObjects.Group;
    exitGroup: GameObjects.Group;
    platformGroup: GameObjects.Group;
    lunchBoxGroup: GameObjects.Group;
    bricks: GameObjects.Group;
    elements: GameObjects.Group;
    coins: GameObjects.Group;
    blows: GameObjects.Group;
    audios: SoundLibrary;
    theme: Sound.NoAudioSound | Sound.HTML5AudioSound | Sound.WebAudioSound;

    constructor() {
        super('Game');
        this.player = null;
        this.score = 0;
        this.scoreText = null;
    }
    init(data: SceneData) {
        this.name = data.name;
        this.number = data.number;
    }

    preload() {
        this.load.setPath('assets');
    }

    create() {

        this.width = +this.sys.game.config.width;
        this.height = +this.sys.game.config.height;
        this.center_width = this.width / 2;
        this.center_height = this.height / 2;
        this.cameras.main.setBackgroundColor(0x62a2bf); //(0x00b140)//(0x62a2bf)
        this.add.tileSprite(0, 1000, 1024 * 10, 512, "landscape").setOrigin(0.5);
        this.createMap();

        this.cameras.main.setBounds(0, 0, 20920 * 2, 20080 * 2);
        this.physics.world.setBounds(0, 0, 20920 * 2, 20080 * 2);
        this.addPlayer();

        this.cameras.main.startFollow(this.player!, true, 0.05, 0.05, 0, 240);
        this.physics.world.enable([this.player!]);
        this.addScore();
        this.loadAudios();
        this.playMusic();
    }

    addScore() {
        this.scoreCoins = this.add
            .bitmapText(75, 10, "mario", "x0", 30)
            .setDropShadow(0, 4, 0x222222, 0.9)
            .setOrigin(0)
            .setScrollFactor(0);
        this.scoreCoinsLogo = this.add
            .sprite(50, 25, "Coin")
            .setScale(1)
            .setOrigin(0.5)
            .setScrollFactor(0);

        if (!this.anims.get("coinscore")) {
            this.anims.create({
                key: "coinscore",
                frames: this.anims.generateFrameNumbers("Coin", { start: 0, end: 7 }),
                frameRate: 8,
            })
        }
        this.scoreCoinsLogo.play({ key: "coinscore", repeat: -1 });
    }

    createMap() {
        this.tileMap = this.make.tilemap({
            key: "scene" + this.number,
            tileWidth: 64,
            tileHeight: 64,
        });
        this.tileSetBg = this.tileMap.addTilesetImage("background");
        console.log(this.tileMap);
        this.tileMap.createLayer("background", this.tileSetBg!);

        this.tileSet = this.tileMap.addTilesetImage("softbricks");
        this.platform = this.tileMap.createLayer(
            "scene" + this.number,
            this.tileSet!
        );
        this.objectsLayer = this.tileMap.getObjectLayer("objects");

        this.platform.setCollisionByExclusion([-1]);

        this.batGroup = this.add.group();
        this.zombieGroup = this.add.group();
        this.foesGroup = this.add.group();
        this.turnGroup = this.add.group();
        this.exitGroup = this.add.group();
        this.platformGroup = this.add.group();
        this.lunchBoxGroup = this.add.group();
        this.bricks = this.add.group();

        this.addsObjects();
        this.addColliders();
    }
    addsObjects() {
        this.objectsLayer!.objects.forEach((object: Types.Tilemaps.TiledObject) => {
            if (object.name === "bat") {
                let bat = new Bat(this, object.x!, object.y!, object.type);
                this.batGroup.add(bat);
                this.foesGroup.add(bat);
            }

            if (object.name === "zombie") {
                let zombie = new Zombie(this, object.x!, object.y!, object.type);
                this.zombieGroup.add(zombie);
                this.foesGroup.add(zombie);
            }

            if (object.name === "platform") {
                this.platformGroup.add(
                    new Platform(this, object.x!, object.y!, +object.type)
                );
            }

            if (object.name === "turn") {
                this.turnGroup.add(new Turn(this, object.x!, object.y!));
            }

            if (object.name === "lunchbox") {
                this.lunchBoxGroup.add(new LunchBox(this, object.x!, object.y!));
            }

            if (object.name === "text") {
                this.add
                    .bitmapText(object.x!, object.y!, "mario", object.text.text, 30)
                    .setDropShadow(2, 4, 0x222222, 0.9)
                    .setOrigin(0);
            }

            if (object.name === "exit") {
                this.exitGroup.add(
                    new Turn(
                        this,
                        object.x!,
                        object.y!,
                        object.width,
                        object.height,
                        object.type
                    ).setOrigin(0.5)
                );
            }
        });
    }

    addColliders() {
        this.physics.add.collider(
            this.batGroup,
            this.platform,
            this.turnFoe,
            () => {
                return true;
            },
            this
        );

        this.physics.add.collider(
            this.zombieGroup,
            this.bricks,
            this.turnFoe,
            () => {
                return true;
            },
            this
        );

        this.physics.add.collider(
            this.batGroup,
            this.bricks,
            this.turnFoe,
            () => {
                return true;
            },
            this
        );

        this.physics.add.collider(
            this.zombieGroup,
            this.turnGroup,
            this.turnFoe,
            () => {
                return true;
            },
            this
        );

        this.physics.add.collider(
            this.zombieGroup,
            this.platform,
            this.hitFloor,
            () => {
                return true;
            },
            this
        );
    }

    turnFoe(foe: Enemy) {
        foe.turn();
    }

    addPlayer() {
        this.elements = this.add.group();
        this.coins = this.add.group();

        const playerPosition = this.objectsLayer!.objects.find(
            (object) => object.name === "player"
        ) as Types.Tilemaps.TiledObject;
        this.player = new Player(this, playerPosition.x!, playerPosition.y!, 0);

        this.physics.add.collider(
            this.player,
            this.platform,
            this.hitFloor,
            () => {
                return true;
            },
            this
        );

        this.physics.add.collider(
            this.player,
            this.platformGroup,
            this.hitFloor,
            () => {
                return true;
            },
            this
        );

        this.physics.add.collider(
            this.player,
            this.bricks,
            this.hitFloor,
            () => {
                return true;
            },
            this
        );

        this.physics.add.overlap(
            this.player,
            this.coins,
            this.pickCoin,
            () => {
                return true;
            },
            this
        );

        this.physics.add.overlap(
            this.player,
            this.lunchBoxGroup,
            this.pickLunchBox,
            () => {
                return true;
            },
            this
        );

        this.physics.add.overlap(
            this.player,
            this.exitGroup,
            () => {
                this.playAudio("stage");
                this.time.delayedCall(1000, () => this.finishScene(), undefined, this);
            },
            () => {
                return true;
            },
            this
        );

        this.blows = this.add.group();

        this.physics.add.overlap(
            this.blows,
            this.platform,
            this.blowPlatform,
            () => {
                return true;
            },
            this
        );

        this.physics.add.overlap(
            this.blows,
            this.bricks,
            this.blowBrick,
            () => {
                return true;
            },
            this
        );

        this.physics.add.overlap(
            this.blows,
            this.foesGroup,
            this.blowFoe,
            () => {
                return true;
            },
            this
        );

        this.physics.add.overlap(
            this.bricks,
            this.foesGroup,
            this.foeBlowBrick,
            () => {
                return true;
            },
            this
        );

        this.physics.add.collider(
            this.player,
            this.batGroup,
            this.hitPlayer,
            () => {
                return true;
            },
            this
        );

        this.physics.add.collider(
            this.player,
            this.zombieGroup,
            this.hitPlayer,
            () => {
                return true;
            },
            this
        );
    }

    pickCoin(player: Player, coin: Coin) {
        if (!coin.disabled) {
            coin.pick();
            this.playAudio("coin");
            this.updateCoins();
        }
    }

    pickLunchBox(player: Player, lunchBox: LunchBox) {
        if (!lunchBox.disabled) {
            this.playAudio("lunchbox");
            lunchBox.pick();
        }
    }

    hitPlayer(player: Player, foe: Foe) {
        if (player.invincible) {
            foe.death();
            this.playAudio("foedeath");
        } else if (!player.dead && this.number > 0) {
            player.die();
            this.playAudio("death");
        }
    }

    blowFoe(blow: Blow, foe: Foe) {
        this.playAudio("kill");
        this.playAudio("foedeath");
        foe.death();
    }

    foeBlowBrick(brick: Brick, foe: Foe) {
        foe.turn();
        Array(PhaserMath.Between(4, 6))
            .fill(0)
            .forEach((i) => new Debris(this, brick.x, brick.y));
        brick.destroy();
    }

    blowPlatform(blow: Blow, platform) {
        const tile = this.getTile(platform);
        if (this.isBreakable(tile)) {
            this.playAudioRandomly("stone_fail");
            this.playAudioRandomly("stone");
            if (this.player.mjolnir) this.cameras.main.shake(30);
            blow.destroy();
            Array(PhaserMath.Between(4, 6))
                .fill(0)
                .forEach((i) => new Debris(this, tile.pixelX, tile.pixelY));
            this.platform.removeTileAt(tile.x, tile.y);
            this.spawnCoin(tile);
        }
    }

    getTile(platform) {
        const { x, y } = platform;
        return this.platform.getTileAt(x, y);
    }

    isBreakable(tile: Tilemaps.Tile) {
        return tile?.properties["element"] === "break";
    }

    spawnCoin(tile: Tilemaps.Tile) {
        if (PhaserMath.Between(0, 11) > 5) {
            this.time.delayedCall(
                500,
                () => {
                    this.coins.add(new Coin(this, tile.pixelX, tile.pixelY));
                },
                undefined,
                this
            );
        }
    }

    blowBrick(blow: Blow, brick: Brick) {
        if (this.player!.mjolnir) this.cameras.main.shake(30);
        this.playAudio("stone_fail");
        this.playAudioRandomly("stone");
        blow.destroy();
        Array(PhaserMath.Between(4, 6))
            .fill(0)
            .forEach((i) => new Debris(this, brick.x, brick.y));
        brick.destroy();
    }

    hitFloor(player: Player, platform: Brick) {
        if (
            this.player!.jumping &&
            !this.player!.falling &&
            this.player!.body.velocity.y === 0
        ) {
            const tile = this.getTile(platform);
            if (this.isBreakable(tile)) {
                this.playAudioRandomly("stone");
                Array(PhaserMath.Between(4, 6))
                    .fill(0)
                    .forEach((i) => new Debris(this, tile.pixelX, tile.pixelY));
                this.platform.removeTileAt(tile.x, tile.y);
            } else if (platform?.name === "brick0") {
                this.playAudioRandomly("stone");
                Array(PhaserMath.Between(4, 6))
                    .fill(0)
                    .forEach((i) => new Debris(this, platform.x, platform.y));
                platform.destroy();
            }
        }
    }

    loadAudios() {
        this.audios = {
            build: this.sound.add("build"),
            coin: this.sound.add("coin"),
            death: this.sound.add("death"),
            jump: this.sound.add("jump"),
            kill: this.sound.add("kill"),
            land: this.sound.add("land"),
            lunchbox: this.sound.add("lunchbox"),
            prize: this.sound.add("prize"),
            stone_fail: this.sound.add("stone_fail"),
            stone: this.sound.add("stone"),
            foedeath: this.sound.add("foedeath"),
            stage: this.sound.add("stage"),
        };
    }

    playAudio(key: keyof typeof this.audios) {
        this.audios[key].play();
    }

    playAudioRandomly(key: keyof typeof this.audios) {
        const volume = PhaserMath.Between(0.8, 1);
        const rate = PhaserMath.Between(0.8, 1);
        this.audios[key].play({ volume, rate });
    }

    playMusic(theme = "game") {
        if (!this.sound.get("music" + this.number)) {
            this.theme = this.sound.add("music" + this.number);
        }

        this.theme.stop();
        this.theme.play({
            mute: false,
            volume: 0.7,
            rate: 1,
            detune: 0,
            seek: 0,
            loop: true,
            delay: 0,
        });
    }

    update() {
        this.player!.update();
        if (this.number === 3 && this.player!.y > 1500) this.restartScene();
    }

    finishScene() {
        if (this.theme) this.theme.stop();
        this.scene.start("Transition", { name: "STAGE", number: this.number + 1 });
    }

    restartScene() {
        this.time.delayedCall(
            1000,
            () => {
                if (this.theme) this.theme.stop();
                this.scene.start("Transition", { name: "STAGE", number: this.number });
            },
            undefined,
            this
        );
    }

    updateCoins() {
        const coins = +this.registry.get("coins") + 1;
        this.registry.set("coins", coins);
        this.scoreCoins.setText("x" + coins);
        this.tweens.add({
            targets: [this.scoreCoins, this.scoreCoinsLogo],
            scale: { from: 1.4, to: 1 },
            duration: 50,
            repeat: 10,
        });
    }
}
