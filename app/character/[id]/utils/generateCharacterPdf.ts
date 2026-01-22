// app/character/[id]/utils/generateCharacterPdf.ts
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { CharacterData, Ally, PropertyEquipmentPair, CombatEncounter } from "../types";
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

// Получаем текущую дату и время
    const now = new Date();
    const formattedDate = `${now.getDate().toString().padStart(2, "0")}.${(now.getMonth() + 1)
        .toString()
        .padStart(2, "0")}.${now.getFullYear()} ${now.getHours().toString().padStart(2, "0")}:${now
        .getMinutes()
        .toString()
        .padStart(2, "0")}`;

// Список полей для вывода
    const mainFields: { label: string; key?: keyof CharacterData; value?: string; x: number; yOffset: number }[] = [
        { label: "Имя", key: "name", x: 10, yOffset: 0 },
        { label: "Игрок", key: "player", x: 10, yOffset: 6 },
        { label: "Клан", key: "clan", x: 110, yOffset: 0 },
        { label: "Поколение", key: "generation", x: 110, yOffset: 6 },
        { label: "Сир", key: "sire", x: 10, yOffset: 12 },
        { label: "Натура", key: "nature", x: 110, yOffset: 12 },
        { label: "Маска", key: "demeanor", x: 10, yOffset: 18 },
        { label: "Амплуа", key: "role", x: 110, yOffset: 18 },
        { label: "Дата сохранения", value: formattedDate, x: 10, yOffset: 24 }, // новое поле
    ];

// Выводим все поля
    for (const field of mainFields) {
        // Если есть value в поле (например, дата сохранения), используем его, иначе берём из персонажа по key
        const value = field.value ?? (field.key ? c[field.key] ?? "-" : "-");
        doc.text(`${field.label}: ${value}`, field.x, y + field.yOffset);
    }

// Смещаем y под блок
    y += 46; // максимальный yOffset + небольшой отступ



    y = sectionTitle(doc, "ХАРАКТЕРИСТИКИ", y);

// Берём приоритеты из персонажа с дефолтными значениями
    const priority = {
        physical: c.attributePriority?.physical ?? 7,
        social: c.attributePriority?.social ?? 5,
        mental: c.attributePriority?.mental ?? 3,
    };

