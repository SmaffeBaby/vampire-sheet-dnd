"use client";
import { CharacterData } from "../types";

interface UnnamedSectionProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData, value: any) => Promise<void>;
}

export default function UnnamedSection({ character, updateCharacter }: UnnamedSectionProps) {

    // Человечность / Путь
    const humanityDots = character.humanityPath?.dots ?? 0;
    const humanityText = character.humanityPath?.text ?? "";
    const pillarText = character.humanityPath?.pillar?.text ?? "";
    const pillarValue = character.humanityPath?.pillar?.value ?? 0;

    // Воля
    const willDots = character.will?.dots ?? 0;
    const willSquares = character.will?.squares ?? 0;

    // Запас крови
    const bloodSquares = character.bloodPool?.squares ?? Array(20).fill(0);
    const spentLimit = character.bloodPool?.spentLimit ?? "";

    const toggleDot = (field: "humanityPath" | "will", type: "dots" | "squares", index: number) => {
        if (field === "humanityPath") {
            let newDots = index + 1;
            if (newDots === humanityDots) newDots = 0;
            updateCharacter("humanityPath", {
                text: humanityText,
                dots: newDots,
                pillar: { text: pillarText, value: pillarValue },
            });
        }
        if (field === "will") {
            let newDots = index + 1;
            if (type === "dots") {
                if (newDots === willDots) newDots = 0;
                updateCharacter("will", { dots: newDots, squares: willSquares });
            } else {
                if (newDots === willSquares) newDots = 0;
                updateCharacter("will", { dots: willDots, squares: newDots });
            }
        }
    };

    const toggleBloodSquare = (index: number) => {
        const newSquares = [...bloodSquares];
        newSquares[index] = newSquares[index] ? 0 : 1;
        updateCharacter("bloodPool", { squares: newSquares, spentLimit });
    };

    return (
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-6 mt-6">
            {/* Человечность/Путь */}
            <div className="mb-6">
                <h3 className="font-semibold mb-2">Человечность / Путь</h3>
                <input
                    type="text"
                    placeholder="Текст..."
                    value={humanityText}
                    onChange={(e) => updateCharacter("humanityPath", {
                        text: e.target.value,
                        dots: humanityDots,
                        pillar: { text: pillarText, value: pillarValue },
                    })}
                    className="p-2 rounded bg-gray-700 text-gray-100 w-full mb-2"
                />
                <div className="flex gap-1 mb-2">
                    {[...Array(10)].map((_, i) => (
                        <div
                            key={i}
                            className={`w-6 h-6 rounded-full border border-gray-500 cursor-pointer ${
                                i < humanityDots ? "bg-green-500" : "bg-gray-700"
                            }`}
                            onClick={() => toggleDot("humanityPath", "dots", i)}
                        />
                    ))}
                </div>
                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        placeholder="Столп..."
                        value={pillarText}
                        onChange={(e) => updateCharacter("humanityPath", {
                            text: humanityText,
                            dots: humanityDots,
                            pillar: { text: e.target.value, value: pillarValue },
                        })}
                        className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                    />
                    <input
                        type="number"
                        placeholder="0"
                        value={pillarValue}
                        onChange={(e) => updateCharacter("humanityPath", {
                            text: humanityText,
                            dots: humanityDots,
                            pillar: { text: pillarText, value: Number(e.target.value) },
                        })}
                        className="p-2 rounded bg-gray-700 text-gray-100 w-24"
                    />
                </div>
            </div>

            {/* Воля */}
            <div className="mb-6">
                <h3 className="font-semibold mb-2">Воля</h3>
                <div className="flex gap-1 mb-2">
                    {[...Array(10)].map((_, i) => (
                        <div
                            key={i}
                            className={`w-6 h-6 rounded-full border border-gray-500 cursor-pointer ${
                                i < willDots ? "bg-green-500" : "bg-gray-700"
                            }`}
                            onClick={() => toggleDot("will", "dots", i)}
                        />
                    ))}
                </div>
                <div className="flex gap-1">
                    {[...Array(10)].map((_, i) => (
                        <div
                            key={i}
                            className={`w-6 h-6 border border-gray-500 cursor-pointer ${
                                i < willSquares ? "bg-blue-500" : "bg-gray-700"
                            }`}
                            onClick={() => toggleDot("will", "squares", i)}
                        />
                    ))}
                </div>
            </div>

            {/* Запас крови */}
            <div className="mb-6">
                <h3 className="font-semibold mb-2">Запас крови</h3>
                <div className="flex gap-1 mb-2">
                    {bloodSquares.slice(0, 10).map((v, i) => (
                        <div
                            key={i}
                            className={`w-6 h-6 border border-gray-500 cursor-pointer ${
                                v ? "bg-red-500" : "bg-gray-700"
                            }`}
                            onClick={() => toggleBloodSquare(i)}
                        />
                    ))}
                </div>
                <div className="flex gap-1 mb-2">
                    {bloodSquares.slice(10, 20).map((v, i) => (
                        <div
                            key={i + 10}
                            className={`w-6 h-6 border border-gray-500 cursor-pointer ${
                                v ? "bg-red-500" : "bg-gray-700"
                            }`}
                            onClick={() => toggleBloodSquare(i + 10)}
                        />
                    ))}
                </div>
                <input
                    type="text"
                    placeholder="Предел Траты"
                    value={spentLimit}
                    onChange={(e) => updateCharacter("bloodPool", {
                        squares: bloodSquares,
                        spentLimit: e.target.value,
                    })}
                    className="p-2 rounded bg-gray-700 text-gray-100 w-full"
                />
            </div>
        </section>
    );
}
