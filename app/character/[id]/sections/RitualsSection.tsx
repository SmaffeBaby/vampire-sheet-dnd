"use client";
import { CharacterData } from "../types";

interface RitualsSectionProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData, value: any) => Promise<void>;
}

export default function RitualsSection({ character, updateCharacter }: RitualsSectionProps) {
    const rituals = character.rituals ?? [];

    // Добавить новый ритуал
    const addRitual = () => {
        const newRitual = { id: Date.now(), name: "", level: "" };
        updateCharacter("rituals", [...rituals, newRitual]);
    };

    // Обновить поле ритуала
    const updateRitual = (id: number, key: "name" | "level", value: string) => {
        const newList = rituals.map((r) =>
            r.id === id ? { ...r, [key]: value } : r
        );
        updateCharacter("rituals", newList);
    };

    // Удалить ритуал
    const removeRitual = (id: number) => {
        const newList = rituals.filter((r) => r.id !== id);
        updateCharacter("rituals", newList);
    };

    return (
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-4 mt-6">
            <h2 className="text-2xl font-semibold mb-4">Ритуалы</h2>

            {rituals.map((r) => (
                <div key={r.id} className="flex items-center gap-3 mb-2">
                    <input
                        type="text"
                        placeholder="Ритуал"
                        value={r.name}
                        onChange={(e) => updateRitual(r.id, "name", e.target.value)}
                        className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                    />
                    <input
                        type="text"
                        placeholder="Уровень"
                        value={r.level}
                        onChange={(e) => updateRitual(r.id, "level", e.target.value)}
                        className="p-2 rounded bg-gray-700 text-gray-100 w-24"
                    />
                    <button
                        onClick={() => removeRitual(r.id)}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-white"
                    >
                        Удалить
                    </button>
                </div>
            ))}

            <button
                onClick={addRitual}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white mt-2"
            >
                Добавить ритуал
            </button>
        </section>
    );
}
