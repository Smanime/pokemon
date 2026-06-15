/*
* Asset from: https://kenney.nl/assets/pixel-platformer
*/
import ASSETS from '../assets.js';
import ANIMATION from '../animation.js';
import Player from '../gameObjects/Player.js';
import Coin from '../gameObjects/Coin.js';
import Bomb from '../gameObjects/Bomb.js';
import PlayerRoster from '../playerRoster.js';

export class Game extends Phaser.Scene
{
    constructor()
    {
        super('Game');
    }

    create ()
    {
        this.initVariables();
        this.initGameUi();
        this.initAnimations();
        this.initInput();
        this.initGroups();
        this.initMap();
        this.initPlayer();
        this.initPhysics();
        this.initBombRespawn();

        // load player starter (Torchic) into roster
        this.playerRoster = new PlayerRoster(this);
        this.starterLoad = this.playerRoster.loadStarterFromUrl('https://pokeapi.co/api/v2/pokemon/torchic')
            .then(pokemon => {
                this.tutorialText.setText('Arrow keys to move!\nPress Spacebar to Start');
                console.log('Starter loaded:', pokemon.name, pokemon);
            })
            .catch(err => {
                this.tutorialText.setText('Failed to load starter. Reload to retry.');
                console.error('Failed loading starter', err);
            });
    }

    update (time, delta)
    {
        if (!this.gameStarted) return;

        this.player.update(delta);
    }

    initVariables ()
    {
        this.gameStarted = false;
        this.score = 0;
        this.centreX = this.scale.width * 0.5;
        this.centreY = this.scale.height * 0.5;

        this.tileIds = {
            player: 96,
            coin: 94,
            bomb: 106,
            walls: [ 45, 46, 47, 48, 53, 54, 55, 56, 57, 58, 59, 60, 65, 66, 67, 68, 69, 70, 71, 72, 77, 78, 79, 80, 81, 82, 83, 84 ]
        }

        this.playerStart = { x: 0, y: 0 };
        this.bombCount = 10;
        this.bombRespawnInterval = 5000;
        this.bombRespawnEvent = null;
        this.healTileIndex = 104;
        this.healZone = null;

        // used to generate random background image
        this.tiles = [ 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 3, 44 ];
        this.tileSize = 32; // width and height of a tile in pixels
        this.halfTileSize = this.tileSize * 0.5; // width and height of a tile in pixels

        this.mapHeight = 15; // height of the tile map (in tiles)
        this.mapWidth = 21; // width of the tile map (in tiles)
        this.mapX = this.centreX - (this.mapWidth * this.tileSize * 0.5); // x position of the top-left corner of the tile map
        this.mapY = this.centreY - (this.mapHeight * this.tileSize * 0.5); // y position of the top-left corner of the tile map

        this.map; // rference to tile map
        this.groundLayer; // used to create background layer of tile map
        this.levelLayer; // reference to level layer of tile map
    }

    initGameUi ()
    {
        // Create tutorial text
        this.tutorialText = this.add.text(this.centreX, this.centreY, 'Arrow keys to move!\nPress Spacebar to Start', {
            fontFamily: 'Arial Black', fontSize: 42, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
            align: 'center'
        })
            .setOrigin(0.5)
            .setDepth(100);

        // Create score text
        this.scoreText = this.add.text(20, 20, 'Score: 0', {
            fontFamily: 'Arial Black', fontSize: 28, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
        })
            .setDepth(100);

        // Create game over text
        this.gameOverText = this.add.text(this.scale.width * 0.5, this.scale.height * 0.5, 'Game Over', {
            fontFamily: 'Arial Black', fontSize: 64, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
            align: 'center'
        })
            .setOrigin(0.5)
            .setDepth(100)
            .setVisible(false);

        // Pokémon encounter text
        this.pokemonText = this.add.text(this.centreX, 100, '', {
            fontFamily: 'Arial Black', fontSize: 28, color: '#ffff00',
            stroke: '#000000', strokeThickness: 6,
            align: 'center'
        })
            .setOrigin(0.5)
            .setDepth(100)
            .setVisible(false);

        // Pokémon sprite placeholder
        this.pokemonSprite = this.add.text(this.centreX, this.centreY, '', {
            fontFamily: 'Arial Black', fontSize: 16, color: '#ffffff',
            stroke: '#000000', strokeThickness: 4,
            align: 'center'
        })
            .setOrigin(0.5)
            .setDepth(100)
            .setVisible(false);
    }

