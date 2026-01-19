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


import { generateCharacterPdf } from "./utils/generateCharacterPdf";

import { CharacterData } from "./types";

export default function CharacterPage() {
    const { id } = useParams();
    const [character, setCharacter] = useState<CharacterData | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<string>("photo");
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const fetchCharacter = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/characters");
            const data: CharacterData[] = await res.json();
            const char = data.find((c) => c.id === Number(id));

            if (char) setCharacter({ ...char });
            else {
                const savedPlayers = localStorage.getItem("characters");
                const players = savedPlayers ? JSON.parse(savedPlayers) : [];
                const currentPlayer =
                    players.find((p: any) => p.id === Number(id))?.player ??
                    players[players.length - 1]?.player ??
                    "";

                setCharacter({
                    id: Number(id),
                    player: currentPlayer,
                    name: "",
                    generation: "",
                    sire: "",
                    nature: "",
                    demeanor: "",
                    role: "",
                    clan: "",
                    image: "",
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

    if (!character || loading)
        return <p className="text-center mt-6">Загрузка...</p>;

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

    const tabs = [
        { id: "photo", label: "Фото", component: <PhotoSection character={character} updateCharacter={updateCharacter} /> },
        { id: "main", label: "Основное", component: <MainSection character={character} updateCharacter={updateCharacter} /> },
        { id: "attributes", label: "Атрибуты", component: <AttributesSection character={character} updateCharacter={updateCharacter} /> },
        { id: "abilities", label: "Способности", component: <AbilitiesSection character={character} updateCharacter={updateCharacter} /> },
        { id: "advantages", label: "Преимущества", component: <AdvantagesSection character={character} updateCharacter={updateCharacter} /> },
        { id: "specializations", label: "Специализации", component: <SpecializationsSection character={character} updateCharacter={updateCharacter} /> },
        { id: "unnamed", label: "Особые", component: <UnnamedSection character={character} updateCharacter={updateCharacter} /> },
        {
            id: "health_weakness",
            label: "Здоровье / Слабости",
            component: (
                <>
                    <HealthSection character={character} updateCharacter={updateCharacter} />
                    <WeaknessSection character={character} updateCharacter={updateCharacter} />
                </>
            )
        },
        { id: "merits", label: "Достоинства", component: <MeritsSection character={character} updateCharacter={updateCharacter} /> },
        { id: "other", label: "Прочее", component: <OtherParamsSection character={character} updateCharacter={updateCharacter} /> },
        { id: "rituals", label: "Ритуалы", component: <RitualsSection character={character} updateCharacter={updateCharacter} /> },
        { id: "history", label: "История", component: <HistorySection character={character} updateCharacter={updateCharacter} /> },
        { id: "description", label: "Описание", component: <DescriptionSection character={character} updateCharacter={updateCharacter} /> },
        { id: "allies", label: "Союзники", component: <AlliesSection character={character} updateCharacter={updateCharacter} /> },
        { id: "property", label: "Имущество и снаряжение", component: <PropertyEquipmentSection character={character} updateCharacter={updateCharacter} /> },
        { id: "combat", label: "Боевые столкновения", component: <CombatEncountersSection character={character} updateCharacter={updateCharacter} /> },
    ];

    return (
        <main className="min-h-screen bg-gray-900 text-gray-100 p-4">
            <section className="flex flex-col items-center mb-6">
                <img src="/logo/vampire_logo.svg" alt="Vampire Logo" className="w-70 h-auto mb-4"/>
                <h1 className="text-4xl font-bold mb-6">Лист персонажа</h1>
            </section>

            <button
                onClick={() => generateCharacterPdf(character)}
                className="mt-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded text-white"
            >
                Скачать PDF
            </button>

            {/* Гамбургер меню для телефона */}
            <div className="md:hidden mb-4">
                <button
                    className="px-4 py-2 bg-gray-700 rounded w-full text-left"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                    Меню {mobileMenuOpen ? "▲" : "▼"}
                </button>
                {mobileMenuOpen && (
                    <div className="flex flex-col gap-2 mt-2 overflow-y-auto max-h-96">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => {
                                    setActiveTab(tab.id);
                                    setMobileMenuOpen(false);
                                }}
                                className={`px-4 py-2 text-left rounded ${
                                    activeTab === tab.id ? "bg-red-600 text-white" : "bg-gray-700 hover:bg-gray-600 text-gray-100"
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Вкладки для ПК */}
            <div className="hidden md:flex overflow-x-auto gap-2 mb-4">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-4 py-2 whitespace-nowrap rounded-t-lg border-b-2 font-medium transition ${
                            activeTab === tab.id ? "border-red-600 text-white" : "border-transparent text-gray-400 hover:text-white hover:border-gray-600"
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Контент выбранной вкладки */}
            <div className="bg-gray-800 p-6 rounded-b-lg shadow-lg">
                {tabs.find((tab) => tab.id === activeTab)?.component}
            </div>
        </main>
    );
}
