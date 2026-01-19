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
    points: number; // 0–5
}

export default function SpecializationsSection({ character, updateCharacter }: SpecializationsSectionProps) {
    const [pairs, setPairs] = useState<SpecializationPair[]>([]);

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
        <section className="bg-gray-800 p-4 sm:p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-4 mt-6">
            <h2 className="text-xl sm:text-2xl font-semibold mb-2 sm:mb-4 text-center sm:text-left">Специализации</h2>

            {pairs.map((pair) => (
                <div
                    key={pair.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 bg-gray-700 p-3 rounded"
                >
                    <input
                        type="text"
                        placeholder="Способность"
                        value={pair.ability}
                        onChange={(e) => updatePair(pair.id, "ability", e.target.value)}
                        className="p-2 rounded bg-gray-600 text-gray-100 w-full sm:flex-1"
                    />
                    <input
                        type="text"
                        placeholder="Специализация"
                        value={pair.specialization}
                        onChange={(e) => updatePair(pair.id, "specialization", e.target.value)}
                        className="p-2 rounded bg-gray-600 text-gray-100 w-full sm:flex-1"
                    />

                    {/* Кружочки распределения очков */}
                    <div className="flex gap-2 justify-start sm:justify-center mt-2 sm:mt-0">
                        {[...Array(5)].map((_, i) => {
                            const index = i + 1;
                            return (
                                <div
                                    key={i}
                                    onClick={() => {
                                        let newPoints = index;
                                        if (pair.points === index) newPoints = 0;
                                        updatePair(pair.id, "points", newPoints);
                                    }}
                                    className={`w-8 h-8 sm:w-6 sm:h-6 rounded-full cursor-pointer border border-gray-500 ${
                                        i < pair.points ? "bg-green-500" : "bg-gray-600"
                                    }`}
                                />
                            );
                        })}
                    </div>

                    <button
                        onClick={() => removePair(pair.id)}
                        className="mt-2 sm:mt-0 sm:ml-auto px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-white"
                    >
                        Удалить
                    </button>
                </div>
            ))}

            <button
                onClick={addPair}
                className="w-full sm:w-auto mt-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white"
            >
                Добавить пару
            </button>
        </section>
    );
}
