"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";

interface CharacterData {
    id: number;
    player: string; // автоматически заполняется
    name: string;
    generation: string;
    sire: string;
    nature: string;
    demeanor: string; // Маска
    role: string; // Амплуа
    clan: string;
    image?: string;

    // Атрибуты
    strength?: number;
    dexterity?: number;
    endurance?: number;
    charisma?: number;
    manipulation?: number;
    appearance?: number;
    perception?: number;
    intelligence?: number;
    wits?: number;
}

export default function CharacterPage() {
    const { id } = useParams();
    const [character, setCharacter] = useState<CharacterData | null>(null);
    const [loading, setLoading] = useState(true);

    // Загрузка персонажа
    const fetchCharacter = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/characters");
            const data: CharacterData[] = await res.json();
            const char = data.find((c) => c.id === Number(id));
            if (char) {
                setCharacter({
                    id: char.id,
                    player: char.player ?? "",
                    name: char.name ?? "",
                    generation: char.generation ?? "",
                    sire: char.sire ?? "",
                    nature: char.nature ?? "",
                    demeanor: char.demeanor ?? "",
                    role: char.role ?? "",
                    clan: char.clan ?? "",
                    image: char.image ?? "",
                    strength: char.strength ?? 0,
                    dexterity: char.dexterity ?? 0,
                    endurance: char.endurance ?? 0,
                    charisma: char.charisma ?? 0,
                    manipulation: char.manipulation ?? 0,
                    appearance: char.appearance ?? 0,
                    perception: char.perception ?? 0,
                    intelligence: char.intelligence ?? 0,
                    wits: char.wits ?? 0,
                });
            } else {
                // Новый персонаж
                const savedPlayers = localStorage.getItem("characters");
                const players = savedPlayers ? JSON.parse(savedPlayers) : [];
                const currentPlayer = players.find((p: any) => p.id === Number(id))?.name ?? "";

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
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCharacter();
    }, [id]);

    if (loading || !character) return <p className="text-center mt-6">Загрузка...</p>;

    // Обновление поля
    const updateCharacter = async (field: keyof CharacterData, value: string | number) => {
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

    // Секция атрибутов
    const attributeBlocks = [
        {
            title: "Физические",
            maxPoints: 7,
            attributes: [
                { key: "strength", label: "Сила" },
                { key: "dexterity", label: "Ловкость" },
                { key: "endurance", label: "Выносливость" },
            ],
        },
        {
            title: "Социальные",
            maxPoints: 5,
            attributes: [
                { key: "charisma", label: "Обаяние" },
                { key: "manipulation", label: "Манипуляция" },
                { key: "appearance", label: "Привлекательность" },
            ],
        },
        {
            title: "Ментальные",
            maxPoints: 3,
            attributes: [
                { key: "perception", label: "Восприятие" },
                { key: "intelligence", label: "Интеллект" },
                { key: "wits", label: "Смекалка" },
            ],
        },
    ];

    return (
        <main className="min-h-screen bg-gray-900 text-gray-100 p-6">

            {/* Логотип */}
            <section className="flex flex-col items-center mb-6">
                <img
                    src="/logo/vampire_logo.svg"
                    alt="Vampire Logo"
                    className="w-70 h-auto mb-4"
                />
                <h1 className="text-4xl font-bold mb-6">Лист персонажа</h1>
            </section>

            {/* Фото и Игрок */}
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
                    <label className="cursor-pointer px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white transition">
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

                <div className="flex items-center gap-4" style={{ paddingTop: "30px" }}>
                    <label className="w-28 font-medium">Игрок:</label>
                    <input
                        type="text"
                        value={character.player ?? ""}
                        onChange={(e) => updateCharacter("player", e.target.value)}
                        className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                    />
                </div>
            </section>

            {/* Основное */}
            <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-6 mt-6">
                <h2 className="text-2xl font-semibold mb-4">Основное</h2>
                <div className="grid grid-cols-1 gap-4">
                    <div className="flex items-center gap-4">
                        <label className="w-28 font-medium">Имя персонажа:</label>
                        <input
                            type="text"
                            value={character.name ?? ""}
                            onChange={(e) => updateCharacter("name", e.target.value)}
                            className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                        />
                    </div>
                    <div className="flex items-center gap-4">
                        <label className="w-28 font-medium">Поколение:</label>
                        <input
                            type="text"
                            value={character.generation ?? ""}
                            onChange={(e) => updateCharacter("generation", e.target.value)}
                            className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                        />
                    </div>
                    <div className="flex items-center gap-4">
                        <label className="w-28 font-medium">Сир:</label>
                        <input
                            type="text"
                            value={character.sire ?? ""}
                            onChange={(e) => updateCharacter("sire", e.target.value)}
                            className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                        />
                    </div>
                    <div className="flex items-center gap-4">
                        <label className="w-28 font-medium">Натура:</label>
                        <input
                            type="text"
                            value={character.nature ?? ""}
                            onChange={(e) => updateCharacter("nature", e.target.value)}
                            className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                        />
                    </div>
                    <div className="flex items-center gap-4">
                        <label className="w-28 font-medium">Маска:</label>
                        <input
                            type="text"
                            value={character.demeanor ?? ""}
                            onChange={(e) => updateCharacter("demeanor", e.target.value)}
                            className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                        />
                    </div>
                    <div className="flex items-center gap-4">
                        <label className="w-28 font-medium">Амплуа:</label>
                        <input
                            type="text"
                            value={character.role ?? ""}
                            onChange={(e) => updateCharacter("role", e.target.value)}
                            className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                        />
                    </div>
                    <div className="flex items-center gap-4">
                        <label className="w-28 font-medium">Клан:</label>
                        <input
                            type="text"
                            value={character.clan ?? ""}
                            onChange={(e) => updateCharacter("clan", e.target.value)}
                            className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                        />
                    </div>
                </div>
            </section>

            {/* Характеристики */}
            <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-6 mt-6">
                <h2 className="text-2xl font-semibold mb-4">Характеристики</h2>

                {attributeBlocks.map((block) => {
                    const totalUsed = block.attributes.reduce(
                        (acc, attr) => acc + (character[attr.key as keyof CharacterData] ?? 0),
                        0
                    );
                    const remaining = block.maxPoints - totalUsed;

                    return (
                        <div key={block.title} className="mb-6">
                            <h3 className="font-semibold mb-2">
                                {block.title} (Использовано: {totalUsed}, Осталось: {remaining})
                            </h3>
                            <div className="space-y-2">
                                {block.attributes.map((attr) => {
                                    const val = character[attr.key as keyof CharacterData] ?? 0;
                                    const maxVisual = 5; // всегда 5 кружков

                                    return (
                                        <div key={attr.key} className="flex items-center gap-2">
                                            <label className="w-32">{attr.label}:</label>
                                            <div className="flex gap-1">
                                                {[...Array(maxVisual)].map((_, i) => (
                                                    <div
                                                        key={i}
                                                        onClick={() => {
                                                            let newVal = i + 1;
                                                            // Если клик на уже установленное значение, обнуляем
                                                            if (val === newVal) newVal = 0;
                                                            // Проверка лимита подблока
                                                            const delta = newVal - val;
                                                            if (delta > 0 && totalUsed + delta > block.maxPoints) return;
                                                            updateCharacter(attr.key as keyof CharacterData, newVal);
                                                        }}
                                                        className={`w-6 h-6 rounded-full cursor-pointer border border-gray-500 ${
                                                            i < val ? "bg-green-500" : "bg-gray-700"
                                                        }`}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </section>


        </main>
    );
}
