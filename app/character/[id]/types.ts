export interface SpecializationPair {
    id: string; // уникальный id пары
    ability: string;
    specialization: string;
    points: number; // 0–5
}

export interface CustomAbility {
    label: string;
    value: number;
}

export interface CharacterData {
    id: number;
    player: string;
    name: string;
    generation: string;
    sire: string;
    nature: string;
    demeanor: string;
    role: string;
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

    // Способности
    customAbilities?: Record<string, CustomAbility[]>; // ключ — блок (Таланты/Навыки/Знания)

    disciplines?: { key: string; label: string; value?: number }[];
    bioFacts?: { key: string; label: string; value?: number }[];
    conscience?: number;
    selfControl?: number;
    courage?: number;

    specializations?: SpecializationPair[];
}
