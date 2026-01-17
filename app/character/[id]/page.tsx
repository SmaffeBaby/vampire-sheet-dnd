"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";

import PhotoSection from "./sections/PhotoSection";
import MainSection from "./sections/MainSection";
import AttributesSection from "./sections/AttributesSection";
import AbilitiesSection from "./sections/AbilitiesSection";
import AdvantagesSection from "./sections/AdvantagesSection";
import SpecializationsSection from "./sections/SpecializationsSection";
import UnnamedSection from "./sections/UnnamedSection";
import HealthSection from "./sections/HealthSection";
import WeaknessSection from "./sections/WeaknessSection";
import MeritsSection from "./sections/MeritsSection";
import OtherParamsSection from "./sections/OtherParamsSection";
import RitualsSection from "./sections/RitualsSection";
import HistorySection from "./sections/HistorySection";
import DescriptionSection from "./sections/DescriptionSection";
import AlliesSection from "./sections/AlliesSection";
import PropertyEquipmentSection from "./sections/PropertyEquipmentSection";
import CombatEncountersSection from "./sections/CombatEncountersSection";



import { CharacterData } from "./types";

export default function CharacterPage() {
    const { id } = useParams();
    const [character, setCharacter] = useState<CharacterData | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchCharacter = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/characters");
            const data: CharacterData[] = await res.json();
            const char = data.find((c) => c.id === Number(id));

            if (char) {
                // Если персонаж уже есть
                setCharacter({ ...char });
            } else {
                // Новый персонаж: Игрок автоматически
                const savedPlayers = localStorage.getItem("characters");
                const players = savedPlayers ? JSON.parse(savedPlayers) : [];
                const currentPlayer = players.find((p: any) => p.id === Number(id))?.player
                    ?? players[players.length - 1]?.player
                    ?? "";

                setCharacter({
                    id: Number(id),
                    player: currentPlayer, // автоматически подставляется
                    name: "",               // имя персонажа пустое
                    generation: "",
                    sire: "",
                    nature: "",
                    demeanor: "",
                    role: "",
                    clan: "",
                    image: "",
                    // Атрибуты
                    strength: 0,
                    dexterity: 0,
                    endurance: 0,
                    charisma: 0,
                    manipulation: 0,
                    appearance: 0,
                    perception: 0,
                    intelligence: 0,
                    wits: 0,
                });
            }
        } catch (err) {
            console.error("Ошибка при загрузке персонажа:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCharacter();
    }, [id]);

    if (!character || loading) return <p className="text-center mt-6">Загрузка...</p>;

    const updateCharacter = async (field: keyof CharacterData | string, value: any) => {
        const updated = { ...character, [field]: value };
        setCharacter(updated);
        try {
            await fetch("/api/characters", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updated),
            });
        } catch (err) {
            console.error(err);
        }
    };


    return (
        <main className="min-h-screen bg-gray-900 text-gray-100 p-6">
            {/* Логотип */}
            <section className="flex flex-col items-center mb-6">
                <img src="/logo/vampire_logo.svg" alt="Vampire Logo" className="w-70 h-auto mb-4" />
                <h1 className="text-4xl font-bold mb-6">Лист персонажа</h1>
            </section>

            {/* Фото и Игрок */}
            <PhotoSection character={character} updateCharacter={updateCharacter} />

            {/* Основное */}
            <MainSection character={character} updateCharacter={updateCharacter} />

            {/* Характеристики */}
            <AttributesSection character={character} updateCharacter={updateCharacter} />

            <AttributesSection character={character} updateCharacter={updateCharacter} />
            <AbilitiesSection character={character} updateCharacter={updateCharacter} />

            <AbilitiesSection character={character} updateCharacter={updateCharacter} />
            <AdvantagesSection character={character} updateCharacter={updateCharacter} />

            <SpecializationsSection character={character} updateCharacter={updateCharacter} />

            <UnnamedSection character={character} updateCharacter={updateCharacter} />

            <HealthSection character={character} updateCharacter={updateCharacter} />

            <WeaknessSection character={character} updateCharacter={updateCharacter} />

            <MeritsSection character={character} updateCharacter={updateCharacter} />

            <OtherParamsSection character={character} updateCharacter={updateCharacter} />

            <RitualsSection character={character} updateCharacter={updateCharacter} />

            <HistorySection character={character} updateCharacter={updateCharacter} />

            <DescriptionSection character={character} updateCharacter={updateCharacter} />

            <AlliesSection character={character} updateCharacter={updateCharacter} />

            <PropertyEquipmentSection character={character} updateCharacter={updateCharacter}/>

            <CombatEncountersSection character={character} updateCharacter={updateCharacter}/>
        </main>
    );
}
