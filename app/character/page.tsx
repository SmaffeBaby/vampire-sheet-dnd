"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

interface Character {
    id: number;
    name: string;
    player: string; // Игрок
}

export default function CharacterListPage() {
    const [characters, setCharacters] = useState<Character[]>([]);
    const [newName, setNewName] = useState("");
    const [loading, setLoading] = useState(true);

    // Загружаем персонажей с сервера
    const fetchCharacters = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/characters");
            const data: Character[] = await res.json();
            setCharacters(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCharacters();
    }, []);

    // Добавляем нового персонажа через API
    const addCharacter = async () => {
        if (!newName) return;

        const newChar: Character = {
            id: Date.now(),
            name: "",          // Имя персонажа оставляем пустым
            player: newName,   // Игрок автоматически заполняется
        };

        try {
            await fetch("/api/characters", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newChar),
            });
            setNewName("");
            fetchCharacters();
        } catch (err) {
            console.error(err);
        }
    };

    // Удаляем персонажа через API
    const deleteCharacter = async (id: number) => {
        if (!confirm("Удалить этого персонажа?")) return;
        try {
            await fetch(`/api/characters?id=${id}`, { method: "DELETE" });
            fetchCharacters();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <main className="min-h-screen bg-gray-900 text-gray-100 p-6">
            <section className="flex flex-col items-center mb-6">
                <img
                    src="/logo/vampire_logo.svg"
                    alt="Vampire Logo"
                    className="w-70 h-auto mb-4"
                />
                <h1 className="text-4xl font-bold mb-6">Персонажи</h1>
            </section>

            {/* Добавление нового персонажа */}
            <div className="mb-6 flex gap-3">
                <input
                    type="text"
                    placeholder="Имя игрока"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
                />
                <button
                    onClick={addCharacter}
                    className="px-4 py-2 bg-red-600 rounded hover:bg-red-700 transition"
                >
                    Создать
                </button>
            </div>

            {/* Список персонажей */}
            {loading ? (
                <p>Загрузка...</p>
            ) : (
                <ul className="space-y-2">
                    {characters.map((char) => (
                        <li key={char.id} className="flex justify-between items-center">
                            <Link
                                href={`/character/${char.id}`}
                                className="block p-3 bg-gray-800 rounded hover:bg-gray-700 transition flex-1"
                            >
                                {/* Показываем Игрок - (Имя персонажа) */}
                                {char.player} - ({char.name || "без имени"})
                            </Link>
                            <button
                                onClick={() => deleteCharacter(char.id)}
                                className="ml-3 px-3 py-1 bg-gray-600 rounded hover:bg-gray-500 transition"
                            >
                                Удалить
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </main>
    );
}
