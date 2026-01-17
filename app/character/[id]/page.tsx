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
}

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
                });
            } else {
                // Если персонаж новый, автоматически заполняем Игрок
                const savedPlayers = localStorage.getItem("characters");
                const players = savedPlayers ? JSON.parse(savedPlayers) : [];
                const currentPlayer = players.find((p: any) => p.id === Number(id))?.name ?? "";

                setCharacter({
                    id: Number(id),
                    player: currentPlayer, // <-- Авто
                    name: "",
                    generation: "",
                    sire: "",
                    nature: "",
                    demeanor: "",
                    role: "",
                    clan: "",
                    image: "",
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

    if (loading || !character) return <p className="text-center mt-6">Загрузка...</p>;

    const updateCharacter = async (field: keyof CharacterData, value: string) => {
        const updated = { ...character, [field]: value };
        setCharacter(updated);

        try {
            await fetch("/api/characters", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updated),
            });
        } catch (err) {
            console.error("Ошибка при сохранении персонажа:", err);
        }
    };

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

            <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-6">
                {/* Фото */}
                <div className="mb-6">
                    <h2 className="text-2xl font-semibold mb-2">Фото</h2>
                    {character.image && (
                        <img
                            src={character.image}
                            alt="Фото персонажа"
                            className="w-48 h-48 object-cover rounded mb-2 border border-gray-600"
                        />
                    )}
                    <div className="flex gap-2">
                        <label
                            className="cursor-pointer px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white transition">
                            Выбрать файл
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    const reader = new FileReader();
                                    reader.onload = () => {
                                        updateCharacter("image", reader.result as string);
                                    };
                                    reader.readAsDataURL(file);
                                }}
                                className="hidden"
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
                    {/** Игрок */}
                    <div className="flex items-center gap-4" style={{paddingTop: "30px"}}>
                        <label className="w-28 font-medium">Игрок:</label>
                        <input
                            type="text"
                            value={character.name ?? ""}
                            onChange={(e) => updateCharacter("name", e.target.value)}
                            className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                        />
                    </div>
                </div>

            </section>

            {/* Основное */}
            <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-6" style={{marginTop: "30px"}} >
                <div>
                    <h2 className="text-2xl font-semibold mb-4" >Основное</h2>

                    <div className="grid grid-cols-1 gap-4">
                        {/** Имя */}
                        <div className="flex items-center gap-4">
                            <label className="w-28 font-medium">Имя персонажа:</label>
                            <input
                                type="text"
                                value={character.player ?? ""}
                                onChange={(e) => updateCharacter("player", e.target.value)}
                                className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                            />
                        </div>

                        {/** Поколение */}
                        <div className="flex items-center gap-4">
                            <label className="w-28 font-medium">Поколение:</label>
                            <input
                                type="text"
                                value={character.generation ?? ""}
                                onChange={(e) => updateCharacter("generation", e.target.value)}
                                className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                            />
                        </div>

                        {/** Сир */}
                        <div className="flex items-center gap-4">
                            <label className="w-28 font-medium">Сир:</label>
                            <input
                                type="text"
                                value={character.sire ?? ""}
                                onChange={(e) => updateCharacter("sire", e.target.value)}
                                className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                            />
                        </div>

                        {/** Натура */}
                        <div className="flex items-center gap-4">
                            <label className="w-28 font-medium">Натура:</label>
                            <input
                                type="text"
                                value={character.nature ?? ""}
                                onChange={(e) => updateCharacter("nature", e.target.value)}
                                className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                            />
                        </div>

                        {/** Маска */}
                        <div className="flex items-center gap-4">
                            <label className="w-28 font-medium">Маска:</label>
                            <input
                                type="text"
                                value={character.demeanor ?? ""}
                                onChange={(e) => updateCharacter("demeanor", e.target.value)}
                                className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                            />
                        </div>

                        {/** Амплуа */}
                        <div className="flex items-center gap-4">
                            <label className="w-28 font-medium">Амплуа:</label>
                            <input
                                type="text"
                                value={character.role ?? ""}
                                onChange={(e) => updateCharacter("role", e.target.value)}
                                className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                            />
                        </div>

                        {/** Клан */}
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
                </div>
            </section>
        </main>
    );
}