// Словарь для отображения приоритетов
    const PRIORITY_LABELS: Record<7 | 5 | 3, string> = {
        7: "Приоритет",
        5: "Вторая важность",
        3: "Третья важность",
    };

    const attributeBlocks = [
        {
            id: "physical" as const,
            title: "Физические",
            attributes: [
                { key: "strength", label: "Сила" },
                { key: "dexterity", label: "Ловкость" },
                { key: "endurance", label: "Выносливость" },
            ],
        },
        {
            id: "social" as const,
            title: "Социальные",
            attributes: [
                { key: "charisma", label: "Обаяние" },
                { key: "manipulation", label: "Манипуляция" },
                { key: "appearance", label: "Привлекательность" },
            ],
        },
        {
            id: "mental" as const,
            title: "Ментальные",
            attributes: [
                { key: "perception", label: "Восприятие" },
                { key: "intelligence", label: "Интеллект" },
                { key: "wits", label: "Смекалка" },
            ],
        },
    ];

    doc.setFont("DejaVuSans", "normal");

    for (const block of attributeBlocks) {
        const maxPoints = priority[block.id]; // теперь точно число

        // Считаем потраченные очки поверх базового 1
        const base = block.attributes.length;
        const totalUsed = block.attributes.reduce((acc, attr) => {
            return acc + ((c as any)[attr.key] ?? 1) - 1;
        }, 0);

        const remaining = maxPoints - totalUsed;

        // Заголовок блока с приоритетом
        const priorityLabel = PRIORITY_LABELS[maxPoints as 7 | 5 | 3];
        doc.setFontSize(12);
        doc.text(
            `${block.title} (${priorityLabel}, Использовано: ${totalUsed}, Осталось: ${remaining})`,
            12,
            y
        );
        y += 6;

        // Атрибуты
        for (const attr of block.attributes) {
            const val = Math.max(1, Number((c as any)[attr.key] ?? 1)); // минимум 1
            doc.text(`${attr.label}: ${val}`, 14, y);
            y += 6;
        }

        y += 4;
    }




    // ====== СПОСОБНОСТИ ======
    if (c.customAbilities || c.customAbilities === undefined) {
        y = sectionTitle(doc, "СПОСОБНОСТИ", y);

        const PAGE_BOTTOM = 280;

        // базовые приоритеты по блокам
        const defaultPriorities: Record<string, number> = {
            "Таланты": 13,
            "Навыки": 9,
            "Знания": 5,
        };

        // берём приоритеты из персонажа, если они есть
        const priorities: Record<string, number> = { ...defaultPriorities, ...c.abilitiesPriority };

        const abilityBlocksBase: { title: string; keys: { key: string; label: string }[] }[] = [
            {
                title: "Таланты",
                keys: [
                    { key: "athletics", label: "Атлетика" },
                    { key: "alertness", label: "Бдительность" },
                    { key: "brawl", label: "Драка" },
                    { key: "intimidation", label: "Запугивание" },
                    { key: "oratory", label: "Красноречие" },
                    { key: "leadership", label: "Лидерство" },
                    { key: "streetwise", label: "Уличное чутьё" },
                    { key: "subterfuge", label: "Хитрость" },
                    { key: "sixthSense", label: "Шестое чувство" },
                    { key: "empathy", label: "Эмпатия" },
                ],
            },
            {
                title: "Навыки",
                keys: [
                    { key: "drive", label: "Вождение" },
                    { key: "stealth", label: "Воровство" },
                    { key: "survival", label: "Выживание" },
                    { key: "performance", label: "Исполнение" },
                    { key: "animalHandling", label: "Обращение с животными" },
                    { key: "craft", label: "Ремесло" },
                    { key: "sneak", label: "Скрытность" },
                    { key: "shooting", label: "Стрельба" },
                    { key: "fencing", label: "Фехтование" },
                    { key: "etiquette", label: "Этикет" },
                ],
            },
            {
                title: "Знания",
                keys: [
                    { key: "humanities", label: "Гуманитарные науки" },
                    { key: "naturalSciences", label: "Естественные науки" },
                    { key: "law", label: "Законы" },
                    { key: "informatics", label: "Информатика" },
                    { key: "medicine", label: "Медицина" },
                    { key: "occult", label: "Оккультизм" },
                    { key: "politics", label: "Политика" },
                    { key: "investigation", label: "Расследование" },
                    { key: "finance", label: "Финансы" },
                    { key: "electronics", label: "Электроника" },
                ],
            },
        ];

        const drawRow = (label: string, value: number, x: number = 14) => {
            if (y + 5 > PAGE_BOTTOM) {
                doc.addPage();
                y = 10;
            }
            doc.text(`${label}: ${value}`, x, y);
            y += 5;
        };

        for (const block of abilityBlocksBase) {
            const maxPoints = priorities[block.title] ?? 0;

            const attributes = block.keys.map(k => ({
                key: k.key,
                label: k.label,
                value: Math.min((c as any)[k.key] ?? 0, 3),
            }));

            const customList = c.customAbilities?.[block.title] || [];

            const totalUsed =
                attributes.reduce((acc, a) => acc + a.value, 0) +
                customList.reduce((acc, cu) => acc + cu.value, 0);

            const remaining = maxPoints - totalUsed;

            // Заголовок блока
            doc.setFont("DejaVuSans", "normal");
            doc.setFontSize(12);
            doc.text(`${block.title} (Макс: ${maxPoints}, Использовано: ${totalUsed}, Осталось: ${remaining})`, 12, y);
            y += 6;

            // Рисуем стандартные атрибуты
            for (const attr of attributes) drawRow(attr.label, attr.value);

            // Рисуем кастомные способности
            for (const custom of customList) drawRow(custom.label, custom.value);

            y += 4;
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
            body: c.allies.map((a: Ally) => [a.name]),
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
            body: c.propertyEquipment.map((p: PropertyEquipmentPair) => [p.property, p.equipment]),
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
            body: c.combatEncounters.map((e: CombatEncounter) => [
                e.weapon,
                e.difficulty,
                e.damage,
                e.range,
                e.speed,
                e.magazine,
                e.size,
            ]),
            styles: { font: "DejaVuSans", fontSize: 10 },
            theme: "grid",
            head: [],
            alternateRowStyles: { fillColor: [135, 238, 238] },
        });

        y = (doc as any).lastAutoTable.finalY + 5;
    }



    // ====== Сохраняем PDF ======
    doc.save(`Vampire_${c.name || "Character"}.pdf`);
}
