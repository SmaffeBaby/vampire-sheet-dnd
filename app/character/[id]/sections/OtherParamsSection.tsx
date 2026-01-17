"use client";
import { CharacterData } from "../types";

interface OtherParamsSectionProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData, value: any) => Promise<void>;
}

export default function OtherParamsSection({ character, updateCharacter }: OtherParamsSectionProps) {
    const otherParams = character.otherParams ?? [];

    const addParam = () => {
        const newParam = {
            id: Date.now(),
            name: "",
            value: 0,
        };
        updateCharacter("otherParams", [...otherParams, newParam]);
    };

    const updateParam = (id: number, key: "name" | "value", value: string | number) => {
        const newList = otherParams.map((p) =>
            p.id === id ? { ...p, [key]: value } : p
        );
        updateCharacter("otherParams", newList);
    };

    const removeParam = (id: number) => {
        const newList = otherParams.filter((p) => p.id !== id);
        updateCharacter("otherParams", newList);
    };

    return (
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-4 mt-6">
            <h2 className="text-2xl font-semibold mb-4">Другие параметры</h2>
            <button
                onClick={addParam}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white transition mb-4"
            >
                Добавить поле
            </button>

            <div className="space-y-2">
                {otherParams.map((p) => (
                    <div key={p.id} className="flex items-center gap-3">
                        <input
                            type="text"
                            value={p.name}
                            onChange={(e) => updateParam(p.id, "name", e.target.value)}
                            className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                            placeholder="Название"
                        />
                        <div className="flex gap-1">
                            {[...Array(5)].map((_, i) => (
                                <div
                                    key={i}
                                    onClick={() => {
                                        let newVal = i + 1;
                                        if (p.value === newVal) newVal = 0; // снять заполнение
                                        updateParam(p.id, "value", newVal);
                                    }}
                                    className={`w-6 h-6 rounded-full cursor-pointer border border-gray-500 ${
                                        i < p.value ? "bg-green-500" : "bg-gray-700"
                                    }`}
                                />
                            ))}
                        </div>
                        <button
                            onClick={() => removeParam(p.id)}
                            className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-white transition"
                        >
                            Удалить
                        </button>
                    </div>
                ))}
            </div>
        </section>
    );
}
