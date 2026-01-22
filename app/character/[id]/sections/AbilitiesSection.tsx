"use client";
import { useState, useEffect } from "react";
import { CharacterData, CustomAbility } from "../types";

interface Block {
    title: "Таланты" | "Навыки" | "Знания";
    attributes: { key: keyof CharacterData; label: string }[];
}

interface AbilitiesSectionProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData | string, value: any) => Promise<void>;
}

const PRIORITY_OPTIONS: { value: 13 | 9 | 5; label: string }[] = [
    { value: 13, label: "Приоритет" },
    { value: 9, label: "Вторая важность" },
    { value: 5, label: "Третья важность" },
];

export default function AbilitiesSection({ character, updateCharacter }: AbilitiesSectionProps) {
    // Инициализация приоритетов блоков способностей
    const [abilitiesPriority, setAbilitiesPriority] = useState<{
        "Таланты": 13 | 9 | 5;
        "Навыки": 13 | 9 | 5;
        "Знания": 13 | 9 | 5;
    }>(() => ({
        "Таланты": character.abilitiesPriority?.["Таланты"] ?? 13,
        "Навыки": character.abilitiesPriority?.["Навыки"] ?? 9,
        "Знания": character.abilitiesPriority?.["Знания"] ?? 5,
    }));

    // Состояние для кастомных способностей
    const [customAbilities, setCustomAbilities] = useState<Record<string, CustomAbility[]>>({});

    useEffect(() => {
        if (character.customAbilities) setCustomAbilities(character.customAbilities);
    }, [character.customAbilities]);

    const abilityBlocks: Block[] = [
        {
            title: "Таланты",
            attributes: [
                { key: "athletics", label: "Атлетика" },
                { key: "alertness", label: "Бдительность" },
                { key: "brawl", label: "Драка" },
                { key: "intimidation", label: "Запугивание" },
                { key: "oratory", label: "Красноречие" },
                { key: "leadership", label: "Лидерство" },
                { key: "streetwise", label: "Уличное чутьё" },
                { key: "subterfuge", label: "Хитрость" },
                { key: "sixthSense", label: "Шестое чувство" },
                { key: "empathy", label: "Эмпатия" },
            ],
        },
        {
            title: "Навыки",
            attributes: [
                { key: "drive", label: "Вождение" },
                { key: "stealth", label: "Воровство" },
                { key: "survival", label: "Выживание" },
                { key: "performance", label: "Исполнение" },
                { key: "animalHandling", label: "Обращение с животными" },
                { key: "craft", label: "Ремесло" },
                { key: "sneak", label: "Скрытность" },
                { key: "shooting", label: "Стрельба" },
                { key: "fencing", label: "Фехтование" },
                { key: "etiquette", label: "Этикет" },
            ],
        },
        {
            title: "Знания",
            attributes: [
                { key: "humanities", label: "Гуманитарные науки" },
                { key: "naturalSciences", label: "Естественные науки" },
                { key: "law", label: "Законы" },
                { key: "informatics", label: "Информатика" },
                { key: "medicine", label: "Медицина" },
                { key: "occult", label: "Оккультизм" },
                { key: "politics", label: "Политика" },
                { key: "investigation", label: "Расследование" },
                { key: "finance", label: "Финансы" },
                { key: "electronics", label: "Электроника" },
            ],
        },
    ];

    // Обновление приоритета блока
    const changePriority = (block: "Таланты" | "Навыки" | "Знания", value: 13 | 9 | 5) => {
        const newPriority = { ...abilitiesPriority, [block]: value };
        setAbilitiesPriority(newPriority);
        updateCharacter("abilitiesPriority", newPriority);
    };

    // Обновление кастомных пунктов
    const updateCustom = (blockTitle: string, index: number, newVal: number) => {
        const list = [...(customAbilities[blockTitle] || [])];
        list[index] = { ...list[index], value: newVal };
        const updated = { ...customAbilities, [blockTitle]: list };
        setCustomAbilities(updated);
        updateCharacter("customAbilities", updated);
    };

    const handleAddCustom = (blockTitle: string) => {
        const label = prompt("Название нового пункта");
        if (!label) return;
        const newCustom: CustomAbility = { label, value: 0 };
        const updated = { ...customAbilities, [blockTitle]: [...(customAbilities[blockTitle] || []), newCustom] };
        setCustomAbilities(updated);
        updateCharacter("customAbilities", updated);
    };

    const handleRemoveCustom = (blockTitle: string, index: number) => {
        const updatedList = [...(customAbilities[blockTitle] || [])];
        updatedList.splice(index, 1);
        const updated = { ...customAbilities, [blockTitle]: updatedList };
        setCustomAbilities(updated);
        updateCharacter("customAbilities", updated);
    };

    return (
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto mt-6 space-y-4">
            <h2 className="text-2xl font-semibold mb-4">Способности</h2>

            {abilityBlocks.map((block) => {
                const maxPoints = abilitiesPriority[block.title];
                const totalUsed =
                    block.attributes.reduce((acc, a) => acc + (Number(character[a.key] ?? 0)), 0) +
                    (customAbilities[block.title]?.reduce((acc, c) => acc + Number(c.value ?? 0), 0) || 0);
                const remaining = maxPoints - totalUsed;

                return (
                    <div key={block.title} className="mb-6">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="font-semibold">
                                {block.title} (Использовано: {totalUsed}, Осталось: {remaining})
                            </h3>
                            <select
                                value={maxPoints}
                                onChange={(e) => changePriority(block.title, Number(e.target.value) as 13 | 9 | 5)}
                                className="bg-gray-700 border border-gray-600 rounded px-2 py-1"
                            >
                                {PRIORITY_OPTIONS.map((p) => (
                                    <option key={p.value} value={p.value}>
                                        {p.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            {block.attributes.map((attr) => {
                                const val = Number(character[attr.key] ?? 0);
                                return (
                                    <div key={attr.key} className="flex items-center gap-2">
                                        <label className="w-40">{attr.label}:</label>
                                        <div className="flex gap-1">
                                            {[...Array(5)].map((_, i) => {
                                                const circleValue = i + 1 > 3 ? 3 : i + 1;
                                                return (
                                                    <div
                                                        key={i}
                                                        onClick={() => {
                                                            let valToSet = circleValue;
                                                            if (val === valToSet) valToSet = 0;
                                                            const delta = valToSet - val;
                                                            if (delta > 0 && totalUsed + delta > maxPoints) return;
                                                            updateCharacter(attr.key, valToSet);
                                                        }}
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

                            {(customAbilities[block.title] || []).map((c, idx) => {
                                const val = c.value;
                                return (
                                    <div key={idx} className="flex items-center gap-2">
                                        <label className="w-40">{c.label}:</label>
                                        <div className="flex gap-1">
                                            {[...Array(5)].map((_, i) => {
                                                let valToSet = i + 1 > 3 ? 3 : i + 1;
                                                return (
                                                    <div
                                                        key={i}
                                                        onClick={() => {
                                                            if (val === valToSet) valToSet = 0;
                                                            const delta = valToSet - val;
                                                            if (delta > 0 && totalUsed + delta > maxPoints) return;
                                                            updateCustom(block.title, idx, valToSet);
                                                        }}
                                                        className={`w-6 h-6 rounded-full cursor-pointer border border-gray-500 ${
                                                            i < val ? "bg-blue-500" : "bg-gray-700"
                                                        }`}
                                                    />
                                                );
                                            })}
                                        </div>
                                        <button
                                            className="ml-2 px-2 py-1 bg-red-600 rounded hover:bg-red-700 text-white"
                                            onClick={() => handleRemoveCustom(block.title, idx)}
                                        >
                                            Удалить
                                        </button>
                                    </div>
                                );
                            })}

                            <button
                                className="mt-2 px-3 py-1 bg-green-600 rounded hover:bg-green-700 text-white"
                                onClick={() => handleAddCustom(block.title)}
                            >
                                Добавить пункт
                            </button>
                        </div>
                    </div>
                );
            })}
        </section>
    );
}
