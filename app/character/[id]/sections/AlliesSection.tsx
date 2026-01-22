"use client";
import { CharacterData as BaseCharacterData } from "../types";

interface Ally {
    id: number;
    name: string;
}

// Расширяем CharacterData, чтобы добавить allies
export interface CharacterData extends BaseCharacterData {
    allies?: Ally[];
}

interface AlliesSectionProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData, value: any) => void;
}

export default function AlliesSection({ character, updateCharacter }: AlliesSectionProps) {
    // Получаем существующий список союзников, если его нет — пустой
    const allies: Ally[] = character.allies ?? [];

    // Добавляем нового союзника
    const addAlly = () => {
        const newAlly: Ally = { id: Date.now(), name: "" };
        updateCharacter("allies", [...allies, newAlly]);
    };

    // Обновляем имя союзника
    const updateAlly = (id: number, value: string) => {
        const newList = allies.map(a => a.id === id ? { ...a, name: value } : a);
        updateCharacter("allies", newList);
    };

    // Удаляем союзника
    const removeAlly = (id: number) => {
        const newList = allies.filter(a => a.id !== id);
        updateCharacter("allies", newList);
    };

    return (
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-4 mt-6">
            <h2 className="text-2xl font-semibold mb-4">Союзники и информаторы</h2>

            {allies.map(a => (
                <div key={a.id} className="flex items-center gap-3">
                    <input
                        type="text"
                        placeholder="Имя союзника/информатора"
                        value={a.name}
                        onChange={(e) => updateAlly(a.id, e.target.value)}
                        className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                    />
                    <button
                        onClick={() => removeAlly(a.id)}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-white"
                    >
                        Удалить
                    </button>
                </div>
            ))}

            <button
                onClick={addAlly}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white mt-2"
            >
                Добавить союзника/информатора
            </button>
        </section>
    );
}
