"use client";
import { useState } from "react";
import { CharacterData } from "../types";

interface WeaknessSectionProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData, value: any) => Promise<void>;
}

export default function WeaknessSection({ character, updateCharacter }: WeaknessSectionProps) {
    const weaknesses = character.weaknesses ?? [];

    const addWeakness = () => {
        const newWeakness = {
            id: Date.now(),
            name: "",
            checked: 0,
        };
        const newList = [...weaknesses, newWeakness];
        updateCharacter("weaknesses", newList);
    };

    const updateWeakness = (id: number, key: "name" | "checked", value: string | number) => {
        const newList = weaknesses.map((w) =>
            w.id === id ? { ...w, [key]: value } : w
        );
        updateCharacter("weaknesses", newList);
    };

    const removeWeakness = (id: number) => {
        const newList = weaknesses.filter((w) => w.id !== id);
        updateCharacter("weaknesses", newList);
    };

    return (
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-4 mt-6">
            <h2 className="text-2xl font-semibold mb-4">Слабость</h2>
            <button
                onClick={addWeakness}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white transition mb-4"
            >
                Добавить поле
            </button>
            <div className="space-y-2">
                {weaknesses.map((w) => (
                    <div key={w.id} className="flex items-center gap-3">
                        <div
                            className={`w-6 h-6 border border-gray-500 cursor-pointer ${
                                w.checked ? "bg-red-500" : "bg-gray-700"
                            }`}
                            onClick={() => updateWeakness(w.id, "checked", w.checked ? 0 : 1)}
                        />
                        <input
                            type="text"
                            value={w.name}
                            onChange={(e) => updateWeakness(w.id, "name", e.target.value)}
                            className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                            placeholder="Название слабости"
                        />
                        <button
                            onClick={() => removeWeakness(w.id)}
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
