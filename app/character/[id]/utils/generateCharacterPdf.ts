// app/character/[id]/utils/generateCharacterPdf.ts
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { CharacterData } from "../types";
import DejaVuSans from "./fonts/DejaVuSans"; // base64-шрифт

// ====== Хелпер для секций ======
function sectionTitle(doc: jsPDF, title: string, y: number) {
    doc.setFontSize(14);
    doc.setFont("DejaVuSans", "normal");
    doc.text(title.toUpperCase(), 10, y);
    doc.setLineWidth(0.3);
    doc.line(10, y + 1, 200, y + 1);
    return y + 6;
}

// ====== Основная функция ======
export function generateCharacterPdf(c: CharacterData) {
    const doc = new jsPDF({ unit: "mm", format: "a4" });

    // Подключаем шрифт
    doc.addFileToVFS("DejaVuSans.ttf", DejaVuSans);
    doc.addFont("DejaVuSans.ttf", "DejaVuSans", "normal");
    doc.setFont("DejaVuSans", "normal");

    let y = 10;

    // ====== HEADER ======
    doc.setFontSize(20);
    doc.text("ЛИСТ ПЕРСОНАЖА VAMPIRE", 105, y, { align: "center" });
    y += 10;

    doc.setFontSize(12);
    doc.text(`Имя: ${c.name || "-"}`, 10, y);
    doc.text(`Игрок: ${c.player || "-"}`, 10, y + 6);
    doc.text(`Клан: ${c.clan || "-"}`, 110, y);
    doc.text(`Поколение: ${c.generation || "-"}`, 110, y + 6);
    y += 14;

    y = sectionTitle(doc, "ХАРАКТЕРИСТИКИ", y);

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

    doc.setFont("DejaVuSans", "normal");

    for (const block of attributeBlocks) {
        const totalUsed = block.attributes.reduce((acc, attr) => acc + Number((c as any)[attr.key] ?? 0), 0);
        const remaining = block.maxPoints - totalUsed;

        // Заголовок блока
        doc.setFont("DejaVuSans", "normal");
        doc.setFontSize(12);
        doc.text(`${block.title} (Использовано: ${totalUsed}, Осталось: ${remaining})`, 12, y);
        y += 6;

        // Атрибуты
        doc.setFont("DejaVuSans", "normal");
        for (const attr of block.attributes) {
            const val = Number((c as any)[attr.key] ?? 0);
            doc.text(`${attr.label}: ${val}`, 14, y);
            y += 6;
        }

        y += 4;
    }


    // ====== Custom Abilities ======
    if (c.customAbilities) {
        for (const block of Object.keys(c.customAbilities)) {
            const abilities = c.customAbilities[block];
            if (abilities?.length) {
                y = sectionTitle(doc, block, y);
                doc.text("Способность", 12, y);
                doc.text("Уровень", 80, y);
                y += 5;
                autoTable(doc, {
                    startY: y,
                    body: abilities.map(a => [a.label, a.value]),
                    styles: { font: "DejaVuSans", fontSize: 10 },
                    theme: "grid",
                    head: [],
                    alternateRowStyles: { fillColor: [48, 48, 48] },
                });
                y = (doc as any).lastAutoTable.finalY + 5;
            }
        }
    }

    // ====== Disciplines ======
    if (c.disciplines?.length) {
        y = sectionTitle(doc, "ДИСЦИПЛИНЫ", y);
        doc.text("Дисциплина", 12, y);
        doc.text("Уровень", 80, y);
        y += 5;
        autoTable(doc, {
            startY: y,
            body: c.disciplines.map(d => [d.label, d.value ?? 0]),
            styles: { font: "DejaVuSans", fontSize: 10 },
            theme: "grid",
            head: [],
            alternateRowStyles: { fillColor: [48, 48, 48] },
        });
        y = (doc as any).lastAutoTable.finalY + 5;
    }

    // ====== Virtues ======
    y = sectionTitle(doc, "ДОБРОДЕТЕЛИ", y);
    doc.text("Добродетель", 12, y);
    doc.text("Значение", 80, y);
    y += 5;
    autoTable(doc, {
        startY: y,
        body: [
            ["Совесть", c.conscience ?? 0],
            ["Самоконтроль", c.selfControl ?? 0],
            ["Смелость", c.courage ?? 0],
        ],
        styles: { font: "DejaVuSans", fontSize: 10 },
        theme: "grid",
        head: [],
        alternateRowStyles: { fillColor: [48, 48, 48] },
    });
    y = (doc as any).lastAutoTable.finalY + 5;

    // ====== Health ======
    if (c.health) {
        y = sectionTitle(doc, "ЗДОРОВЬЕ", y);
        doc.text("Состояние", 12, y);
        doc.text("Кружки", 80, y);
        y += 5;
        autoTable(doc, {
            startY: y,
            body: [
                ["Помят", c.health.bruised ?? 0],
                ["Легко ранен", c.health.lightWounded ?? 0],
                ["Ранен", c.health.wounded ?? 0],
                ["Серьезно ранен", c.health.seriouslyWounded ?? 0],
                ["Тяжело ранен", c.health.badlyWounded ?? 0],
                ["Совсем плох", c.health.veryBad ?? 0],
                ["Невоеспособен", c.health.incapacitated ?? 0],
            ],
            styles: { font: "DejaVuSans", fontSize: 10 },
            theme: "grid",
            head: [],
            alternateRowStyles: { fillColor: [48, 48, 48] },
        });
        y = (doc as any).lastAutoTable.finalY + 5;
    }

    // ====== Weaknesses ======
    if (c.weaknesses?.length) {
        y = sectionTitle(doc, "СЛАБОСТИ", y);
        doc.text("Слабость", 12, y);
        doc.text("Выбрано", 80, y);
        y += 5;
        autoTable(doc, {
            startY: y,
            body: c.weaknesses.map(w => [w.name, w.checked ? "✔" : ""]),
            styles: { font: "DejaVuSans", fontSize: 10 },
            theme: "grid",
            head: [],
            alternateRowStyles: { fillColor: [48, 48, 48] },
        });
        y = (doc as any).lastAutoTable.finalY + 5;
    }

    // ====== Merits ======
    if (c.merits?.length) {
        y = sectionTitle(doc, "ДОСТОИНСТВА", y);
        doc.text("Достоинство", 12, y);
        doc.text("Цена", 80, y);
        y += 5;
        autoTable(doc, {
            startY: y,
            body: c.merits.map(m => [m.name, m.cost]),
            styles: { font: "DejaVuSans", fontSize: 10 },
            theme: "grid",
            head: [],
            alternateRowStyles: { fillColor: [48, 48, 48] },
        });
        y = (doc as any).lastAutoTable.finalY + 5;
    }

    // ====== Other Params ======
    if (c.otherParams?.length) {
        y = sectionTitle(doc, "ПРОЧИЕ ПАРАМЕТРЫ", y);
        doc.text("Название", 12, y);
        doc.text("Значение", 80, y);
        y += 5;
        autoTable(doc, {
            startY: y,
            body: c.otherParams.map(p => [p.name, p.value]),
            styles: { font: "DejaVuSans", fontSize: 10 },
            theme: "grid",
            head: [],
            alternateRowStyles: { fillColor: [48, 48, 48] },
        });
        y = (doc as any).lastAutoTable.finalY + 5;
    }

    // ====== Rituals ======
    if (c.rituals?.length) {
        y = sectionTitle(doc, "РИТУАЛЫ", y);
        doc.text("Ритуал", 12, y);
        doc.text("Уровень", 80, y);
        y += 5;
        autoTable(doc, {
            startY: y,
            body: c.rituals.map(r => [r.name, r.level]),
            styles: { font: "DejaVuSans", fontSize: 10 },
            theme: "grid",
            head: [],
            alternateRowStyles: { fillColor: [48, 48, 48] },
        });
        y = (doc as any).lastAutoTable.finalY + 5;
    }

    // ====== History ======
    if (c.history) {
        y = sectionTitle(doc, "ИСТОРИЯ", y);
        doc.setFontSize(10);

        // Разбиваем текст на строки по ширине страницы
        const lines = doc.splitTextToSize(c.history, 190); // 190 мм — ширина текста
        for (const line of lines) {
            if (y > 280) { // если дошли почти до низа страницы, добавляем новую
                doc.addPage();
                y = 10; // верхний отступ новой страницы
            }
            doc.text(line, 10, y);
            y += 5; // шаг между строками
        }
        y += 5; // небольшой отступ после блока
    }


    // ====== Description ======
    if (c.description) {
        y = sectionTitle(doc, "ОПИСАНИЕ", y);
        doc.setFontSize(10);

        // Разбиваем текст на строки по ширине страницы
        const lines = doc.splitTextToSize(c.description, 190);
        for (const line of lines) {
            if (y > 280) { // почти низ страницы
                doc.addPage();
                y = 10; // отступ сверху новой страницы
            }
            doc.text(line, 10, y);
            y += 5; // расстояние между строками
        }
        y += 5; // небольшой отступ после блока
    }


    // ====== Allies ======
    if (c.allies?.length) {
        y = sectionTitle(doc, "СОЮЗНИКИ", y);
        doc.text("Имя союзника", 12, y);
        y += 5;
        autoTable(doc, {
            startY: y,
            body: c.allies.map(a => [a.name]),
            styles: { font: "DejaVuSans", fontSize: 10 },
            theme: "grid",
            head: [],
            alternateRowStyles: { fillColor: [48, 48, 48] },
        });
        y = (doc as any).lastAutoTable.finalY + 5;
    }

    // ====== Property & Equipment ======
    if (c.propertyEquipment?.length) {
        y = sectionTitle(doc, "ИМУЩЕСТВО И СНАРЯЖЕНИЕ", y);
        doc.text("Имущество", 12, y);
        doc.text("Снаряжение", 80, y);
        y += 5;
        autoTable(doc, {
            startY: y,
            body: c.propertyEquipment.map(p => [p.property, p.equipment]),
            styles: { font: "DejaVuSans", fontSize: 10 },
            theme: "grid",
            head: [],
            alternateRowStyles: { fillColor: [48, 48, 48] },
        });
        y = (doc as any).lastAutoTable.finalY + 5;
    }

    // ====== Combat Encounters ======
    if (c.combatEncounters?.length) {
        y = sectionTitle(doc, "БОЕВЫЕ СТОЛКНОВЕНИЯ", y);
        doc.text("Оружие", 12, y);
        doc.text("Сложность", 50, y);
        doc.text("Урон", 80, y);
        doc.text("Дальность", 110, y);
        doc.text("Скорость", 140, y);
        doc.text("Магазин", 165, y);
        doc.text("Размер", 185, y);
        y += 5;
        autoTable(doc, {
            startY: y,
            body: c.combatEncounters.map(e => [
                e.weapon, e.difficulty, e.damage, e.range, e.speed, e.magazine, e.size
            ]),
            styles: { font: "DejaVuSans", fontSize: 10 },
            theme: "grid",
            head: [],
            alternateRowStyles: { fillColor: [48, 48, 48] },
        });
    }

    // ====== Сохраняем PDF ======
    doc.save(`Vampire_${c.name || "Character"}.pdf`);
}
