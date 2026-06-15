import ASSETS from '../assets.js';
import { getRandomPokemon } from '../pokemonData.js';

export default class Bomb extends Phaser.Physics.Arcade.Sprite
{
    constructor(scene, x, y)
    {
        super(scene, x, y, ASSETS.spritesheet.tiles.key, 3);

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.mapOffset = scene.getMapOffset();
        this.setPosition(this.mapOffset.x + (x * this.mapOffset.tileSize), this.mapOffset.y + (y * this.mapOffset.tileSize));
        this.setDisplaySize(this.mapOffset.tileSize, this.mapOffset.tileSize);
        this.setDepth(90);
        this.scene = scene;
    }

    collect ()
    {
        if (Phaser.Math.Between(0, 1) === 1)
        {
            const encounterPokemon = getRandomPokemon();
            console.log('pokemon encounter started');
            this.scene.showPokemonEncounter(encounterPokemon);
        }

        this.scene.removeItem(this);
    }
}