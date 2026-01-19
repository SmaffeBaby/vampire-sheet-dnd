"use client";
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
    const blocks: Block[] = [
        {
            title: "Дисциплины",
            maxPoints: 3,
            attributes: character.disciplines || [],
        },
        {
            title: "Факты биографии",
            maxPoints: 5,
            attributes: character.bioFacts || [],
        },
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

    const updateBlockAttributes = (blockTitle: string, attributes: Advantage[]) => {
        if (blockTitle === "Дисциплины") {
            updateCharacter("disciplines", attributes);
        } else if (blockTitle === "Факты биографии") {
            updateCharacter("bioFacts", attributes);
        }
    };

    const handleAddCustom = (block: Block) => {
        const newAttr: Advantage = {
            key: `custom-${Date.now()}`,
            label: "Новый пункт",
            value: 0,
        };

        updateBlockAttributes(block.title, [...block.attributes, newAttr]);
    };

    const handleRemoveCustom = (block: Block, attrKey: string) => {
        updateBlockAttributes(
            block.title,
            block.attributes.filter(a => a.key !== attrKey)
        );
    };

    const handleLabelChange = (block: Block, attrKey: string, label: string) => {
        updateBlockAttributes(
            block.title,
            block.attributes.map(a =>
                a.key === attrKey ? { ...a, label } : a
            )
        );
    };

    const handleUpdateValue = (block: Block, attrKey: string, newVal: number) => {
        // Добродетели — напрямую в поля character
        if (block.title === "Добродетели") {
            updateCharacter(attrKey as keyof CharacterData, newVal);
            return;
        }

        const current = block.attributes.find(a => a.key === attrKey);
        if (!current) return;

        if (current.value === newVal) newVal = 0;

        const used = block.attributes.reduce((sum, a) => sum + (a.value || 0), 0);
        const delta = newVal - (current.value || 0);

        if (delta > 0 && used + delta > block.maxPoints) return;

        updateBlockAttributes(
            block.title,
            block.attributes.map(a =>
                a.key === attrKey ? { ...a, value: newVal } : a
            )
        );
    };

    return (
        <section className="bg-gray-800 p-4 sm:p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-6 mt-6">
            <h2 className="text-xl sm:text-2xl font-semibold text-center sm:text-left">
                Преимущества
            </h2>

            {blocks.map(block => {
                const used = block.attributes.reduce((sum, a) => sum + (a.value || 0), 0);
                const remaining = block.maxPoints - used;

                return (
                    <div key={block.title}>
                        <h3 className="font-semibold mb-2 text-center sm:text-left">
                            {block.title} (Использовано: {used}, Осталось: {remaining})
                        </h3>

                        <div className="space-y-2">
                            {block.attributes.map(attr => (
                                <div
                                    key={attr.key}
                                    className="flex flex-col sm:flex-row gap-2 bg-gray-700 p-2 rounded"
                                >
                                    {attr.key.startsWith("custom-") ? (
                                        <input
                                            value={attr.label}
                                            onChange={e =>
                                                handleLabelChange(block, attr.key, e.target.value)
                                            }
                                            className="w-full sm:w-48 p-1 rounded bg-gray-600 text-gray-100"
                                        />
                                    ) : (
                                        <label className="w-full sm:w-48">{attr.label}</label>
                                    )}

                                    <div className="flex gap-2">
                                        {[...Array(5)].map((_, i) => (
                                            <div
                                                key={i}
                                                onClick={() => handleUpdateValue(block, attr.key, i + 1)}
                                                className={`w-6 h-6 rounded-full cursor-pointer border ${
                                                    i < (attr.value || 0)
                                                        ? "bg-green-500"
                                                        : "bg-gray-600"
                                                }`}
                                            />
                                        ))}
                                    </div>

                                    {attr.key.startsWith("custom-") &&
                                        block.title !== "Добродетели" && (
                                            <button
                                                onClick={() => handleRemoveCustom(block, attr.key)}
                                                className="sm:ml-auto px-2 py-1 bg-red-600 rounded text-white"
                                            >
                                                Удалить
                                            </button>
                                        )}
                                </div>
                            ))}
                        </div>

                        {block.title !== "Добродетели" && (
                            <button
                                onClick={() => handleAddCustom(block)}
                                className="mt-2 px-3 py-1 bg-green-600 rounded text-white"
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
