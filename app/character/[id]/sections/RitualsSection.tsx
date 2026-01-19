"use client";
import { CharacterData } from "../types";

interface RitualsSectionProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData, value: any) => Promise<void>;
}

export default function RitualsSection({ character, updateCharacter }: RitualsSectionProps) {
    const rituals = character.rituals ?? [];

    const addRitual = () => {
        const newRitual = { id: Date.now(), name: "", level: "" };
        updateCharacter("rituals", [...rituals, newRitual]);
    };

    const updateRitual = (id: number, key: "name" | "level", value: string) => {
        const newList = rituals.map((r) => (r.id === id ? { ...r, [key]: value } : r));
        updateCharacter("rituals", newList);
    };

    const removeRitual = (id: number) => {
        const newList = rituals.filter((r) => r.id !== id);
        updateCharacter("rituals", newList);
    };

    return (
        <section className="bg-gray-800 p-4 sm:p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-4 mt-6">
            <h2 className="text-xl sm:text-2xl font-semibold mb-2 sm:mb-4 text-center sm:text-left">Ритуалы</h2>

            <div className="space-y-2">
                {rituals.map((r) => (
                    <div
                        key={r.id}
                        className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 bg-gray-700 p-2 rounded"
                    >
                        <input
                            type="text"
                            placeholder="Ритуал"
                            value={r.name}
                            onChange={(e) => updateRitual(r.id, "name", e.target.value)}
                            className="p-2 rounded bg-gray-600 text-gray-100 w-full sm:flex-1"
                        />
                        <input
                            type="text"
                            placeholder="Уровень"
                            value={r.level}
                            onChange={(e) => updateRitual(r.id, "level", e.target.value)}
                            className="p-2 rounded bg-gray-600 text-gray-100 w-full sm:w-24"
                        />
                        <button
                            onClick={() => removeRitual(r.id)}
                            className="mt-1 sm:mt-0 sm:ml-auto px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-white"
                        >
                            Удалить
                        </button>
                    </div>
                ))}
            </div>

            <button
                onClick={addRitual}
                className="w-full sm:w-auto px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white mt-2"
            >
                Добавить ритуал
            </button>
        </section>
    );
}
