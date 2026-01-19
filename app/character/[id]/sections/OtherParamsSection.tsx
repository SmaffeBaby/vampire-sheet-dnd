"use client";
import { CharacterData } from "../types";

interface OtherParamsSectionProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData, value: any) => Promise<void>;
}

export default function OtherParamsSection({ character, updateCharacter }: OtherParamsSectionProps) {
    const otherParams = character.otherParams ?? [];

    const addParam = () => {
        const newParam = { id: Date.now(), name: "", value: 0 };
        updateCharacter("otherParams", [...otherParams, newParam]);
    };

    const updateParam = (id: number, key: "name" | "value", value: string | number) => {
        const newList = otherParams.map((p) => (p.id === id ? { ...p, [key]: value } : p));
        updateCharacter("otherParams", newList);
    };

    const removeParam = (id: number) => {
        const newList = otherParams.filter((p) => p.id !== id);
        updateCharacter("otherParams", newList);
    };

    return (
        <section className="bg-gray-800 p-4 sm:p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-4 mt-6">
            <h2 className="text-xl sm:text-2xl font-semibold mb-2 sm:mb-4 text-center sm:text-left">
                Другие параметры
            </h2>

            <button
                onClick={addParam}
                className="w-full sm:w-auto px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white transition mb-4"
            >
                Добавить поле
            </button>

            <div className="space-y-2">
                {otherParams.map((p) => (
                    <div
                        key={p.id}
                        className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 bg-gray-700 p-2 rounded"
                    >
                        {/* Название параметра */}
                        <input
                            type="text"
                            value={p.name}
                            onChange={(e) => updateParam(p.id, "name", e.target.value)}
                            className="p-2 rounded bg-gray-600 text-gray-100 w-full sm:flex-1"
                            placeholder="Название"
                        />

                        {/* Кружки для значения */}
                        <div className="flex gap-2 justify-start sm:justify-center mt-1 sm:mt-0">
                            {[...Array(5)].map((_, i) => {
                                let newVal = i + 1;
                                return (
                                    <div
                                        key={i}
                                        onClick={() => {
                                            if (p.value === newVal) newVal = 0; // снять заполнение
                                            updateParam(p.id, "value", newVal);
                                        }}
                                        className={`w-8 h-8 sm:w-6 sm:h-6 rounded-full cursor-pointer border border-gray-500 ${
                                            i < p.value ? "bg-green-500" : "bg-gray-600"
                                        }`}
                                    />
                                );
                            })}
                        </div>

                        {/* Кнопка удалить */}
                        <button
                            onClick={() => removeParam(p.id)}
                            className="mt-1 sm:mt-0 sm:ml-auto px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-white transition"
                        >
                            Удалить
                        </button>
                    </div>
                ))}
            </div>
        </section>
    );
}
