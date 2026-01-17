// app/character/types.ts

export interface CustomAbility {
    name: string;
    value: number;
}

// Основной тип персонажа
export interface CharacterData {
    id: number;
    player: string; // имя игрока
    name: string; // имя персонажа
    generation: string;
    sire: string;
    nature: string;
    demeanor: string; // Маска
    role: string; // Амплуа
    clan: string;
    image?: string;

    // Атрибуты (по 5 точек)
    strength?: number;
    dexterity?: number;
    endurance?: number;
    charisma?: number;
    manipulation?: number;
    appearance?: number;
    perception?: number;
    intelligence?: number;
    wits?: number;

    // Способности
    // Таланты
    athletics?: number;
    alertness?: number;
    brawl?: number;
    intimidation?: number;
    oratory?: number;
    leadership?: number;
    streetwise?: number;
    subterfuge?: number;
    sixthSense?: number;
    empathy?: number;

    // Навыки
    driving?: number;
    theft?: number;
    survival?: number;
    performance?: number;
    animalHandling?: number;
    craft?: number;
    stealth?: number;
    shooting?: number;
    fencing?: number;
    etiquette?: number;

    // Знания
    humanities?: number;
    naturalScience?: number;
    law?: number;
    informatics?: number;
    medicine?: number;
    occult?: number;
    politics?: number;
    investigation?: number;
    finance?: number;
    electronics?: number;

    // Кастомные способности по блокам
    customAbilities?: {
        [blockTitle: string]: CustomAbility[];
    };
}
