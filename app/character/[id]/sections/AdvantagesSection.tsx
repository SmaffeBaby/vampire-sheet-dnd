"use client";
import { useState } from "react";
import { CharacterData } from "../types";

interface Advantage {
    key: string;
    label: string;
    value?: number;
}

interface Block {
    title: string;
    maxPoints: number;
    attributes: Advantage[];
}

interface AdvantagesSectionProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData | string, value: any) => void;
}

export default function AdvantagesSection({ character, updateCharacter }: AdvantagesSectionProps) {
    const initialBlocks: Block[] = [
        { title: "Дисциплины", maxPoints: 3, attributes: character.disciplines || [] },
        { title: "Факты биографии", maxPoints: 5, attributes: character.bioFacts || [] },
        {
            title: "Добродетели",
            maxPoints: 7,
            attributes: [
                { key: "conscience", label: "Совесть/Решимость", value: character.conscience || 0 },
                { key: "selfControl", label: "Самоконтроль/Инстинкты", value: character.selfControl || 0 },
                { key: "courage", label: "Смелость", value: character.courage || 0 },
            ],
        },
    ];

    const [blocks, setBlocks] = useState<Block[]>(initialBlocks);

    const handleAddCustom = (blockIndex: number) => {
        const newAttr: Advantage = { key: `custom-${Date.now()}`, label: "Новый пункт", value: 0 };
        const newBlocks = [...blocks];
        newBlocks[blockIndex].attributes.push(newAttr);
        setBlocks(newBlocks);
        saveBlock(blockIndex, newBlocks[blockIndex].attributes);
    };

    const handleRemoveCustom = (blockIndex: number, attrKey: string) => {
        const newBlocks = [...blocks];
        newBlocks[blockIndex].attributes = newBlocks[blockIndex].attributes.filter(a => a.key !== attrKey);
        setBlocks(newBlocks);
        saveBlock(blockIndex, newBlocks[blockIndex].attributes);
    };

    const handleUpdateValue = (blockIndex: number, attrKey: string, newVal: number) => {
        const newBlocks = [...blocks];
        const attr = newBlocks[blockIndex].attributes.find(a => a.key === attrKey);
        if (!attr) return;

        if (attr.value === newVal) newVal = 0; // клик по тому же кружку = обнуление

        const totalUsed = newBlocks[blockIndex].attributes.reduce((sum, a) => sum + (a.value || 0), 0);
        const delta = newVal - (attr.value || 0);
        if (delta > 0 && totalUsed + delta > newBlocks[blockIndex].maxPoints) return;

        attr.value = newVal;
        setBlocks(newBlocks);
        saveBlock(blockIndex, newBlocks[blockIndex].attributes);
    };

    const saveBlock = (blockIndex: number, attributes: Advantage[]) => {
        const block = blocks[blockIndex];
        if (block.title === "Дисциплины") updateCharacter("disciplines", attributes);
        else if (block.title === "Факты биографии") updateCharacter("bioFacts", attributes);
        else if (block.title === "Добродетели") {
            attributes.forEach(a => updateCharacter(a.key as keyof CharacterData, a.value || 0));
        }
    };

    return (
        <section className="bg-gray-800 p-4 sm:p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-6 mt-6">
            <h2 className="text-xl sm:text-2xl font-semibold mb-2 sm:mb-4 text-center sm:text-left">Преимущества</h2>

            {blocks.map((block, blockIndex) => {
                const totalUsed = block.attributes.reduce((sum, a) => sum + (a.value || 0), 0);
                const remaining = block.maxPoints - totalUsed;

                return (
                    <div key={block.title} className="mb-6">
                        <h3 className="font-semibold mb-2 text-center sm:text-left">
                            {block.title} (Использовано: {totalUsed}, Осталось: {remaining})
                        </h3>

                        <div className="space-y-2">
                            {block.attributes.map((attr) => (
                                <div
                                    key={attr.key}
                                    className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 bg-gray-700 p-2 rounded"
                                >
                                    {/* Название */}
                                    {attr.key.startsWith("custom-") ? (
                                        <input
                                            type="text"
                                            value={attr.label}
                                            onChange={(e) => {
                                                const newBlocks = [...blocks];
                                                const a = newBlocks[blockIndex].attributes.find(x => x.key === attr.key);
                                                if (!a) return;
                                                a.label = e.target.value;
                                                setBlocks(newBlocks);
                                                saveBlock(blockIndex, newBlocks[blockIndex].attributes);
                                            }}
                                            className="w-full sm:w-48 p-1 rounded bg-gray-600 text-gray-100"
                                        />
                                    ) : (
                                        <label className="w-full sm:w-48">{attr.label}:</label>
                                    )}

                                    {/* Кружки */}
                                    <div className="flex gap-2 justify-start sm:justify-center mt-1 sm:mt-0">
                                        {[...Array(5)].map((_, i) => (
                                            <div
                                                key={i}
                                                className={`w-8 h-8 sm:w-6 sm:h-6 rounded-full cursor-pointer border border-gray-500 ${
                                                    i < (attr.value || 0) ? "bg-green-500" : "bg-gray-600"
                                                }`}
                                                onClick={() => handleUpdateValue(blockIndex, attr.key, i + 1)}
                                            />
                                        ))}
                                    </div>

                                    {/* Удаление для кастомных */}
                                    {attr.key.startsWith("custom-") && block.title !== "Добродетели" && (
                                        <button
                                            onClick={() => handleRemoveCustom(blockIndex, attr.key)}
                                            className="mt-1 sm:mt-0 sm:ml-auto px-2 py-1 bg-red-600 hover:bg-red-700 rounded text-white"
                                        >
                                            Удалить
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Добавить пункт */}
                        {block.title !== "Добродетели" && (
                            <button
                                onClick={() => handleAddCustom(blockIndex)}
                                className="mt-2 w-full sm:w-auto px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-white"
                            >
                                Добавить пункт
                            </button>
                        )}
                    </div>
                );
            })}
        </section>
    );
}
