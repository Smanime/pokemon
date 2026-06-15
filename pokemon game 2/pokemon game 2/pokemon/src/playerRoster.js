export default class PlayerRoster
{
    constructor(scene)
    {
        this.scene = scene;
        this.party = []; // list of player-owned Pokemon
        this.activeIndex = 0;
    }

    async loadStarterFromUrl(url)
    {
        try
        {
            const res = await fetch(url);
            if (!res.ok) throw new Error('Failed to fetch pokemon');
            const data = await res.json();

            // pick up to 4 moves (prefer moves with move.url available)
            const movesToFetch = data.moves.slice(0, 8).map(m => m.move).filter(m => m && m.url);
            const selectedMoves = movesToFetch.slice(0, 4);

            const moves = [];
            for (const move of selectedMoves)
            {
                try
                {
                    const mr = await fetch(move.url);
                    if (!mr.ok) continue;
                    const mdata = await mr.json();
                    moves.push({
                        name: mdata.name,
                        power: mdata.power || 40,
                        accuracy: mdata.accuracy || 100,
                        type: mdata.type ? mdata.type.name : 'normal'
                    });
                }
                catch (err)
                {
                    // fallback to basic move
                    moves.push({ name: move.name, power: 40, accuracy: 100, type: 'normal' });
                }
            }

            // gather stats
            const stats = {};
            for (const s of data.stats)
            {
                stats[s.stat.name] = s.base_stat;
            }

            const pokemon = {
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

            this.party.push(pokemon);
            return pokemon;
        }
        catch (err)
        {
            console.error('Error loading starter:', err);
            throw err;
        }
    }

    getFirstPokemon()
    {
        return this.party.length ? this.party[0] : null;
    }

    getActivePokemon()
    {
        return this.party.length ? this.party[this.activeIndex] : null;
    }

    setActiveIndex(index)
    {
        if (index < 0 || index >= this.party.length) return;
        this.activeIndex = index;
    }

    addPokemon(pokemon)
    {
        this.party.push(pokemon);
        if (this.party.length === 1)
        {
            this.activeIndex = 0;
        }
    }
}