    initAnimations ()
    {
        const playerAnimations = ANIMATION.player;
        for (const key in playerAnimations)
        {
            const animation = playerAnimations[ key ];

            this.anims.create({
                key: animation.key,
                frames: this.anims.generateFrameNumbers(animation.texture, animation.config),
                frameRate: animation.frameRate,
                repeat: animation.repeat
            });
        };


    }

    initGroups ()
    {
        this.itemGroup = this.add.group();
    }

    initPhysics ()
    {
        this.physics.add.overlap(this.player, this.itemGroup, this.collectItem, null, this);
    }

    initPlayer ()
    {
        this.player = new Player(this, this.playerStart.x, this.playerStart.y);
    }

    initInput ()
    {
        this.cursors = this.input.keyboard.createCursorKeys();

        // check for spacebar press only once
        this.cursors.space.once('down', (key, event) =>
        {
            this.startGame();
        });
    }

    // create tile map data
    initMap ()
    {
        const mapData = [];

        for (let y = 0; y < this.mapHeight; y++)
        {
            const row = [];

            for (let x = 0; x < this.mapWidth; x++)
            {
                // randomly choose a tile id from this.tiles
                // weightedPick favours items earlier in the array
                const tileIndex = Phaser.Math.RND.weightedPick(this.tiles);

                row.push(tileIndex);
            }

            mapData.push(row);
        }
        this.map = this.make.tilemap({ key: ASSETS.tilemapTiledJSON.map.key });
        this.map.setCollision(this.tileIds.walls);
        const tileset = this.map.addTilesetImage(ASSETS.spritesheet.tiles.key);

        // create background layer
        this.groundLayer = this.map.createBlankLayer('ground', tileset, this.mapX, this.mapY);
        this.groundLayer.fill(0, 0, 0, this.mapWidth, this.mapHeight);
        // loop through map from bottom to top row
        for (let y = 0; y < this.mapHeight; y++)
        {
            // loop through map from left to right column
            for (let x = 0; x < this.mapWidth; x++)
            {
                const tile = this.groundLayer.getTileAt(x, y);
                tile.index = Phaser.Math.RND.weightedPick(this.tiles);
            }
        }

        // create level layer to show game level elements
        this.levelLayer = this.map.createLayer('level', tileset, this.mapX, this.mapY);
        // loop through map from bottom to top row
        for (let y = 0; y < this.mapHeight; y++)
        {
            // loop through map from left to right column
            for (let x = 0; x < this.mapWidth; x++)
            {
                const tile = this.levelLayer.getTileAt(x, y);
                if (!tile) continue

                if (tile.index === this.tileIds.player)
                {
                    tile.index = -1;
                    this.playerStart.x = x;
                    this.playerStart.y = y;
                }
                else if (tile.index === this.tileIds.coin || tile.index === this.tileIds.bomb)
                {
                    tile.index = -1;
                }
            }
        }

        this.findHealZone();
        this.spawnBombsRandomly();
        this.createHealZone();
    }

    findHealZone ()
    {
        this.healZone = null;

        this.levelLayer.forEachTile((tile) =>
        {
            if (tile.index === this.healTileIndex)
            {
                this.healZone = { x: tile.x, y: tile.y };
            }
        }, this, 0, 0, this.mapWidth, this.mapHeight);

            if (!this.healZone)
        {
            this.healZone = { x: 2, y: 2 };
        }
    }

    createHealZone ()
    {
        if (!this.healZone)
        {
            return;
        }

        const x = this.mapX + (this.healZone.x * this.tileSize) + this.halfTileSize;
        const y = this.mapY + (this.healZone.y * this.tileSize) + this.halfTileSize;

        this.add.rectangle(x, y, this.tileSize, this.tileSize, 0x88ccff, 0.7).setOrigin(0.5).setDepth(50);
        this.add.text(x, y, 'HEAL', { fontFamily: 'Arial', fontSize: 16, color: '#000000' })
            .setOrigin(0.5)
            .setDepth(60);
    }

    startGame ()
    {
        if (this.starterLoad && this.starterLoad instanceof Promise)
        {
            this.starterLoad.then(() =>
            {
                this.gameStarted = true;
                this.tutorialText.setVisible(false);
                if (this.bombRespawnEvent) this.bombRespawnEvent.paused = false;
            });
            return;
        }

        this.gameStarted = true;
        this.tutorialText.setVisible(false);
        if (this.bombRespawnEvent) this.bombRespawnEvent.paused = false;
    }

