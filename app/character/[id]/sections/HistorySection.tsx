"use client";
import { CharacterData } from "../types";

interface HistorySectionProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData, value: any) => Promise<void>;
}

export default function HistorySection({
                                           character,
                                           updateCharacter,
                                       }: HistorySectionProps) {
    return (
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-6 mt-6">
            {/* История */}
            <div>
                <h2 className="text-2xl font-semibold mb-2">История</h2>
                <textarea
                    value={character.history ?? ""}
                    onChange={(e) => updateCharacter("history", e.target.value)}
                    placeholder="Опишите историю персонажа..."
                    rows={6}
                    className="w-full p-3 rounded bg-gray-700 text-gray-100 resize-y"
                />
            </div>

            {/* Цели */}
            <div>
                <h2 className="text-2xl font-semibold mb-2">Цели</h2>
                <textarea
                    value={character.goals ?? ""}
                    onChange={(e) => updateCharacter("goals", e.target.value)}
                    placeholder="Цели персонажа..."
                    rows={4}
                    className="w-full p-3 rounded bg-gray-700 text-gray-100 resize-y"
                />
            </div>
        </section>
    );
}
