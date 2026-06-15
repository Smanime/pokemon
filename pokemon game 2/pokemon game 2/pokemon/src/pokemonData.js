export const POKEMON_LIST = [
    {
        id: 252,
        name: 'treecko',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/pokemon/other/official-artwork/252.png',
        types: ['grass'],
        abilities: ['overgrow', 'unburden'],
        baseExperience: 62
    },
    {
        id: 25,
        name: 'pikachu',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/pokemon/other/official-artwork/25.png',
        types: ['electric'],
        abilities: ['static', 'lightning-rod'],
        baseExperience: 112
    },
    {
        id: 4,
        name: 'charmander',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/pokemon/other/official-artwork/4.png',
        types: ['fire'],
        abilities: ['blaze', 'solar-power'],
        baseExperience: 62
    },
    {
        id: 7,
        name: 'squirtle',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/pokemon/other/official-artwork/7.png',
        types: ['water'],
        abilities: ['torrent', 'rain-dish'],
        baseExperience: 63
    },
    {
        id: 149,
        name: 'dragonite',
        sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/pokemon/other/official-artwork/149.png',
        types: ['dragon', 'flying'],
        abilities: ['inner-focus', 'multiscale'],
        baseExperience: 270
    }
];

export function getRandomPokemon() {
    return POKEMON_LIST[Math.floor(Math.random() * POKEMON_LIST.length)];
}
