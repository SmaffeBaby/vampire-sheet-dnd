// ===== Атрибуты =====
export type AttributeKey =
    | "strength"
    | "dexterity"
    | "endurance"
    | "charisma"
    | "manipulation"
    | "appearance"
    | "perception"
    | "intelligence"
    | "wits";

export type AttributeBlockId = "physical" | "social" | "mental";

export interface AttributeBlock {
    id: AttributeBlockId;
    title: string;
    attributes: {
        key: AttributeKey;
        label: string;
    }[];
}

export interface PropertyEquipmentPair {
    id: number;
    property: string;
    equipment: string;
}

export interface SpecializationPair {
    id: string;
    ability: string;
    specialization: string;
    points: number; // 0–5
}

export interface Ally {
    id: number;
    name: string;
}

export interface CombatEncounter {
    id: number;
    weapon: string;
    difficulty: string;
    damage: string;
    range: string;
    speed: string;
    magazine: string;
    size: string;
}




// ======================
// Пользовательские способности
// ======================
export interface CustomAbility {
    label: string;
    value: number; // 0–3
}

// ======================
// Персонаж
// ======================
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

    // ======================
    // Атрибуты (минимум 1)
    // ======================
    strength?: number;
    dexterity?: number;
    endurance?: number;
    charisma?: number;
    manipulation?: number;
    appearance?: number;
    perception?: number;
    intelligence?: number;
    wits?: number;

    // Приоритет атрибутов (ДОП. очки)
    attributePriority?: {
        physical: 7 | 5 | 3;
        social: 7 | 5 | 3;
        mental: 7 | 5 | 3;
    };

    // ======================
    // Таланты (максимум 3 на один пункт, всего блок 13/9/5)
    // ======================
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

    // ======================
    // Навыки (максимум 3 на один пункт, всего блок 13/9/5)
    // ======================
    drive?: number;
    stealth?: number;
    survival?: number;
    performance?: number;
    animalHandling?: number;
    craft?: number;
    sneak?: number;
    shooting?: number;
    fencing?: number;
    etiquette?: number;

    // ======================
    // Знания (максимум 3 на один пункт, всего блок 13/9/5)
    // ======================
    humanities?: number;
    naturalSciences?: number;
    law?: number;
    informatics?: number;
    medicine?: number;
    occult?: number;
    politics?: number;
    investigation?: number;
    finance?: number;
    electronics?: number;

    // ======================
    // Пользовательские способности
    // ======================
    customAbilities?: Record<string, CustomAbility[]>; // ключ — блок: "Таланты"/"Навыки"/"Знания"

    // Приоритет блоков способностей
    abilitiesPriority?: {
        "Таланты": 13 | 9 | 5;
        "Навыки": 13 | 9 | 5;
        "Знания": 13 | 9 | 5;
    };

    // ======================
    // Остальные поля
    // ======================
    disciplines?: { key: string; label: string; value?: number }[];
    bioFacts?: { key: string; label: string; value?: number }[];

    conscience?: number;
    selfControl?: number;
    courage?: number;

    humanityPath?: {
        text: string;
        dots: number;
        pillar: { text: string; value: number };
    };

    will?: {
        dots: number;
        squares: number;
    };

    bloodPool?: {
        squares: number[];
        spentLimit: string;
    };

    health?: {
        bruised: number;
        lightWounded: number;
        wounded: number;
        seriouslyWounded: number;
        badlyWounded: number;
        veryBad: number;
        incapacitated: number;
    };

    weaknesses?: {
        id: number;
        name: string;
        checked: 0 | 1;
    }[];

    merits?: {
        id: number;
        name: string;
        cost: string;
    }[];

    otherParams?: {
        id: number;
        name: string;
        value: number;
    }[];

    rituals?: {
        id: number;
        name: string;
        level: string;
    }[];

    history?: string;
    goals?: string;
    description?: string;


    birthDate?: string;
    visibleAge?: string;
    deathDate?: string;
    gender?: string;
    race?: string;
    hair?: string;
    eyes?: string;
    height?: string;
    weight?: string;
    bodyType?: string;
    nationality?: string;

    propertyEquipment?: PropertyEquipmentPair[];
    specializations?: SpecializationPair[];

    allies?: Ally[];
    combatEncounters?: CombatEncounter[];
}
