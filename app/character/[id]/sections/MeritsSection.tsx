"use client";
import { CharacterData } from "../types";

interface MeritsSectionProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData, value: any) => Promise<void>;
}

export default function MeritsSection({ character, updateCharacter }: MeritsSectionProps) {
    const merits = character.merits ?? [];

    const addMerit = () => {
        const newMerit = { id: Date.now(), name: "", cost: "" };
        updateCharacter("merits", [...merits, newMerit]);
    };

    const updateMerit = (id: number, key: "name" | "cost", value: string) => {
        const newList = merits.map((m) => (m.id === id ? { ...m, [key]: value } : m));
        updateCharacter("merits", newList);
    };

    const removeMerit = (id: number) => {
        const newList = merits.filter((m) => m.id !== id);
        updateCharacter("merits", newList);
    };

    return (
        <section className="bg-gray-800 p-4 sm:p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-4 mt-6">
            <h2 className="text-xl sm:text-2xl font-semibold mb-2 sm:mb-4 text-center sm:text-left">
                Достоинства и недостатки
            </h2>

            <button
                onClick={addMerit}
                className="w-full sm:w-auto px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white transition mb-4"
            >
                Добавить поле
            </button>

            <div className="space-y-2">
                {merits.map((m) => (
                    <div
                        key={m.id}
                        className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 bg-gray-700 p-2 rounded"
                    >
                        <input
                            type="text"
                            value={m.name}
                            onChange={(e) => updateMerit(m.id, "name", e.target.value)}
                            className="p-2 rounded bg-gray-600 text-gray-100 w-full sm:flex-1"
                            placeholder="Название"
                        />
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 mt-1 sm:mt-0">
                            <input
                                type="text"
                                value={m.cost}
                                onChange={(e) => updateMerit(m.id, "cost", e.target.value)}
                                className="p-2 rounded bg-gray-600 text-gray-100 w-full sm:w-24"
                                placeholder="Цена"
                            />
                            <button
                                onClick={() => removeMerit(m.id)}
                                className="w-full sm:w-auto px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-white transition"
                            >
                                Удалить
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
