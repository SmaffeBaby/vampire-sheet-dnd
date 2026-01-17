"use client";
import React from "react";
import { CharacterData, Block } from "../types";

interface AttributesSectionProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData, value: number) => void;
}

const AttributesSection: React.FC<AttributesSectionProps> = ({ character, updateCharacter }) => {
    const attributeBlocks: Block[] = [
        {
            title: "Физические",
            maxPoints: 7,
            attributes: [
                { key: "strength", label: "Сила" },
                { key: "dexterity", label: "Ловкость" },
                { key: "endurance", label: "Выносливость" },
            ],
        },
        {
            title: "Социальные",
            maxPoints: 5,
            attributes: [
                { key: "charisma", label: "Обаяние" },
                { key: "manipulation", label: "Манипуляция" },
                { key: "appearance", label: "Привлекательность" },
            ],
        },
        {
            title: "Ментальные",
            maxPoints: 3,
            attributes: [
                { key: "perception", label: "Восприятие" },
                { key: "intelligence", label: "Интеллект" },
                { key: "wits", label: "Смекалка" },
            ],
        },
    ];

    return (
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-6 mt-6">
            <h2 className="text-2xl font-semibold mb-4">Характеристики</h2>

            {attributeBlocks.map((block) => {
                // Используем числовые значения
                const totalUsed = block.attributes.reduce(
                    (acc, attr) => acc + Number(character[attr.key] ?? 0),
                    0
                );
                const remaining = block.maxPoints - totalUsed;

                return (
                    <div key={block.title} className="mb-6">
                        <h3 className="font-semibold mb-2">
                            {block.title} (Использовано: {totalUsed}, Осталось: {remaining})
                        </h3>
                        <div className="space-y-2">
                            {block.attributes.map((attr) => {
                                const val = Number(character[attr.key] ?? 0);
                                const maxVisual = 5; // всегда 5 кружков

                                return (
                                    <div key={attr.key} className="flex items-center gap-2">
                                        <label className="w-32">{attr.label}:</label>
                                        <div className="flex gap-1">
                                            {[...Array(maxVisual)].map((_, i) => (
                                                <div
                                                    key={i}
                                                    onClick={() => {
                                                        let newVal = i + 1;
                                                        // Если клик на уже установленное значение, обнуляем
                                                        if (val === newVal) newVal = 0;
                                                        const delta = newVal - val;
                                                        if (delta > 0 && totalUsed + delta > block.maxPoints) return;
                                                        updateCharacter(attr.key, newVal);
                                                    }}
                                                    className={`w-6 h-6 rounded-full cursor-pointer border border-gray-500 ${
                                                        i < val ? "bg-green-500" : "bg-gray-700"
                                                    }`}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </section>
    );
};

export default AttributesSection;
