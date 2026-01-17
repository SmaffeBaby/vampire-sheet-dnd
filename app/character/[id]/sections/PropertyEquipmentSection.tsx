"use client";
import { CharacterData } from "../types";

interface PropertyEquipmentPair {
    id: number;
    property: string;
    equipment: string;
}

interface Props {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData, value: any) => void;
}

export default function PropertyEquipmentSection({ character, updateCharacter }: Props) {
    const pairs: PropertyEquipmentPair[] = character.propertyEquipment ?? [];

    const addPair = () => {
        const newPair: PropertyEquipmentPair = { id: Date.now(), property: "", equipment: "" };
        updateCharacter("propertyEquipment", [...pairs, newPair]);
    };

    const updatePair = (id: number, key: "property" | "equipment", value: string) => {
        const newList = pairs.map((p) => (p.id === id ? { ...p, [key]: value } : p));
        updateCharacter("propertyEquipment", newList);
    };

    const removePair = (id: number) => {
        const newList = pairs.filter((p) => p.id !== id);
        updateCharacter("propertyEquipment", newList);
    };

    return (
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-4 mt-6">
            <h2 className="text-2xl font-semibold mb-4">Имущество и Снаряжение</h2>

            {pairs.map((p) => (
                <div key={p.id} className="flex items-center gap-3 mb-2">
                    {/* Одна строка с двумя полями */}
                    <input
                        type="text"
                        placeholder="Имущество или Снаряжение"
                        value={p.property}
                        onChange={(e) => updatePair(p.id, "property", e.target.value)}
                        className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                    />
                    <button
                        onClick={() => removePair(p.id)}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-white"
                    >
                        Удалить
                    </button>
                </div>
            ))}

            <button
                onClick={addPair}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white mt-2"
            >
                Добавить пару
            </button>
        </section>
    );
}
