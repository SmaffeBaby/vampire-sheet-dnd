"use client";
import { CharacterData } from "../types";

interface InputFieldProps {
    character: CharacterData;
    updateCharacter: (field: keyof CharacterData, value: any) => void;
    label: string;
    field: keyof CharacterData;
}

export default function InputField({ character, updateCharacter, label, field }: InputFieldProps) {
    return (
        <div className="flex items-center gap-4">
            <label className="w-40 font-medium">{label}:</label>
            <input
                type="text"
                value={(character[field] as string) ?? ""}
                onChange={(e) => updateCharacter(field, e.target.value)}
                className="p-2 rounded bg-gray-700 text-gray-100 flex-1"
            />
        </div>
    );
}
