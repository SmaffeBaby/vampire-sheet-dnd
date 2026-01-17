"use client";
import { CharacterData } from "../types";

interface HealthSectionProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData, value: any) => Promise<void>;
}

export default function HealthSection({ character, updateCharacter }: HealthSectionProps) {
    const health = character.health ?? {
        bruised: 0,
        lightWounded: 0,
        wounded: 0,
        seriouslyWounded: 0,
        badlyWounded: 0,
        veryBad: 0,
        incapacitated: 0,
    };

    const toggleHealth = (key: keyof typeof health) => {
        const newHealth = { ...health, [key]: health[key] ? 0 : 1 };
        updateCharacter("health", newHealth);
    };

    const healthStates = [
        { key: "bruised", label: "Помят" },
        { key: "lightWounded", label: "Легко ранен (-1)" },
        { key: "wounded", label: "Ранен (-1)" },
        { key: "seriouslyWounded", label: "Серьезно ранен (-2)" },
        { key: "badlyWounded", label: "Тяжело ранен (-2)" },
        { key: "veryBad", label: "Совсем плох (-5)" },
        { key: "incapacitated", label: "Невоеспособен" },
    ];

    return (
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-4 mt-6">
            <h2 className="text-2xl font-semibold mb-4">Здоровье</h2>
            <div className="grid grid-cols-1 gap-2">
                {healthStates.map((state) => (
                    <div key={state.key} className="flex items-center gap-3">
                        <div
                            className={`w-6 h-6 border border-gray-500 cursor-pointer ${
                                health[state.key as keyof typeof health] ? "bg-red-500" : "bg-gray-700"
                            }`}
                            onClick={() => toggleHealth(state.key as keyof typeof health)}
                        />
                        <span>{state.label}</span>
                    </div>
                ))}
            </div>
        </section>
    );
}
