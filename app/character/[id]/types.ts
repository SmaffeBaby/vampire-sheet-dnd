export interface SpecializationPair {
    id: string; // уникальный id пары
    ability: string;
    specialization: string;
    points: number; // 0–5
}

export interface Attribute {
    key: keyof Pick<
        CharacterData,
        | "strength"
        | "dexterity"
        | "endurance"
        | "charisma"
        | "manipulation"
        | "appearance"
        | "perception"
        | "intelligence"
        | "wits"
    >;
    label: string;
}

// Тип для блока атрибутов
export interface Block {
    title: string;
    maxPoints: number;
    attributes: Attribute[];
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

    humanityPath?: {
        text: string;
        dots: number; // 0-10
        pillar: {
            text: string;
            value: number;
        };
    };

    will?: {
        dots: number; // 0-10
        squares: number; // 0-10
    };

    bloodPool?: {
        squares: number[]; // массив из 20, 0 или 1
        spentLimit: string; // текстовое поле
    };

    health?: {
        bruised: number;        // Помят
        lightWounded: number;   // Легко ранен (-1)
        wounded: number;        // Ранен (-1)
        seriouslyWounded: number; // Серьезно ранен (-2)
        badlyWounded: number;   // Тяжело ранен (-2)
        veryBad: number;        // Совсем плох (-5)
        incapacitated: number;  // Невоеспособен
    };

    weaknesses?: {
        id: number;       // уникальный идентификатор
        name: string;     // название слабости
        checked: number;  // 0 или 1
    }[];

    merits?: {
        id: number;       // уникальный идентификатор
        name: string;     // название
        cost: string;     // цена
    }[];

    otherParams?: {
        id: number;        // уникальный идентификатор
        name: string;      // название поля
        value: number;     // количество заполненных кружков (0–5)
    }[];

    rituals?: {
        id: number;       // уникальный идентификатор
        name: string;     // название ритуала
        level: string;    // уровень ритуала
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

    allies?: {
        id: number;
        name: string;
    }[];

    propertyEquipment?: { id: number; property: string; equipment: string }[];

    combatEncounters?: CombatEncounter[];

    specializations?: SpecializationPair[];
}