    isHealZoneTile (tileX, tileY)
    {
        return this.healZone && this.healZone.x === tileX && this.healZone.y === tileY;
    }

    healPlayerPokemon ()
    {
        if (!this.playerRoster || !this.playerRoster.party.length) return;

        this.playerRoster.party.forEach(pokemon =>
        {
            pokemon.currentHp = pokemon.maxHp;
        });

        this.pokemonText.setText('Your Pokémon have been healed!').setVisible(true);
        this.time.delayedCall(2000, () => this.pokemonText.setVisible(false));
    }

    initBombRespawn ()
    {
        this.bombRespawnEvent = this.time.addEvent({
            delay: this.bombRespawnInterval,
            callback: this.respawnBomb,
            callbackScope: this,
            loop: true,
            paused: true
        });
    }

    addItem (x, y, ItemClass)
    {
        this.itemGroup.add(new ItemClass(this, x, y));
    }

    addCoin (x, y)
    {
        this.addItem(x, y, Coin);
    }

    removeItem (item)
    {
        this.itemGroup.remove(item, true, true);
    }

    addBomb (x, y)
    {
        this.addItem(x, y, Bomb);
    }

    spawnBombsRandomly ()
    {
        const validTiles = [];

        for (let y = 0; y < this.mapHeight; y++)
        {
            for (let x = 0; x < this.mapWidth; x++)
            {
                if (x === this.playerStart.x && y === this.playerStart.y) continue;

                const worldX = this.mapX + (x * this.tileSize) + this.halfTileSize;
                const worldY = this.mapY + (y * this.tileSize) + this.halfTileSize;

                if (this.getTileAt(worldX, worldY) === -1)
                {
                    validTiles.push({ x, y });
                }
            }
        }

        Phaser.Utils.Array.Shuffle(validTiles);

        for (let i = 0; i < Math.min(this.bombCount, validTiles.length); i++)
        {
            this.addBomb(validTiles[i].x, validTiles[i].y);
        }
    }

    respawnBomb ()
    {
        if (!this.gameStarted) return;

        const currentBombs = this.itemGroup.getChildren().length;
        if (currentBombs >= this.bombCount) return;

        const validTiles = [];

        for (let y = 0; y < this.mapHeight; y++)
        {
            for (let x = 0; x < this.mapWidth; x++)
            {
                if (x === this.playerStart.x && y === this.playerStart.y) continue;

                const worldX = this.mapX + (x * this.tileSize) + this.halfTileSize;
                const worldY = this.mapY + (y * this.tileSize) + this.halfTileSize;

                if (this.getTileAt(worldX, worldY) !== -1) continue;

                let occupied = false;
                for (const item of this.itemGroup.getChildren())
                {
                    if (item.x === worldX && item.y === worldY)
                    {
                        occupied = true;
                        break;
                    }
                }

                if (!occupied)
                {
                    validTiles.push({ x, y });
                }
            }
        }

        if (validTiles.length === 0) return;

        const spawnTile = Phaser.Utils.Array.GetRandom(validTiles);
        this.addBomb(spawnTile.x, spawnTile.y);
    }

    showPokemonEncounter (pokemon)
    {
        const playerPokemon = this.playerRoster.getActivePokemon();
        if (!playerPokemon || playerPokemon.currentHp <= 0)
        {
            this.pokemonText.setText('Your active Pokémon has no HP and cannot battle. Heal at the heal zone.').setVisible(true);
            this.time.delayedCall(2000, () => this.pokemonText.setVisible(false));
            return;
        }

        this.scene.launch('Battle', { wildName: pokemon.name, playerRoster: this.playerRoster });
        this.scene.pause();
    }

    hitPlayer (player, obstacle)
    {
        player.hit();

        this.GameOver();
    }

    collectItem (player, item)
    {
        item.collect();
    }

    updateScore (points)
    {
        this.score += points;
        this.scoreText.setText(`Score: ${this.score}`);
    }

    getMapOffset ()
    {
        return {
            x: this.mapX + this.halfTileSize,
            y: this.mapY + this.halfTileSize,
            width: this.mapWidth,
            height: this.mapHeight,
            tileSize: this.tileSize
        }
    }

    getTileAt (x, y)
    {
        const tile = this.levelLayer.getTileAtWorldXY(x, y, true);
        return tile ? this.tileIds.walls.indexOf(tile.index) : -1;
    }

    GameOver ()
    {
        this.gameStarted = false;
        if (this.bombRespawnEvent) this.bombRespawnEvent.paused = true;
        this.gameOverText.setVisible(true);
    }
}
