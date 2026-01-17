"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";

interface CharacterData {
    id: number;
    name: string;
    clan: string;
    age: string;
    strength: string;
    dexterity: string;
    endurance: string;
    charisma: string;
    skills: string;
    image?: string; // поле для фото
}

export default function CharacterPage() {
    const { id } = useParams();
    const [character, setCharacter] = useState<CharacterData | null>(null);
    const [loading, setLoading] = useState(true);

    // Загрузка персонажа с сервера
    const fetchCharacter = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/characters");
            const data: CharacterData[] = await res.json();
            const char = data.find((c) => c.id === Number(id));
            if (char) {
                setCharacter({
                    id: char.id,
                    name: char.name ?? "",
                    clan: char.clan ?? "",
                    age: char.age ?? "",
                    strength: char.strength ?? "",
                    dexterity: char.dexterity ?? "",
                    endurance: char.endurance ?? "",
                    charisma: char.charisma ?? "",
                    skills: char.skills ?? "",
                    image: char.image ?? "",
                });
            } else {
                // Новый персонаж
                setCharacter({
                    id: Number(id),
                    name: "",
                    clan: "",
                    age: "",
                    strength: "",
                    dexterity: "",
                    endurance: "",
                    charisma: "",
                    skills: "",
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

    // Обновление персонажа на сервере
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
            {/* Логотип и заголовок */}
            <section className="flex flex-col items-center mb-6">
                <img
                    src="/logo/vampire_logo.svg"
                    alt="Vampire Logo"
                    className="w-70 h-auto mb-4"
                />
                <h1 className="text-4xl font-bold mb-6">Лист персонажа</h1>
            </section>

            <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-6">
                {/* Основная информация */}
                <div>
                    <h2 className="text-2xl font-semibold mb-2">Основная информация</h2>

                    {/* Фото персонажа */}
                    <div className="mb-4">
                        <h3 className="text-xl font-semibold mb-2">Фото</h3>

                        {/* Показываем фото, если есть */}
                        {character.image && (
                            <img
                                src={character.image}
                                alt="Фото персонажа"
                                className="w-48 h-48 object-cover rounded mb-2 border border-gray-600"
                            />
                        )}

                        {/* Кнопки управления фото */}
                        <div className="flex gap-3">
                            {/* Кнопка загрузки */}
                            <label className="cursor-pointer px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white transition">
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

                            {/* Кнопка удаления */}
                            {character.image && (
                                <button
                                    onClick={() => updateCharacter("image", "")}
                                    className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded text-white transition"
                                >
                                    Удалить фото
                                </button>
                            )}
                        </div>
                    </div>


                    <input
                        type="text"
                        placeholder="Имя"
                        value={character.name ?? ""}
                        onChange={(e) => updateCharacter("name", e.target.value)}
                        className="p-2 rounded bg-gray-700 text-gray-100 w-full mb-2"
                    />
                    <input
                        type="text"
                        placeholder="Клан"
                        value={character.clan ?? ""}
                        onChange={(e) => updateCharacter("clan", e.target.value)}
                        className="p-2 rounded bg-gray-700 text-gray-100 w-full mb-2"
                    />
                    <input
                        type="number"
                        placeholder="Возраст"
                        value={character.age ?? ""}
                        onChange={(e) => updateCharacter("age", e.target.value)}
                        className="p-2 rounded bg-gray-700 text-gray-100 w-full"
                    />
                </div>

                {/* Атрибуты */}
                <div>
                    <h2 className="text-2xl font-semibold mb-2">Атрибуты</h2>
                    <div className="grid grid-cols-2 gap-3">
                        <input
                            type="number"
                            placeholder="Сила"
                            value={character.strength ?? ""}
                            onChange={(e) => updateCharacter("strength", e.target.value)}
                            className="p-2 rounded bg-gray-700 text-gray-100"
                        />
                        <input
                            type="number"
                            placeholder="Ловкость"
                            value={character.dexterity ?? ""}
                            onChange={(e) => updateCharacter("dexterity", e.target.value)}
                            className="p-2 rounded bg-gray-700 text-gray-100"
                        />
                        <input
                            type="number"
                            placeholder="Выносливость"
                            value={character.endurance ?? ""}
                            onChange={(e) => updateCharacter("endurance", e.target.value)}
                            className="p-2 rounded bg-gray-700 text-gray-100"
                        />
                        <input
                            type="number"
                            placeholder="Харизма"
                            value={character.charisma ?? ""}
                            onChange={(e) => updateCharacter("charisma", e.target.value)}
                            className="p-2 rounded bg-gray-700 text-gray-100"
                        />
                    </div>
                </div>

                {/* Навыки */}
                <div>
                    <h2 className="text-2xl font-semibold mb-2">Навыки / Способности</h2>
                    <textarea
                        placeholder="Например: Скрытность, Магия крови..."
                        value={character.skills ?? ""}
                        onChange={(e) => updateCharacter("skills", e.target.value)}
                        className="w-full p-2 rounded bg-gray-700 text-gray-100"
                        rows={4}
                    />
                </div>
            </section>
        </main>
    );
}
