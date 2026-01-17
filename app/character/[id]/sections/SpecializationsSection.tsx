"use client";
import { useState, useEffect } from "react";
import { CharacterData } from "../types";

interface SpecializationsSectionProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData | string, value: any) => Promise<void>;
}

interface SpecializationPair {
    id: string;
    ability: string;
    specialization: string;
    points: number; // сколько очков распределено (0–5)
}

export default function SpecializationsSection({ character, updateCharacter }: SpecializationsSectionProps) {
    const [pairs, setPairs] = useState<SpecializationPair[]>([]);

    // Загружаем пары из character
    useEffect(() => {
        if (!character.specializations) {
            updateCharacter("specializations", []);
            setPairs([]);
            return;
        }
        setPairs(character.specializations);
    }, [character]);

    const addPair = () => {
        const newPair: SpecializationPair = {
            id: Date.now().toString(),
            ability: "",
            specialization: "",
            points: 0,
        };
        const newPairs = [...pairs, newPair];
        setPairs(newPairs);
        updateCharacter("specializations", newPairs);
    };

    const updatePair = (id: string, field: "ability" | "specialization" | "points", value: string | number) => {
        const newPairs = pairs.map(p => p.id === id ? { ...p, [field]: value } : p);
        setPairs(newPairs);
        updateCharacter("specializations", newPairs);
    };

    const removePair = (id: string) => {
        const newPairs = pairs.filter(p => p.id !== id);
        setPairs(newPairs);
        updateCharacter("specializations", newPairs);
    };

    return (
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-4 mt-6">
            <h2 className="text-2xl font-semibold mb-4">Специализации</h2>

            {pairs.map((pair) => (
                <div key={pair.id} className="flex items-center gap-4">
                    <input
                        type="text"
                        placeholder="Способность"
                        value={pair.ability}
                        onChange={(e) => updatePair(pair.id, "ability", e.target.value)}
                        className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                    />
                    <input
                        type="text"
                        placeholder="Специализация"
                        value={pair.specialization}
                        onChange={(e) => updatePair(pair.id, "specialization", e.target.value)}
                        className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                    />

                    {/* Кружочки распределения очков */}
                    <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => {
                            const index = i + 1;
                            return (
                                <div
                                    key={i}
                                    onClick={() => {
                                        let newPoints = index;
                                        if (pair.points === index) newPoints = 0; // клик на уже выбранное — обнуляем
                                        updatePair(pair.id, "points", newPoints);
                                    }}
                                    className={`w-6 h-6 rounded-full cursor-pointer border border-gray-500 ${
                                        i < pair.points ? "bg-green-500" : "bg-gray-700"
                                    }`}
                                />
                            );
                        })}
                    </div>

                    <button
                        onClick={() => removePair(pair.id)}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-white"
                    >
                        Удалить
                    </button>
                </div>
            ))}

            <button
                onClick={addPair}
                className="mt-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white"
            >
                Добавить пару
            </button>
        </section>
    );
}
