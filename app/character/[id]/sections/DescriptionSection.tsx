import InputField from "./InputField";
import { CharacterData } from "../types";

interface DescriptionSectionProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData, value: any) => void;
}

export default function DescriptionSection({ character, updateCharacter }: DescriptionSectionProps) {
    return (
        <section className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-3xl mx-auto space-y-4 mt-6">
            <h2 className="text-2xl font-semibold mb-2">Описание</h2>

            {/* Текстовое описание */}
            <textarea
                value={character.description ?? ""}
                onChange={(e) => updateCharacter("description", e.target.value)}
                placeholder="Внешность, манеры, детали..."
                rows={5}
                className="w-full p-3 rounded bg-gray-700 text-gray-100 resize-y"
            />

            <InputField character={character} updateCharacter={updateCharacter} label="Дата рождения" field="birthDate" />
            <InputField character={character} updateCharacter={updateCharacter} label="Видимый возраст" field="visibleAge" />
            <InputField character={character} updateCharacter={updateCharacter} label="Дата смерти" field="deathDate" />

            <InputField character={character} updateCharacter={updateCharacter} label="Пол" field="gender" />
            <InputField character={character} updateCharacter={updateCharacter} label="Расса" field="race" />

            <InputField character={character} updateCharacter={updateCharacter} label="Волосы" field="hair" />
            <InputField character={character} updateCharacter={updateCharacter} label="Глаза" field="eyes" />

            <InputField character={character} updateCharacter={updateCharacter} label="Рост" field="height" />
            <InputField character={character} updateCharacter={updateCharacter} label="Вес" field="weight" />
            <InputField character={character} updateCharacter={updateCharacter} label="Телосложение" field="bodyType" />

            <InputField character={character} updateCharacter={updateCharacter} label="Национальность" field="nationality" />
        </section>
    );
}
