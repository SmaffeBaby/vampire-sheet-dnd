export interface CharacterData {
    id: number;
    player: string;
    name: string;
    generation: string;
    sire: string;
    nature: string;
    demeanor: string; // Маска
    role: string; // Амплуа
    clan: string;
    image?: string;

    // Атрибуты
    strength?: number;
    dexterity?: number;
    endurance?: number;
    charisma?: number;
    manipulation?: number;
    appearance?: number;
    perception?: number;
    intelligence?: number;
    wits?: number;
}

export interface Attribute {
    key: keyof CharacterData;
    label: string;
}

export interface Block {
    title: string;
    maxPoints: number;
    attributes: Attribute[];
}
