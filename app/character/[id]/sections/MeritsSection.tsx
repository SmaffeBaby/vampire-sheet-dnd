"use client";
import { CharacterData } from "../types";

interface MeritsSectionProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData, value: any) => Promise<void>;
}

export default function MeritsSection({ character, updateCharacter }: MeritsSectionProps) {
    const merits = character.merits ?? [];

    const addMerit = () => {
        const newMerit = {
            id: Date.now(),
            name: "",
            cost: "",
        };
        updateCharacter("merits", [...merits, newMerit]);
    };

    const updateMerit = (id: number, key: "name" | "cost", value: string) => {
        const newList = merits.map((m) =>
            m.id === id ? { ...m, [key]: value } : m
        );
        updateCharacter("merits", newList);
    };

    const removeMerit = (id: number) => {
        const newList = merits.filter((m) => m.id !== id);
        updateCharacter("merits", newList);
    };

    return (
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-4 mt-6">
            <h2 className="text-2xl font-semibold mb-4">Достоинства и недостатки</h2>
            <button
                onClick={addMerit}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white transition mb-4"
            >
                Добавить поле
            </button>

            <div className="space-y-2">
                {merits.map((m) => (
                    <div key={m.id} className="flex items-center gap-3">
                        <input
                            type="text"
                            value={m.name}
                            onChange={(e) => updateMerit(m.id, "name", e.target.value)}
                            className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                            placeholder="Название"
                        />
                        <input
                            type="text"
                            value={m.cost}
                            onChange={(e) => updateMerit(m.id, "cost", e.target.value)}
                            className="p-2 rounded bg-gray-700 text-gray-100 w-24"
                            placeholder="Цена"
                        />
                        <button
                            onClick={() => removeMerit(m.id)}
                            className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-white transition"
                        >
                            Удалить
                        </button>
                    </div>
                ))}
            </div>
        </section>
    );
}
