"use client";
import { useState, useEffect } from "react";
import { CharacterData, CustomAbility } from "../types";

interface Attribute {
    key: keyof CharacterData;
    label: string;
}

interface Block {
    title: string;
    maxPoints: number;
    attributes: Attribute[];
}

interface AbilitiesSectionProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData | string, value: any) => Promise<void>;
}

export default function AbilitiesSection({ character, updateCharacter }: AbilitiesSectionProps) {
    const blocks: Block[] = [
        {
            title: "Таланты",
            maxPoints: 13,
            attributes: [
                { key: "athletics" as keyof CharacterData, label: "Атлетика" },
                { key: "alertness" as keyof CharacterData, label: "Бдительность" },
                { key: "brawl" as keyof CharacterData, label: "Драка" },
                { key: "intimidation" as keyof CharacterData, label: "Запугивание" },
                { key: "oratory" as keyof CharacterData, label: "Красноречие" },
                { key: "leadership" as keyof CharacterData, label: "Лидерство" },
                { key: "streetwise" as keyof CharacterData, label: "Уличное чутьё" },
                { key: "subterfuge" as keyof CharacterData, label: "Хитрость" },
                { key: "sixthSense" as keyof CharacterData, label: "Шестое чувство" },
                { key: "empathy" as keyof CharacterData, label: "Эмпатия" },
            ],
        },
        {
            title: "Навыки",
            maxPoints: 9,
            attributes: [
                { key: "drive" as keyof CharacterData, label: "Вождение" },
                { key: "stealth" as keyof CharacterData, label: "Воровство" },
                { key: "survival" as keyof CharacterData, label: "Выживание" },
                { key: "performance" as keyof CharacterData, label: "Исполнение" },
                { key: "animalHandling" as keyof CharacterData, label: "Обращение с животными" },
                { key: "craft" as keyof CharacterData, label: "Ремесло" },
                { key: "sneak" as keyof CharacterData, label: "Скрытность" },
                { key: "shooting" as keyof CharacterData, label: "Стрельба" },
                { key: "fencing" as keyof CharacterData, label: "Фехтование" },
                { key: "etiquette" as keyof CharacterData, label: "Этикет" },
            ],
        },
        {
            title: "Знания",
            maxPoints: 5,
            attributes: [
                { key: "humanities" as keyof CharacterData, label: "Гуманитарные науки" },
                { key: "naturalSciences" as keyof CharacterData, label: "Естественные науки" },
                { key: "law" as keyof CharacterData, label: "Законы" },
                { key: "informatics" as keyof CharacterData, label: "Информатика" },
                { key: "medicine" as keyof CharacterData, label: "Медицина" },
                { key: "occult" as keyof CharacterData, label: "Оккультизм" },
                { key: "politics" as keyof CharacterData, label: "Политика" },
                { key: "investigation" as keyof CharacterData, label: "Расследование" },
                { key: "finance" as keyof CharacterData, label: "Финансы" },
                { key: "electronics" as keyof CharacterData, label: "Электроника" },
            ],
        },
    ];

    // ---------- state для кастомных способностей ----------
    const [customAbilities, setCustomAbilities] = useState<Record<string, CustomAbility[]>>({});

    // Синхронизируем с пропсом character.customAbilities при загрузке
    useEffect(() => {
        if (character.customAbilities) {
            setCustomAbilities(character.customAbilities);
        }
    }, [character.customAbilities]);

    const updateCustom = (blockTitle: string, index: number, newVal: number) => {
        const list = [...(customAbilities[blockTitle] || [])];
        list[index] = { ...list[index], value: newVal };
        const updated = { ...customAbilities, [blockTitle]: list };
        setCustomAbilities(updated);
        updateCharacter("customAbilities", updated);
    };

    const handleAddCustom = (blockTitle: string) => {
        const newLabel = prompt("Название нового пункта");
        if (!newLabel) return;
        const newCustom: CustomAbility = { label: newLabel, value: 0 };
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

    const renderAbilities = (block: Block) => {
        const totalUsed =
            block.attributes.reduce((acc, a) => acc + (character[a.key] as number || 0), 0) +
            (customAbilities[block.title]?.reduce((acc, c) => acc + (c.value || 0), 0) || 0);

        const remaining = block.maxPoints - totalUsed;

        return (
            <div key={block.title} className="mb-6">
                <h3 className="font-semibold mb-2">
                    {block.title} (Использовано: {totalUsed}, Осталось: {remaining})
                </h3>

                <div className="space-y-2">
                    {block.attributes.map((attr) => {
                        const val = character[attr.key] as number || 0;
                        return (
                            <div key={attr.key} className="flex items-center gap-2">
                                <label className="w-40">{attr.label}:</label>
                                <div className="flex gap-1">
                                    {[...Array(5)].map((_, i) => (
                                        <div
                                            key={i}
                                            onClick={() => {
                                                let newVal = i + 1;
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

                    {/* Кастомные пункты */}
                    {(customAbilities[block.title] || []).map((c, idx) => (
                        <div key={`custom-${idx}`} className="flex items-center gap-2">
                            <label className="w-40">{c.label}:</label>
                            <div className="flex gap-1">
                                {[...Array(5)].map((_, i) => (
                                    <div
                                        key={i}
                                        onClick={() => {
                                            let newVal = i + 1;
                                            if (c.value === newVal) newVal = 0;
                                            const delta = newVal - c.value;
                                            if (delta > 0 && totalUsed + delta > block.maxPoints) return;
                                            updateCustom(block.title, idx, newVal);
                                        }}
                                        className={`w-6 h-6 rounded-full cursor-pointer border border-gray-500 ${
                                            i < c.value ? "bg-blue-500" : "bg-gray-700"
                                        }`}
                                    />
                                ))}
                            </div>
                            <button
                                className="ml-2 px-2 py-1 bg-red-600 rounded hover:bg-red-700 text-white"
                                onClick={() => handleRemoveCustom(block.title, idx)}
                            >
                                Удалить
                            </button>
                        </div>
                    ))}

                    <button
                        className="mt-2 px-3 py-1 bg-green-600 rounded hover:bg-green-700 text-white"
                        onClick={() => handleAddCustom(block.title)}
                    >
                        Добавить пункт
                    </button>
                </div>
            </div>
        );
    };

    return (
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto mt-6 space-y-4">
            <h2 className="text-2xl font-semibold mb-4">Способности</h2>
            {blocks.map(renderAbilities)}
        </section>
    );
}
