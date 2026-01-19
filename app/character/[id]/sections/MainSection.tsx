"use client";
import { CharacterData } from "../types";

interface Props {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData, value: string | number) => void;
}

export default function MainSection({ character, updateCharacter }: Props) {
    // Явно перечисляем только текстовые поля, которые редактируем через input
    const mainFields: { label: string; key: keyof Pick<
            CharacterData,
            "name" | "generation" | "sire" | "nature" | "demeanor" | "role" | "clan"
        > }[] = [
        { label: "Имя персонажа", key: "name" },
        { label: "Поколение", key: "generation" },
        { label: "Сир", key: "sire" },
        { label: "Натура", key: "nature" },
        { label: "Маска", key: "demeanor" },
        { label: "Амплуа", key: "role" },
        { label: "Клан", key: "clan" },
    ];

    return (
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-6 mt-6">
            <h2 className="text-2xl font-semibold mb-4">Основное</h2>
            <div className="grid grid-cols-1 gap-4">
                {mainFields.map((field) => (
                    <div key={field.key} className="flex items-center gap-4">
                        <label className="w-28 font-medium">{field.label}:</label>
                        <input
                            type="text"
                            value={character[field.key] ?? ""}
                            onChange={(e) => updateCharacter(field.key, e.target.value)}
                            className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                        />
                    </div>
                ))}
            </div>
        </section>
    );
}
