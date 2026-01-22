"use client";
import { CharacterData } from "../types";

interface CombatEncounter {
    id: number;
    weapon: string;
    difficulty: string;
    damage: string;
    range: string;
    speed: string;
    magazine: string;
    size: string;
}

interface Props {
    character: CharacterData & { combatEncounters?: CombatEncounter[] }; // Добавлено опциональное поле
    updateCharacter: (field: keyof CharacterData | "combatEncounters", value: any) => void;
}

export default function CombatEncountersSection({ character, updateCharacter }: Props) {
    // Используем пустой массив, если combatEncounters нет
    const encounters: CombatEncounter[] = character.combatEncounters ?? [];

    const addEncounter = () => {
        const newEncounter: CombatEncounter = {
            id: Date.now(),
            weapon: "",
            difficulty: "",
            damage: "",
            range: "",
            speed: "",
            magazine: "",
            size: "",
        };
        updateCharacter("combatEncounters", [...encounters, newEncounter]);
    };

    const updateEncounter = (id: number, key: keyof Omit<CombatEncounter, "id">, value: string) => {
        const newList = encounters.map((e) => (e.id === id ? { ...e, [key]: value } : e));
        updateCharacter("combatEncounters", newList);
    };

    const removeEncounter = (id: number) => {
        const newList = encounters.filter((e) => e.id !== id);
        updateCharacter("combatEncounters", newList);
    };

    return (
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-5xl mx-auto space-y-4 mt-6">
            <h2 className="text-2xl font-semibold mb-4">Боевые столкновения</h2>

            {encounters.map((e) => (
                <div key={e.id} className="flex flex-wrap gap-2 items-center mb-2">
                    <input
                        type="text"
                        placeholder="Оружие/Атака"
                        value={e.weapon}
                        onChange={(ev) => updateEncounter(e.id, "weapon", ev.target.value)}
                        className="p-2 rounded bg-gray-700 text-gray-100 flex-1 min-w-[120px]"
                    />
                    <input
                        type="text"
                        placeholder="Сложность"
                        value={e.difficulty}
                        onChange={(ev) => updateEncounter(e.id, "difficulty", ev.target.value)}
                        className="p-2 rounded bg-gray-700 text-gray-100 w-24"
                    />
                    <input
                        type="text"
                        placeholder="Урон"
                        value={e.damage}
                        onChange={(ev) => updateEncounter(e.id, "damage", ev.target.value)}
                        className="p-2 rounded bg-gray-700 text-gray-100 w-24"
                    />
                    <input
                        type="text"
                        placeholder="Дальность"
                        value={e.range}
                        onChange={(ev) => updateEncounter(e.id, "range", ev.target.value)}
                        className="p-2 rounded bg-gray-700 text-gray-100 w-24"
                    />
                    <input
                        type="text"
                        placeholder="Скорость"
                        value={e.speed}
                        onChange={(ev) => updateEncounter(e.id, "speed", ev.target.value)}
                        className="p-2 rounded bg-gray-700 text-gray-100 w-24"
                    />
                    <input
                        type="text"
                        placeholder="Магазин"
                        value={e.magazine}
                        onChange={(ev) => updateEncounter(e.id, "magazine", ev.target.value)}
                        className="p-2 rounded bg-gray-700 text-gray-100 w-24"
                    />
                    <input
                        type="text"
                        placeholder="Размер"
                        value={e.size}
                        onChange={(ev) => updateEncounter(e.id, "size", ev.target.value)}
                        className="p-2 rounded bg-gray-700 text-gray-100 w-24"
                    />
                    <button
                        onClick={() => removeEncounter(e.id)}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-white"
                    >
                        Удалить
                    </button>
                </div>
            ))}

            <button
                onClick={addEncounter}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white mt-2"
            >
                Добавить столкновение
            </button>
        </section>
    );
}
