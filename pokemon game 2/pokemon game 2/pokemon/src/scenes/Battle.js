export default class Battle extends Phaser.Scene
{
    constructor()
    {
        super('Battle');
    }

    init(data)
    {
        this.wildName = data.wildName;
        this.playerRoster = data.playerRoster;
    }

    create()
    {
        this.add.rectangle(640, 360, 1280, 720, 0x000000, 0.6).setDepth(90);
        this.message = this.add.text(640, 40, 'Battle started', { fontFamily: 'Arial', fontSize: 28, color: '#ffffff' }).setOrigin(0.5).setDepth(100);

        this.playerPokemon = this.playerRoster.getActivePokemon();
        if (!this.playerPokemon)
        {
            console.error('No player pokemon available');
            this.endBattle();
            return;
        }

        this.loadWildPokemon(this.wildName).then(wild =>
        {
            this.wildPokemon = wild;
            this.createUi();
        }).catch(err =>
        {
            console.error('Failed loading wild pokemon', err);
            this.endBattle();
        });
    }

    async loadWildPokemon(name)
    {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
        const data = await res.json();

        // fetch up to 4 moves
        const movesList = data.moves.slice(0, 8).map(m => m.move).filter(m => m && m.url).slice(0,4);
        const moves = [];
        for (const m of movesList)
        {
            try
            {
                const mr = await fetch(m.url);
                const md = await mr.json();
                moves.push({ name: md.name, power: md.power || 40, accuracy: md.accuracy || 100, type: md.type ? md.type.name : 'normal' });
            }
            catch (e)
            {
                moves.push({ name: m.name, power: 40, accuracy: 100, type: 'normal' });
            }
        }

        const stats = {};
        for (const s of data.stats) stats[s.stat.name] = s.base_stat;

        return {
            id: data.id,
            name: data.name,
            sprite: data.sprites && data.sprites.other && data.sprites.other['official-artwork'] ? data.sprites.other['official-artwork'].front_default : null,
            types: data.types.map(t => t.type.name),
            abilities: data.abilities.map(a => a.ability.name),
            baseExperience: data.base_experience,
            stats,
            moves,
            currentHp: stats.hp || 10,
            maxHp: stats.hp || 10
        };
    }

    clearButtons()
    {
        this.actionButtons && this.actionButtons.forEach(b => b.destroy());
        this.moveButtons && this.moveButtons.forEach(b => b.destroy());
        this.actionButtons = [];
        this.moveButtons = [];
    }

    createUi()
    {
        this.clearButtons();

        // Wild
        this.wildNameText = this.add.text(200, 80, `${this.wildPokemon.name.toUpperCase()}`, { fontSize: 24, color: '#fff' }).setDepth(100);
        this.wildHpText = this.add.text(200, 110, `HP: ${this.wildPokemon.currentHp}/${this.wildPokemon.maxHp}`, { fontSize: 20, color: '#fff' }).setDepth(100);

        // Player
        this.playerNameText = this.add.text(900, 380, `${this.playerPokemon.name.toUpperCase()}`, { fontSize: 24, color: '#fff' }).setDepth(100);
        this.playerHpText = this.add.text(900, 410, `HP: ${this.playerPokemon.currentHp}/${this.playerPokemon.maxHp}`, { fontSize: 20, color: '#fff' }).setDepth(100);

        // Action buttons
        const actions = ['Fight','Catch','Switch','Run'];
        this.actionButtons = [];
        for (let i=0;i<actions.length;i++)
        {
            const btn = this.add.text(640, 480 + i*40, actions[i], { fontSize: 22, color: '#000', backgroundColor: '#fff', padding: { x:10, y:6 } }).setOrigin(0.5).setDepth(100).setInteractive();
            btn.on('pointerdown', () => this.onAction(actions[i]));
            this.actionButtons.push(btn);
        }

        this.updateDisplay();
    }

    updateDisplay()
    {
        if (this.wildHpText) this.wildHpText.setText(`HP: ${this.wildPokemon.currentHp}/${this.wildPokemon.maxHp}`);
        if (this.playerHpText) this.playerHpText.setText(`HP: ${this.playerPokemon.currentHp}/${this.playerPokemon.maxHp}`);
    }

    onAction(action)
    {
        if (action === 'Fight')
        {
            this.showMoveChoices();
        }
        else if (action === 'Catch')
        {
            this.attemptCatch();
        }
        else if (action === 'Switch')
        {
            this.showSwitchChoices();
        }
        else if (action === 'Run')
        {
            this.clearButtons();
            this.message.setText('You ran away.');
            this.time.delayedCall(800, () => this.endBattle());
        }
    }

    showMoveChoices()
    {
        // remove action buttons
        this.actionButtons.forEach(b => b.destroy());
        this.moveButtons = [];

        const moves = this.playerPokemon.moves && this.playerPokemon.moves.length ? this.playerPokemon.moves : [ { name: 'tackle', power: 40 } ];
        for (let i=0;i<Math.min(4,moves.length);i++)
        {
            const mv = moves[i];
            const btn = this.add.text(640, 420 + i*30, `${mv.name} (${mv.power || 40})`, { fontSize: 20, color: '#000', backgroundColor: '#fff', padding:{x:8,y:4} }).setOrigin(0.5).setDepth(100).setInteractive();
            btn.on('pointerdown', () => this.playerUseMove(mv));
            this.moveButtons.push(btn);
        }
    }

    showSwitchChoices()
    {
        this.clearButtons();
        this.moveButtons = [];

        const switchButtons = [];
        const party = this.playerRoster.party;
        for (let i = 0; i < party.length; i++)
        {
            const pokemon = party[i];
            const label = `${pokemon.name.toUpperCase()} ${pokemon.currentHp <= 0 ? '(Fainted)' : `HP:${pokemon.currentHp}`}`;
            const btn = this.add.text(640, 420 + i*30, label, { fontSize: 20, color: '#000', backgroundColor: '#fff', padding:{x:8,y:4} }).setOrigin(0.5).setDepth(100).setInteractive();
            btn.on('pointerdown', () => this.switchToPokemon(i));
            switchButtons.push(btn);
        }

        this.moveButtons = switchButtons;
        this.message.setText('Choose a Pokémon to switch to or run away.');
    }

    playerUseMove(move)
    {
        this.moveButtons && this.moveButtons.forEach(b => b.disableInteractive());
        this.message.setText(`You used ${move.name}!`);
        const dmg = this.performMove(this.playerPokemon, this.wildPokemon, move);
        this.updateDisplay();

        if (this.wildPokemon.currentHp <= 0)
        {
            this.message.setText('Enemy Pokémon fainted!');
            this.time.delayedCall(800, () => this.endBattle(true));
            return;
        }

        // enemy turn
        this.time.delayedCall(600, () => this.enemyTurn());
    }

    switchToPokemon(index)
    {
        const pokemon = this.playerRoster.party[index];
        if (!pokemon)
        {
            this.message.setText('Invalid switch.');
            return;
        }

        if (pokemon.currentHp <= 0)
        {
            this.message.setText(`${pokemon.name.toUpperCase()} has fainted and cannot battle.`);
            return;
        }

        if (pokemon === this.playerPokemon)
        {
            this.message.setText(`${pokemon.name.toUpperCase()} is already in battle.`);
            return;
        }

        this.playerRoster.setActiveIndex(index);
        this.playerPokemon = pokemon;
        this.message.setText(`Go! ${pokemon.name.toUpperCase()}!`);
        this.updateDisplay();
        this.clearButtons();
        // Free turn - neither Pokémon attacks for 1 second
        this.time.delayedCall(1000, () => {
            this.message.setText('Both Pokémon take a moment to prepare...');
            this.createUi();  // Show action buttons after free turn
        });
    }

    enemyTurn()
    {
        const moves = this.wildPokemon.moves && this.wildPokemon.moves.length ? this.wildPokemon.moves : [ { name: 'scratch', power: 40 } ];
        const mv = Phaser.Utils.Array.GetRandom(moves);
        this.message.setText(`${this.wildPokemon.name} used ${mv.name}!`);
        const dmg = this.performMove(this.wildPokemon, this.playerPokemon, mv);
        this.updateDisplay();

        if (this.playerPokemon.currentHp <= 0)
        {
            this.message.setText(`${this.playerPokemon.name.toUpperCase()} fainted!`);
            this.checkPlayerDefeated();
        }
        else
        {
            // restore action buttons
            this.moveButtons && this.moveButtons.forEach(b => b.destroy());
            this.createUi();
        }
    }

    checkPlayerDefeated()
    {
        const aliveParty = this.playerRoster.party.filter(p => p.currentHp > 0);
        if (aliveParty.length === 0)
        {
            this.message.setText('All your Pokémon have fainted. You lost the battle!');
            this.time.delayedCall(1000, () => this.endBattle(false, true));
        }
        else
        {
            this.message.setText(`Choose another Pokémon or the battle will end.`);
            this.time.delayedCall(1200, () => this.showSwitchChoices());
        }
    }

    performMove(attacker, defender, move)
    {
        const power = move.power || 40;
        const atk = attacker.stats && (attacker.stats.attack || attacker.stats['attack']) ? (attacker.stats.attack || attacker.stats['attack']) : 50;
        const def = defender.stats && (defender.stats.defense || defender.stats['defense']) ? (defender.stats.defense || defender.stats['defense']) : 50;
        const rand = 0.85 + Math.random() * 0.3;
        const dmg = Math.max(1, Math.floor(power * (atk / Math.max(def,1)) * rand));
        defender.currentHp = Math.max(0, defender.currentHp - dmg);
        return dmg;
    }

    attemptCatch()
    {
        this.actionButtons && this.actionButtons.forEach(b => b.disableInteractive());
        const hpRatio = this.wildPokemon.currentHp / this.wildPokemon.maxHp;
        const baseChance = 50;
        const chance = Math.max(5, Math.floor(baseChance + (50 * (1 - hpRatio))));
        const roll = Phaser.Math.Between(1,100);
        if (roll <= chance)
        {
            this.message.setText('Gotcha! Pokémon caught.');
            this.playerRoster.addPokemon(this.wildPokemon);
            this.time.delayedCall(800, () => this.endBattle(true, false, true));
        }
        else
        {
            this.message.setText('Oh no! The Pokémon broke free!');
            this.time.delayedCall(600, () => this.enemyTurn());
        }
    }

    endBattle(playerWon=false, playerLost=false, caught=false)
    {
        if (caught && this.playerRoster)
        {
            console.log('Caught', this.wildPokemon.name);
        }

        if (playerWon && !caught)
        {
            console.log(`Defeated ${this.wildPokemon.name}.`);
        }
        if (playerLost)
        {
            console.log('All Pokémon have fainted. Lost the battle.');
        }

        this.clearButtons();
        this.scene.resume('Game');
        this.scene.stop();
    }
}
