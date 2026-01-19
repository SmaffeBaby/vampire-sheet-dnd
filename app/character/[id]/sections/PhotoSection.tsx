"use client";
import { CharacterData } from "../types";
import {generateCharacterPdf} from "@/app/character/[id]/utils/generateCharacterPdf";

interface Props {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData, value: string | number) => void;
}

export default function PhotoSection({ character, updateCharacter }: Props) {
    return (
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-6">
            <h2 className="text-2xl font-semibold mb-4">Фото</h2>
            {character.image && (
                <img
                    src={character.image}
                    alt="Фото персонажа"
                    className="w-48 h-48 object-cover rounded mb-2 border border-gray-600"
                />
            )}
            <div className="flex gap-2 mb-4">
                <label
                    className="cursor-pointer px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white transition">
                    Выбрать файл
                    <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => updateCharacter("image", reader.result as string);
                            reader.readAsDataURL(file);
                        }}
                    />
                </label>
                {character.image && (
                    <button
                        onClick={() => updateCharacter("image", "")}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded text-white transition"
                    >
                        Удалить фото
                    </button>
                )}
            </div>

            <div className="flex items-center gap-4" style={{paddingTop: "30px"}}>
                <label className="w-28 font-medium">Игрок:</label>
                <input
                    type="text"
                    value={character.player ?? ""}
                    onChange={(e) => updateCharacter("player", e.target.value)}
                    className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                />
            </div>

            <button
                onClick={() => generateCharacterPdf(character)}
                className="mt-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded text-white"
            >
                Скачать PDF
            </button>
        </section>
    );
}
