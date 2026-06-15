export class Instructions extends Phaser.Scene
{
    constructor()
    {
        super('Instructions');
    }

    create()
    {
        this.add.rectangle(640, 360, 1280, 720, 0x1a1a1a, 0.9).setOrigin(0.5);

        const titleStyle = { fontFamily: 'Arial', fontSize: 40, color: '#ff6b6b', fontStyle: 'bold' };
        const headerStyle = { fontFamily: 'Arial', fontSize: 24, color: '#ffd93d', fontStyle: 'bold' };
        const textStyle = { fontFamily: 'Arial', fontSize: 18, color: '#ffffff', wordWrap: { width: 1000 } };

        let y = 60;

        this.add.text(640, y, 'HOW TO HEAL YOUR POKÉMON', titleStyle).setOrigin(0.5);
        y += 80;

        // Movement section
        this.add.text(100, y, 'MOVEMENT:', headerStyle);
        y += 40;
        this.add.text(100, y, '• Use Arrow Keys to move your character around the map', textStyle);
        y += 40;
        this.add.text(100, y, '• Press Spacebar to interact with the healing zone (beehive)', textStyle);
        y += 60;

        // Healing section
        this.add.text(100, y, 'HEALING YOUR PARTY:', headerStyle);
        y += 40;
        this.add.text(100, y, '• Find the blue HEAL zone in the center of the map (on the beehive)', textStyle);
        y += 40;
        this.add.text(100, y, '• Stand on the healing zone and press Spacebar to heal', textStyle);
        y += 40;
        this.add.text(100, y, '• This will restore ALL HP for your entire Pokémon party', textStyle);
        y += 60;

        // Battles section
        this.add.text(100, y, 'CATCHING POKÉMON:', headerStyle);
        y += 40;
        this.add.text(100, y, '• Collect bombs (round objects) to trigger wild Pokémon encounters', textStyle);
        y += 40;
        this.add.text(100, y, '• You can use "Fight", "Catch", "Switch", or "Run" options in battle', textStyle);
        y += 40;
        this.add.text(100, y, '• Catch Pokemon by lowering their HP - higher damage = better catch rate!', textStyle);
        y += 60;

        // Party section
        this.add.text(100, y, 'YOUR POKÉMON PARTY:', headerStyle);
        y += 40;
        this.add.text(100, y, '• You start with Torchic - build your party by catching wild Pokémon', textStyle);
        y += 40;
        this.add.text(100, y, '• If a Pokémon faints, you can switch to another from your party', textStyle);
        y += 40;
        this.add.text(100, y, '• You lose the battle when ALL your Pokémon have fainted', textStyle);
        y += 80;

        // Close button
        const closeBtn = this.add.text(640, 670, 'Press SPACEBAR to Continue', 
            { fontFamily: 'Arial', fontSize: 20, color: '#00ff00', fontStyle: 'bold' })
            .setOrigin(0.5)
            .setInteractive()
            .setDepth(100);

        closeBtn.on('pointerdown', () => this.startGame());

        this.input.keyboard.on('keydown-SPACE', () => this.startGame());
    }

    startGame()
    {
        this.scene.start('Game');
    }
}
