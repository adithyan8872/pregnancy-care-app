import React, { useState } from 'react';
import { getBabySize } from '../utils/pregnancy';
import { useAppContext } from '../context/AppContext';

interface Props { weeks: number; onBack: () => void; }

const WEEK_DATA: Record<number, { babyDev: string; momChanges: string; nutrition: string; exercise: string; comparison: string; compEmoji: string; }> = {
  4:  { babyDev: 'Your baby is a tiny cluster of cells, implanting in the uterus. The neural tube is beginning to form.', momChanges: 'You may notice breast tenderness and mild fatigue. Implantation spotting is normal.', nutrition: 'Start folic acid (400mcg/day). Eat leafy greens, dal, and citrus fruits.', exercise: 'Light walking 20 min/day. Avoid heavy lifting.', comparison: 'Poppy seed', compEmoji: '🫐' },
  8:  { babyDev: 'Baby\'s heart is beating! Tiny fingers and toes are forming. All major organs are developing.', momChanges: 'Morning sickness peaks now. Fatigue is common. Breasts are growing.', nutrition: 'Eat small frequent meals. Ginger tea helps nausea. Iron-rich foods: ragi, spinach.', exercise: 'Prenatal yoga, gentle stretching. Avoid lying flat.', comparison: 'Raspberry', compEmoji: '🍇' },
  12: { babyDev: 'Baby can open and close fingers! Reflexes are developing. Kidneys are producing urine.', momChanges: 'Morning sickness often eases. Energy returns. Uterus moves above pubic bone.', nutrition: 'Calcium is key now: milk, curd, sesame seeds. Continue iron supplements.', exercise: 'Swimming, walking, prenatal yoga are all safe.', comparison: 'Lime', compEmoji: '🍋' },
  16: { babyDev: 'Baby can hear your voice! Facial expressions are forming. Skeleton is hardening.', momChanges: 'Baby bump is visible. You may feel first flutters (quickening). Back pain may start.', nutrition: 'Increase protein: eggs, paneer, dal, chicken. Omega-3 from fish or flaxseeds.', exercise: 'Pelvic tilts, squats, swimming. 30 min moderate activity daily.', comparison: 'Avocado', compEmoji: '🥑' },
  20: { babyDev: 'Halfway there! Baby is swallowing amniotic fluid. Vernix (protective coating) forms.', momChanges: 'Anatomy scan week. Round ligament pain is common. Skin changes may appear.', nutrition: 'Iron needs increase: jaggery, dates, drumstick leaves. Vitamin C helps absorption.', exercise: 'Prenatal Pilates, stationary cycling, water aerobics.', comparison: 'Mango', compEmoji: '🥭' },
  24: { babyDev: 'Baby\'s lungs are developing. Taste buds are forming. Baby responds to sound and light.', momChanges: 'Glucose tolerance test due. Braxton Hicks may begin. Swelling in feet is normal.', nutrition: 'Magnesium-rich foods: nuts, seeds, whole grains. Stay hydrated — 10 glasses/day.', exercise: 'Kegel exercises daily. Gentle yoga. Avoid lying on back.', comparison: 'Cauliflower', compEmoji: '🥦' },
  28: { babyDev: 'Baby opens eyes! Brain is developing rapidly. Fat deposits are building up.', momChanges: 'Third trimester begins. Heartburn and shortness of breath are common. Sleep on left side.', nutrition: 'DHA for brain development: walnuts, fish. Iron + Vitamin C combo daily.', exercise: 'Birth ball exercises, gentle stretching, short walks.', comparison: 'Eggplant', compEmoji: '🍆' },
  32: { babyDev: 'Baby is practicing breathing movements. Fingernails are fully formed. Gaining weight rapidly.', momChanges: 'Frequent urination returns. Pelvic pressure increases. Colostrum may leak.', nutrition: 'Small meals to manage heartburn. Fiber-rich foods to prevent constipation.', exercise: 'Pelvic floor exercises, gentle walking, prenatal yoga.', comparison: 'Squash', compEmoji: '🎃' },
  36: { babyDev: 'Baby is head-down (usually). Lungs are nearly mature. Gaining about 28g per day.', momChanges: 'Nesting instinct kicks in. Cervix begins to soften. Braxton Hicks intensify.', nutrition: 'Dates (6/day) may help labor. Stay hydrated. Light, easy-to-digest meals.', exercise: 'Walking helps baby engage. Squats, pelvic rocking. Rest when needed.', comparison: 'Papaya', compEmoji: '🫑' },
  40: { babyDev: 'Full term! Baby is ready to meet you. All organs are mature. Average weight: 3.4kg.', momChanges: 'Watch for labor signs: regular contractions, water breaking, bloody show.', nutrition: 'Light meals. Stay hydrated. Energy snacks for labor.', exercise: 'Walking to encourage labor. Rest and conserve energy.', comparison: 'Full term baby', compEmoji: '🎯' },
};

function getWeekData(weeks: number) {
  let closest = 4;
  for (const w of Object.keys(WEEK_DATA).map(Number)) {
    if (weeks >= w) closest = w;
  }
  return WEEK_DATA[closest];
}

export const WeeklyDetail: React.FC<Props> = ({ weeks, onBack }) => {
  const { t } = useAppContext();
  const data = getWeekData(weeks);
  const baby = getBabySize(weeks);

  return (
    <div style={{ padding: '16px', paddingBottom: '100px' }}>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>←</button>
        <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: '22px' }}>{t('week')} {weeks} {t('weekUpdate')}</h2>
      </div>

      <div className="card mb-4" style={{ background: 'linear-gradient(135deg, #FCE4EC, #F3E5F5)', textAlign: 'center', padding: '24px' }}>
        <div style={{ fontSize: '72px', marginBottom: '8px' }}>{baby.emoji}</div>
        <h1 style={{ fontFamily: 'DM Serif Display, serif', fontSize: '48px', color: 'var(--pink-dark)', lineHeight: 1 }}>{weeks}</h1>
        <p style={{ color: 'var(--text-muted)', fontWeight: 700, fontSize: '14px', marginTop: '4px' }}>{t('weeksPregnantLabel')}</p>
        <div style={{ marginTop: '12px', display: 'inline-block', backgroundColor: 'var(--pink)', color: 'white', padding: '4px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: 700 }}>
          {t('sizeOf')} {data.comparison} {data.compEmoji}
        </div>
      </div>

      <div className="card mb-4">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', color: 'var(--pink-dark)' }}>
          👶 {t('babyDevelopment')}
        </h3>
        <p style={{ lineHeight: 1.7, fontSize: '14px', color: 'var(--text)' }}>{data.babyDev}</p>
      </div>

      <div className="card mb-4">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', color: 'var(--lavender)' }}>
          🤰 {t('momChanges')}
        </h3>
        <p style={{ lineHeight: 1.7, fontSize: '14px', color: 'var(--text)' }}>{data.momChanges}</p>
      </div>

      <div className="card mb-4">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', color: 'var(--teal)' }}>
          🍎 {t('nutritionTips')}
        </h3>
        <p style={{ lineHeight: 1.7, fontSize: '14px', color: 'var(--text)' }}>{data.nutrition}</p>
      </div>

      <div className="card mb-4">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', color: 'var(--amber)' }}>
          🏃‍♀️ {t('exerciseLabel')}
        </h3>
        <p style={{ lineHeight: 1.7, fontSize: '14px', color: 'var(--text)' }}>{data.exercise}</p>
      </div>
    </div>
  );
};
