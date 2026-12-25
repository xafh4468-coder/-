import { jsPDF } from 'jspdf';
import type { IngredientItem, Language, MealRecord, NutritionTotals } from '../types';

export function round1(n: number): number {
  return Math.round((Number.isFinite(n) ? n : 0) * 10) / 10;
}

export function round0(n: number): number {
  return Math.round(Number.isFinite(n) ? n : 0);
}

export function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function nowTimeHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function calculateIngredientTotals(ingredients: IngredientItem[]): NutritionTotals {
  return ingredients.reduce<NutritionTotals>(
    (acc, item) => ({
      totalWeightG: round1(acc.totalWeightG + (item.weightG || 0)),
      calories: round0(acc.calories + (item.calories || 0)),
      protein: round1(acc.protein + (item.protein || 0)),
      carbs: round1(acc.carbs + (item.carbs || 0)),
      fat: round1(acc.fat + (item.fat || 0)),
      fiber: round1(acc.fiber + (item.fiber || 0)),
      sugar: round1(acc.sugar + (item.sugar || 0)),
      sodiumMg: round0(acc.sodiumMg + (item.sodiumMg || 0)),
    }),
    {
      totalWeightG: 0,
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sugar: 0,
      sodiumMg: 0,
    }
  );
}

export function scaleIngredient(item: IngredientItem, newWeightG: number): IngredientItem {
  const safeNew = Math.max(0, Number.isFinite(newWeightG) ? newWeightG : 0);
  const old = item.weightG > 0 ? item.weightG : 100;
  const ratio = safeNew / old;
  return {
    ...item,
    weightG: round1(safeNew),
    calories: round0(item.calories * ratio),
    protein: round1(item.protein * ratio),
    carbs: round1(item.carbs * ratio),
    fat: round1(item.fat * ratio),
    fiber: round1(item.fiber * ratio),
    sugar: round1(item.sugar * ratio),
    sodiumMg: round0(item.sodiumMg * ratio),
  };
}

export function exportMealsCSV(meals: MealRecord[], filename = 'calorie-fast-report.csv') {
  const headers = [
    'Date',
    'Time',
    'Name',
    'Category',
    'Source',
    'Weight (g)',
    'Calories (kcal)',
    'Protein (g)',
    'Carbs (g)',
    'Fat (g)',
    'Fiber (g)',
    'Sugar (g)',
    'Sodium (mg)',
  ];
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const rows = meals.map((m) =>
    [
      m.mealDate,
      m.mealTime || '',
      m.name,
      m.category,
      m.sourceType,
      m.totalWeightG,
      m.calories,
      m.protein,
      m.carbs,
      m.fat,
      m.fiber,
      m.sugar,
      m.sodiumMg,
    ]
      .map(escapeCell)
      .join(',')
  );
  const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportMealsPDF(
  meals: MealRecord[],
  summary: {
    periodLabel: string;
    totalCalories: number;
    avgCalories: number;
    totalProtein: number;
    totalCarbs: number;
    totalFat: number;
    totalFiber: number;
    totalSugar: number;
    totalSodium: number;
  },
  _lang: Language
) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('CALORIE FAST — Nutrition Report', 40, 48);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(90);
  doc.text(`Period: ${summary.periodLabel}   |   Generated: ${new Date().toLocaleDateString()}`, 40, 66);
  doc.text('Disclaimer: Values are estimates and not lab-verified facts.', 40, 82);

  doc.setDrawColor(220);
  doc.line(40, 94, 555, 94);

  doc.setTextColor(20);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Summary Totals', 40, 118);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Logged Meals: ${meals.length}`, 40, 138);
  doc.text(`Total Estimated Calories: ${round0(summary.totalCalories)} kcal`, 190, 138);
  doc.text(`Avg / Meal: ${round0(summary.avgCalories)} kcal`, 400, 138);

  doc.text(
    `Protein: ${round1(summary.totalProtein)} g   |   Carbs: ${round1(summary.totalCarbs)} g   |   Fat: ${round1(summary.totalFat)} g`,
    40,
    158
  );
  doc.text(
    `Fiber: ${round1(summary.totalFiber)} g   |   Sugar: ${round1(summary.totalSugar)} g   |   Sodium: ${round0(summary.totalSodium)} mg`,
    40,
    176
  );

  doc.line(40, 192, 555, 192);
  doc.setFont('helvetica', 'bold');
  doc.text('Date', 40, 212);
  doc.text('Meal (ASCII/Ref)', 115, 212);
  doc.text('Weight', 310, 212);
  doc.text('Calories', 368, 212);
  doc.text('P / C / F (g)', 440, 212);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  let y = 232;
  for (const m of meals.slice(0, 32)) {
    if (y > 780) {
      doc.addPage();
      y = 48;
    }
    const safeName = (m.name || 'Meal').replace(/[^\x20-\x7E]/g, '').trim() || `Meal (${m.category})`;
    doc.text(m.mealDate, 40, y);
    doc.text(safeName.slice(0, 32), 115, y);
    doc.text(`${round0(m.totalWeightG)} g`, 310, y);
    doc.text(`${round0(m.calories)} kcal`, 368, y);
    doc.text(`${round0(m.protein)} / ${round0(m.carbs)} / ${round0(m.fat)}`, 440, y);
    y += 18;
  }

  doc.save(`calorie-fast-report-${todayISO()}.pdf`);
}
