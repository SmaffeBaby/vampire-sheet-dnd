"use client";
import React, { useEffect } from "react";
import {
    CharacterData,
    AttributeBlock,
    AttributeKey,
    AttributeBlockId,
} from "../types";

interface AttributesSectionProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData | string, value: any) => void;
}

// Опции для отображения вместо 7/5/3
const PRIORITY_OPTIONS: { label: string; value: 7 | 5 | 3 }[] = [
    { label: "Приоритет", value: 7 },
    { label: "Вторая важность", value: 5 },
    { label: "Третья важность", value: 3 },
];

const AttributesSection: React.FC<AttributesSectionProps> = ({
                                                                 character,
                                                                 updateCharacter,
                                                             }) => {
    const priority: Required<CharacterData["attributePriority"]> =
        character.attributePriority ?? {
            physical: 7,
            social: 5,
            mental: 3,
        };

    const attributeBlocks: AttributeBlock[] = [
        {
            id: "physical",
            title: "Физические",
            attributes: [
                { key: "strength", label: "Сила" },
                { key: "dexterity", label: "Ловкость" },
                { key: "endurance", label: "Выносливость" },
            ],
        },
        {
            id: "social",
            title: "Социальные",
            attributes: [
                { key: "charisma", label: "Обаяние" },
                { key: "manipulation", label: "Манипуляция" },
                { key: "appearance", label: "Привлекательность" },
            ],
        },
        {
            id: "mental",
            title: "Ментальные",
            attributes: [
                { key: "perception", label: "Восприятие" },
                { key: "intelligence", label: "Интеллект" },
                { key: "wits", label: "Смекалка" },
            ],
        },
    ];

    // Инициализация атрибутов минимум 1
    useEffect(() => {
        attributeBlocks.forEach((block) => {
            block.attributes.forEach((attr) => {
                if (!character[attr.key] || character[attr.key]! < 1) {
                    updateCharacter(attr.key, 1);
                }
            });
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Смена приоритета (swap)
    const changePriority = (
        blockId: AttributeBlockId,
        newValue: 7 | 5 | 3
    ) => {
        const currentValue = priority[blockId];
        if (currentValue === newValue) return;

        const newPriority = { ...priority };

        const other = (
            Object.entries(priority) as [AttributeBlockId, 7 | 5 | 3][]
        ).find(([, value]) => value === newValue);

        if (other) {
            const [otherId] = other;
            newPriority[otherId] = currentValue;
        }

        newPriority[blockId] = newValue;

        updateCharacter("attributePriority", newPriority);
    };

    return (
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-6">
            <h2 className="text-2xl font-semibold">Характеристики</h2>

            {attributeBlocks.map((block) => {
                const maxPoints = priority[block.id];
                const base = block.attributes.length;

                const spent =
                    block.attributes.reduce<number>((acc, attr) => {
                        return acc + ((character[attr.key] ?? 1) - 1);
                    }, 0);

                const remaining = maxPoints - spent;

                return (
                    <div key={block.id} className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold">
                                {block.title} (Осталось: {remaining})
                            </h3>

                            <select
                                value={maxPoints}
                                onChange={(e) =>
                                    changePriority(
                                        block.id,
                                        Number(e.target.value) as 7 | 5 | 3
                                    )
                                }
                                className="bg-gray-700 border border-gray-600 rounded px-2 py-1"
                            >
                                {PRIORITY_OPTIONS.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {block.attributes.map((attr) => {
                            const value = character[attr.key] ?? 1;

                            return (
                                <div
                                    key={attr.key}
                                    className="flex items-center gap-2"
                                >
                                    <label className="w-32">{attr.label}</label>

                                    <div className="flex gap-1">
                                        {Array.from({ length: 5 }).map((_, i) => {
                                            const newVal = i + 1;
                                            const delta = newVal - value;

                                            return (
                                                <div
                                                    key={i}
                                                    onClick={() => {
                                                        if (
                                                            delta > 0 &&
                                                            spent + delta >
                                                            maxPoints
                                                        )
                                                            return;

                                                        updateCharacter(
                                                            attr.key,
                                                            Math.max(1, newVal)
                                                        );
                                                    }}
                                                    className={`w-6 h-6 rounded-full cursor-pointer border border-gray-500 ${
                                                        i < value
                                                            ? "bg-green-500"
                                                            : "bg-gray-700"
                                                    }`}
                                                />
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                );
            })}
        </section>
    );
};

export default AttributesSection;
