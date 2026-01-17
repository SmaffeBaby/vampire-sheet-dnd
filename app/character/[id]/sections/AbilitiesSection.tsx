"use client";
import { useState } from "react";
import { CharacterData } from "../types";

interface Attribute {
    key: keyof CharacterData;
    label: string;
}

interface Block {
    title: string;
    maxPoints: number;
    attributes: Attribute[];
}

interface CustomAbility {
    name: string;
    value: number;
}

interface AbilitiesSectionProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData, value: string | number | any) => Promise<void>;
}

export default function AbilitiesSection({ character, updateCharacter }: AbilitiesSectionProps) {
    // Определяем стандартные блоки
    const blocks: Block[] = [
        {
            title: "Таланты",
            maxPoints: 13,
            attributes: [
                { key: "athletics", label: "Атлетика" },
                { key: "alertness", label: "Бдительность" },
                { key: "brawl", label: "Драка" },
                { key: "intimidation", label: "Запугивание" },
                { key: "persuasion", label: "Красноречие" },
                { key: "leadership", label: "Лидерство" },
                { key: "streetwise", label: "Уличное чутьё" },
                { key: "subterfuge", label: "Хитрость" },
                { key: "sixthSense", label: "Шестое чувство" },
                { key: "empathy", label: "Эмпатия" },
            ],
        },
        {
            title: "Навыки",
            maxPoints: 9,
            attributes: [
                { key: "driving", label: "Вождение" },
                { key: "stealth", label: "Воровство" },
                { key: "survival", label: "Выживание" },
                { key: "performance", label: "Исполнение" },
                { key: "animalHandling", label: "Обращение с животными" },
                { key: "craft", label: "Ремесло" },
                { key: "subterfugeSkill", label: "Скрытность" },
                { key: "shooting", label: "Стрельба" },
                { key: "fencing", label: "Фехтование" },
                { key: "etiquette", label: "Этикет" },
            ],
        },
        {
            title: "Знания",
            maxPoints: 5,
            attributes: [
                { key: "humanities", label: "Гуманитарные науки" },
                { key: "science", label: "Естественные науки" },
                { key: "law", label: "Законы" },
                { key: "computer", label: "Информатика" },
                { key: "medicine", label: "Медицина" },
                { key: "occult", label: "Оккультизм" },
                { key: "politics", label: "Политика" },
                { key: "investigation", label: "Расследование" },
                { key: "finance", label: "Финансы" },
                { key: "electronics", label: "Электроника" },
            ],
        },
    ];

    // Получаем кастомные способности
    const customAbilities = character.customAbilities || {};

    const renderAbilities = (block: Block) => {
        const totalUsed = block.attributes.reduce(
            (acc, attr) => acc + (Number(character[attr.key] || 0)),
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
                        const val = Number(character[attr.key] || 0);
                        const maxVisual = 5; // всегда 5 кружков

                        return (
                            <div key={attr.key} className="flex items-center gap-2">
                                <label className="w-36">{attr.label}:</label>
                                <div className="flex gap-1">
                                    {[...Array(maxVisual)].map((_, i) => {
                                        const handleClick = () => {
                                            let newVal = i + 1;
                                            if (val === newVal) newVal = 0; // снять очко
                                            const delta = newVal - val;
                                            if (delta > 0 && totalUsed + delta > block.maxPoints) return;
                                            updateCharacter(attr.key, newVal);
                                        };
                                        return (
                                            <div
                                                key={i}
                                                onClick={handleClick}
                                                className={`w-6 h-6 rounded-full cursor-pointer border border-gray-500 ${
                                                    i < val ? "bg-green-500" : "bg-gray-700"
                                                }`}
                                            />
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}

                    {/* Кастомные */}
                    {(customAbilities[block.title] || []).map((item: CustomAbility, idx: number) => {
                        const val = Number(item.value || 0);
                        const maxVisual = 5;

                        return (
                            <div key={`custom-${idx}`} className="flex items-center gap-2">
                                <label className="w-32">{item.name}:</label>

                                <div className="flex gap-1">
                                    {[...Array(maxVisual)].map((_, i) => {
                                        const handleClick = () => {
                                            let newVal = i + 1;
                                            if (val === newVal) newVal = 0;

                                            const totalCustomUsed = (customAbilities[block.title] || []).reduce(
                                                (acc, it) => acc + Number(it.value || 0),
                                                0
                                            );

                                            if (newVal - val > 0 && totalUsed + totalCustomUsed + (newVal - val) > block.maxPoints)
                                                return;

                                            const updatedCustom = [...(customAbilities[block.title] || [])];
                                            updatedCustom[idx].value = newVal;
                                            updateCharacter("customAbilities", {
                                                ...customAbilities,
                                                [block.title]: updatedCustom,
                                            });
                                        };

                                        return (
                                            <div
                                                key={i}
                                                onClick={handleClick}
                                                className={`w-6 h-6 rounded-full cursor-pointer border border-gray-500 ${
                                                    i < val ? "bg-green-500" : "bg-gray-700"
                                                }`}
                                            />
                                        );
                                    })}
                                </div>

                                {/* Кнопка удаления */}
                                <button
                                    onClick={() => {
                                        const updatedCustom = (customAbilities[block.title] || []).filter(
                                            (_, index) => index !== idx
                                        );
                                        updateCharacter("customAbilities", {
                                            ...customAbilities,
                                            [block.title]: updatedCustom,
                                        });
                                    }}
                                    className="ml-2 px-2 py-0.5 bg-red-600 hover:bg-red-700 rounded text-white"
                                >
                                    ×
                                </button>
                            </div>
                        );
                    })}


                    {/* Добавить кастомный */}
                    <button
                        onClick={() => {
                            const name = prompt("Название новой способности:");
                            if (!name) return;
                            const updatedCustom = [...(customAbilities[block.title] || []), { name, value: 0 }];
                            updateCharacter("customAbilities", {
                                ...customAbilities,
                                [block.title]: updatedCustom,
                            });
                        }}
                        className="mt-2 px-2 py-1 bg-blue-600 hover:bg-blue-700 rounded text-white"
                    >
                        Добавить пункт
                    </button>
                </div>
            </div>
        );
    };

    return (
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto mt-6 space-y-6">
            <h2 className="text-2xl font-semibold mb-4">Способности</h2>
            {blocks.map(renderAbilities)}
        </section>
    );
}
