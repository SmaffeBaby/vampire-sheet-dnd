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

// ====== Основная функция с логотипом ======
export async function generateCharacterPdf(c: CharacterData) {
    const doc = new jsPDF({ unit: "mm", format: "a4" });

    // Подключаем шрифт
    doc.addFileToVFS("DejaVuSans.ttf", DejaVuSans);
    doc.addFont("DejaVuSans.ttf", "DejaVuSans", "normal");
    doc.setFont("DejaVuSans", "normal");

    let y = 10;
    const pageWidth = doc.internal.pageSize.getWidth();

    // ====== Вставка логотипа с сохранением пропорций ======
    try {
        const res = await fetch("/logo/vampire_logo_png.png");
        const blob = await res.blob();

        const reader = new FileReader();
        const logoBase64: string = await new Promise((resolve, reject) => {
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });

        // Создаём объект Image для получения реальных размеров
        const img = new Image();
        img.src = logoBase64;
        await new Promise<void>((resolve, reject) => {
            img.onload = () => resolve();
            img.onerror = reject;
        });

        const maxWidth = 100; // максимальная ширина в мм
        const maxHeight = 50; // максимальная высота в мм (по желанию)
        let imgWidth = maxWidth;
        let imgHeight = (img.height / img.width) * imgWidth;

        // Если высота больше максимальной, масштабируем под maxHeight
        if (imgHeight > maxHeight) {
            imgHeight = maxHeight;
            imgWidth = (img.width / img.height) * imgHeight;
        }

        const x = (doc.internal.pageSize.getWidth() - imgWidth) / 2; // по центру
        const yImg = 10;

        doc.addImage(logoBase64, "PNG", x, yImg, imgWidth, imgHeight);
        y = yImg + imgHeight + 5; // смещаем Y под картинку
    } catch (e) {
        console.warn("Не удалось загрузить логотип", e);
    }


    // ====== HEADER ======
    doc.setFontSize(20);
    doc.text("", pageWidth / 2, y, { align: "center" });
    y += 10;

    // ====== Основная информация ======
    doc.setFontSize(12);

// Список полей для вывода
    const mainFields: { label: string; key: keyof CharacterData; x: number; yOffset: number }[] = [
        { label: "Имя", key: "name", x: 10, yOffset: 0 },
        { label: "Игрок", key: "player", x: 10, yOffset: 6 },
        { label: "Клан", key: "clan", x: 110, yOffset: 0 },
        { label: "Поколение", key: "generation", x: 110, yOffset: 6 },
        { label: "Сир", key: "sire", x: 10, yOffset: 12 },
        { label: "Натура", key: "nature", x: 110, yOffset: 12 },
        { label: "Маска", key: "demeanor", x: 10, yOffset: 18 },
        { label: "Амплуа", key: "role", x: 110, yOffset: 18 },
    ];

// Выводим все поля
    for (const field of mainFields) {
        const value = c[field.key] ?? "-";
        doc.text(`${field.label}: ${value}`, field.x, y + field.yOffset);
    }

// Смещаем y под блок
    y += 26; // максимальный yOffset + небольшой отступ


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


    // ====== Способности ======
    if (c.customAbilities || c.customAbilities === undefined) {
        y = sectionTitle(doc, "СПОСОБНОСТИ", y);

        const abilityBlocks: { title: string; maxPoints: number; keys: string[] }[] = [
            { title: "Таланты", maxPoints: 13, keys: ["athletics","alertness","brawl","intimidation","oratory","leadership","streetwise","subterfuge","sixthSense","empathy"] },
            { title: "Навыки", maxPoints: 9, keys: ["drive","stealth","survival","performance","animalHandling","craft","sneak","shooting","fencing","etiquette"] },
            { title: "Знания", maxPoints: 5, keys: ["humanities","naturalSciences","law","informatics","medicine","occult","politics","investigation","finance","electronics"] },
        ];

        for (const block of abilityBlocks) {
            const attributes = block.keys
                .map(key => ({
                    label: key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()),
                    value: (c as any)[key] ?? 0
                }))
                .filter(a => a.value !== undefined);

            const customList = c.customAbilities?.[block.title] || [];
            const totalItems = attributes.length + customList.length;

            // ====== Рассчитываем примерную высоту блока ======
            let estimatedHeight = 6 + totalItems * 5 + 4; // заголовок + строки + отступ

            // Если это блок Знания — два столбца, высота ~ половина количества
            if (block.title === "Знания") {
                estimatedHeight = 6 + Math.ceil(attributes.length / 2) * 5 + customList.length * 5 + 4;
            }

            // ====== Перенос на новую страницу, если не помещается ======
            if (y + estimatedHeight > 280) { // нижний предел
                doc.addPage();
                y = 10;
            }

            // ====== Заголовок блока ======
            const totalUsed = attributes.reduce((acc, a) => acc + (a.value ?? 0), 0) +
                (customList.reduce((acc, c) => acc + (c.value ?? 0), 0) ?? 0);
            const remaining = block.maxPoints - totalUsed;
            doc.setFont("DejaVuSans", "normal");
            doc.setFontSize(12);
            doc.text(`${block.title} (Использовано: ${totalUsed}, Осталось: ${remaining})`, 12, y);
            y += 6;

            // ====== Рисуем блок ======
            if (block.title === "Знания") {
                const mid = Math.ceil(attributes.length / 2);
                const left = attributes.slice(0, mid);
                const right = attributes.slice(mid);
                const startXLeft = 14;
                const startXRight = 100;

                for (let i = 0; i < mid; i++) {
                    const l = left[i];
                    const r = right[i];
                    doc.text(`${l.label}: ${l.value}`, startXLeft, y);
                    if (r) doc.text(`${r.label}: ${r.value}`, startXRight, y);
                    y += 5;
                }

                for (const custom of customList) {
                    doc.text(`${custom.label}: ${custom.value}`, 14, y);
                    y += 5;
                }
            } else {
                for (const attr of attributes) {
                    doc.text(`${attr.label}: ${attr.value}`, 14, y);
                    y += 5;
                }
                for (const custom of customList) {
                    doc.text(`${custom.label}: ${custom.value}`, 14, y);
                    y += 5;
                }
            }

            y += 4; // отступ после блока
        }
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
            alternateRowStyles: { fillColor: [255, 136, 141] },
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
        alternateRowStyles: { fillColor: [135, 238, 238] },
    });
    y = (doc as any).lastAutoTable.finalY + 5;

    // ====== Humanity / Will / Blood Pool ======
    if (c.humanityPath || c.will || c.bloodPool) {
        y = sectionTitle(doc, "ЧЕЛОВЕЧНОСТЬ / ПУТЬ / ВОЛЯ / ЗАПАС КРОВИ", y);

        // ====== Humanity / Path ======
        if (c.humanityPath) {
            doc.setFontSize(12);
            doc.text("Человечность:", 12, y);
            const humanityDots = c.humanityPath.dots ?? 0;
            const humanityLine = Array.from({ length: 10 }, (_, i) => (i < humanityDots ? "●" : "○")).join(" ");
            doc.text(humanityLine, 50, y);
            y += 6;

            if (c.humanityPath.text) {
                doc.text(`Текст: ${c.humanityPath.text}`, 12, y);
                y += 6;
            }

            if (c.humanityPath.pillar) {
                doc.text(`Столп: ${c.humanityPath.pillar.text} (${c.humanityPath.pillar.value})`, 12, y);
                y += 6;
            }
        }

        // ====== Will ======
        if (c.will) {
            const willDots = c.will.dots ?? 0;
            const willSquares = c.will.squares ?? 0;

            doc.text("Воля :", 12, y);
            const willDotsLine = Array.from({ length: 10 }, (_, i) => (i < willDots ? "●" : "○")).join(" ");
            const willSquaresLine = Array.from({ length: 10 }, (_, i) => (i < willSquares ? "■" : "□")).join(" ");
            doc.text(willDotsLine, 12, y + 6);
            doc.text(willSquaresLine, 12, y + 12);
            y += 18;
        }

        // ====== Blood Pool ======
        if (c.bloodPool) {
            doc.text("Запас крови:", 12, y);
            const squares = c.bloodPool.squares ?? Array(20).fill(0);
            const topRow = squares.slice(0, 10).map(v => (v ? "■" : "□")).join(" ");
            const bottomRow = squares.slice(10, 20).map(v => (v ? "■" : "□")).join(" ");
            doc.text(topRow, 12, y + 6);
            doc.text(bottomRow, 12, y + 12);

            if (c.bloodPool.spentLimit) {
                doc.text(`Предел Траты: ${c.bloodPool.spentLimit}`, 12, y + 18);
                y += 24;
            } else {
                y += 18;
            }
        }

        y += 5; // небольшой отступ после блока
    }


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
            alternateRowStyles: { fillColor: [135, 238, 238] },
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
            alternateRowStyles: { fillColor: [135, 238, 238] },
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
            alternateRowStyles: { fillColor: [255, 136, 141] },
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
            alternateRowStyles: { fillColor: [135, 238, 238] },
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
            alternateRowStyles: { fillColor: [135, 238, 238] },
        });
        y = (doc as any).lastAutoTable.finalY + 5;
    }

    // ====== History & Goals ======
    if (c.history || c.goals) {
        y = sectionTitle(doc, "ИСТОРИЯ И ЦЕЛИ", y);
        doc.setFontSize(10);

        // ====== История ======
        if (c.history) {
            const lines = doc.splitTextToSize(c.history, 190); // ширина текста
            for (const line of lines) {
                if (y > 280) { // почти низ страницы
                    doc.addPage();
                    y = 10; // отступ сверху новой страницы
                }
                doc.text(line, 10, y);
                y += 5; // шаг между строками
            }
            y += 5; // отступ после блока
        }

        // ====== Цели ======
        if (c.goals) {
            const lines = doc.splitTextToSize(c.goals, 190);
            for (const line of lines) {
                if (y > 280) {
                    doc.addPage();
                    y = 10;
                }
                doc.text(line, 10, y);
                y += 5;
            }
            y += 5; // небольшой отступ после блока
        }
    }



    // ====== Description & Personal Details ======
    if (
        c.description ||
        c.birthDate ||
        c.visibleAge ||
        c.deathDate ||
        c.gender ||
        c.race ||
        c.hair ||
        c.eyes ||
        c.height ||
        c.weight ||
        c.bodyType ||
        c.nationality
    ) {
        y = sectionTitle(doc, "ОПИСАНИЕ И ДЕТАЛИ ПЕРСОНАЖА", y);
        doc.setFontSize(10);

        // ====== Основное описание ======
        if (c.description) {
            const lines = doc.splitTextToSize(c.description, 190);
            for (const line of lines) {
                if (y > 280) {
                    doc.addPage();
                    y = 10;
                }
                doc.text(line, 10, y);
                y += 5;
            }
            y += 5;
        }

        // ====== Персональные данные ======
        const personalFields: { label: string; value?: string | number }[] = [
            { label: "Дата рождения", value: c.birthDate },
            { label: "Видимый возраст", value: c.visibleAge },
            { label: "Дата смерти", value: c.deathDate },
            { label: "Пол", value: c.gender },
            { label: "Расса", value: c.race },
            { label: "Волосы", value: c.hair },
            { label: "Глаза", value: c.eyes },
            { label: "Рост", value: c.height },
            { label: "Вес", value: c.weight },
            { label: "Телосложение", value: c.bodyType },
            { label: "Национальность", value: c.nationality },
        ];

        for (const field of personalFields) {
            if (field.value !== undefined && field.value !== "") {
                if (y > 280) {
                    doc.addPage();
                    y = 10;
                }
                doc.text(`${field.label}: ${field.value}`, 12, y);
                y += 5;
            }
        }

        y += 5; // небольшой отступ после блока
    }



    // ====== Allies ======
    if (c.allies?.length) {
        y = sectionTitle(doc, "СОЮЗНИКИ", y);
        doc.text("", 12, y);
        y += 5;
        autoTable(doc, {
            startY: y,
            body: c.allies.map(a => [a.name]),
            styles: { font: "DejaVuSans", fontSize: 10 },
            theme: "grid",
            head: [],
            alternateRowStyles: { fillColor: [135, 238, 238] },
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
            alternateRowStyles: { fillColor: [255, 136, 141] },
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
            alternateRowStyles: { fillColor: [135, 238, 238] },
        });
    }

    // ====== Сохраняем PDF ======
    doc.save(`Vampire_${c.name || "Character"}.pdf`);
}
