import React, { useState, useRef, useEffect } from 'react';

// ── Per-week content ──────────────────────────────────────────────────────────
interface WeekContent {
  babyTitle: string;
  babySections: { heading: string; body: string }[];
  momTitle: string;
  momSections: { heading: string; body: string }[];
  heroEmoji: string;
  size: string;
}

const WEEK_CONTENT: Record<number, WeekContent> = {
  4: {
    heroEmoji: '🫐', size: 'Poppy seed',
    babyTitle: 'Early Cell Division',
    babySections: [
      { heading: 'Implantation', body: 'Your baby is a tiny cluster of cells called a blastocyst, burrowing into the uterine lining. This process is called implantation.' },
      { heading: 'Neural Tube', body: 'The neural tube — which will become the brain and spinal cord — is beginning to form. Folic acid is critical right now.' },
      { heading: 'Size', body: 'About the size of a poppy seed — roughly 0.1 mm. Tiny but already dividing rapidly.' },
    ],
    momTitle: 'Early Pregnancy Signs',
    momSections: [
      { heading: 'Breast Tenderness', body: 'Rising progesterone causes breast tenderness and swelling. A supportive bra can help.' },
      { heading: 'Implantation Spotting', body: 'Light pink or brown spotting for 1–2 days is normal as the embryo implants. It is not a period.' },
      { heading: 'Fatigue', body: 'Your body is working hard. Rest when you can and start prenatal vitamins with folic acid (400 mcg/day).' },
    ],
  },
  8: {
    heroEmoji: '🍇', size: 'Raspberry',
    babyTitle: 'Heartbeat & Organ Formation',
    babySections: [
      { heading: 'Heartbeat', body: "Baby's heart is beating at 150–170 BPM — nearly twice as fast as yours. An ultrasound can detect it now." },
      { heading: 'Fingers & Toes', body: 'Tiny webbed fingers and toes are forming. The paddle-shaped hands are separating into distinct digits.' },
      { heading: 'Major Organs', body: 'The brain, lungs, kidneys, and liver are all developing rapidly. This is a critical period for organ formation.' },
    ],
    momTitle: 'Peak Morning Sickness',
    momSections: [
      { heading: 'Nausea & Vomiting', body: 'Morning sickness peaks around week 8–10. Eat small, frequent meals every 2–3 hours. Ginger tea and crackers help.' },
      { heading: 'Breast Growth', body: 'Breasts continue to grow and may feel heavy. The areolas may darken — this is normal.' },
      { heading: 'Fatigue', body: 'Extreme tiredness is common. Your body is producing extra blood and hormones. Short naps (20 min) are restorative.' },
    ],
  },
  12: {
    heroEmoji: '🍋', size: 'Lime',
    babyTitle: 'Reflexes & Kidney Function',
    babySections: [
      { heading: 'Finger Reflexes', body: 'Baby can open and close fingers. The grasp reflex is developing — a sign of healthy neurological growth.' },
      { heading: 'Kidneys Active', body: 'The kidneys are now producing urine, which is released into the amniotic fluid. Baby is already "breathing" fluid.' },
      { heading: 'Face Forming', body: 'Eyes have moved to the front of the face. Ears are in their final position. Baby looks more human every day.' },
    ],
    momTitle: 'End of First Trimester',
    momSections: [
      { heading: 'Nausea Easing', body: 'For most women, morning sickness begins to ease after week 12. Energy levels start to return.' },
      { heading: 'Uterus Rising', body: 'The uterus moves above the pubic bone. Your doctor can now feel it from the outside.' },
      { heading: 'Miscarriage Risk Drops', body: 'After 12 weeks, the risk of miscarriage drops significantly. Many couples choose to share their news now.' },
    ],
  },
  16: {
    heroEmoji: '🥑', size: 'Avocado',
    babyTitle: 'Hearing & Skeleton',
    babySections: [
      { heading: 'Baby Can Hear You', body: "Baby's ears are now functional. Talk, sing, and play music — your voice is the most soothing sound they know." },
      { heading: 'Skeleton Hardening', body: 'Soft cartilage is being replaced by bone. The skeleton is hardening and becoming visible on ultrasound.' },
      { heading: 'Facial Expressions', body: 'Baby can squint, frown, and grimace. These are reflexive movements as the nervous system develops.' },
    ],
    momTitle: 'Bump Appearing',
    momSections: [
      { heading: 'Visible Bump', body: 'Your baby bump is now visible, especially if this is not your first pregnancy. Maternity clothes may be needed.' },
      { heading: 'Quickening', body: 'You may feel the first flutters of movement — called quickening. It feels like bubbles or gentle taps.' },
      { heading: 'Back Pain', body: 'As your centre of gravity shifts, lower back pain may begin. Prenatal yoga and good posture help significantly.' },
    ],
  },
  20: {
    heroEmoji: '🥭', size: 'Mango',
    babyTitle: 'Halfway There!',
    babySections: [
      { heading: 'Swallowing Amniotic Fluid', body: 'Baby is swallowing amniotic fluid and practising digestion. This helps develop the gut and taste buds.' },
      { heading: 'Vernix Forming', body: 'A white, waxy coating called vernix caseosa covers the skin to protect it from the amniotic fluid.' },
      { heading: 'Anatomy Scan', body: 'The 20-week anatomy scan checks all major organs, the placenta position, and confirms the due date.' },
    ],
    momTitle: 'Anatomy Scan Week',
    momSections: [
      { heading: 'Round Ligament Pain', body: 'Sharp, brief pains on the sides of the abdomen are caused by the round ligaments stretching. Normal and harmless.' },
      { heading: 'Skin Changes', body: 'The linea nigra (dark line on abdomen), stretch marks, and melasma (skin darkening) may appear.' },
      { heading: 'Increased Appetite', body: 'You may feel hungrier now. Focus on nutrient-dense foods: iron, calcium, protein, and folate.' },
    ],
  },
  24: {
    heroEmoji: '🥦', size: 'Cauliflower',
    babyTitle: 'Lungs & Senses',
    babySections: [
      { heading: 'Lung Development', body: "Baby's lungs are developing rapidly, producing surfactant — the substance that will allow them to breathe air after birth." },
      { heading: 'Taste Buds', body: 'Taste buds are fully formed. Baby can taste the flavours of what you eat through the amniotic fluid.' },
      { heading: 'Responds to Sound & Light', body: 'Baby startles at loud noises and turns toward light. The brain is processing sensory information.' },
    ],
    momTitle: 'Glucose Test Due',
    momSections: [
      { heading: 'Glucose Tolerance Test', body: 'The gestational diabetes screening test is done between weeks 24–28. A blood test after a glucose drink.' },
      { heading: 'Braxton Hicks', body: 'Irregular, painless tightening of the uterus — practice contractions. They are normal and not labour.' },
      { heading: 'Swollen Feet', body: 'Mild swelling in feet and ankles is normal. Elevate your feet, stay hydrated, and avoid standing for long periods.' },
    ],
  },
  27: {
    heroEmoji: '🍆', size: 'Eggplant',
    babyTitle: 'Nervous System and Fat Development',
    babySections: [
      { heading: 'Nervous System Maturing', body: "Your baby's nervous system is continuing to mature. Your baby also is gaining fat, which helps the skin look smoother. This fat gain will continue into the third trimester." },
      { heading: 'Eye Development', body: 'The fetus can open its eyes and blink. Baby also has eyelashes now. The retina is developing layers that will detect light.' },
      { heading: 'Developmental Milestones', body: 'This week marks the end of the second trimester. Baby weighs about 900g and measures 36 cm from head to heel.' },
    ],
    momTitle: 'Weight Gain and Bloating',
    momSections: [
      { heading: 'Weight Gain and Bloating', body: "You're probably putting on a few pounds now and may feel bloated and constipated. This is caused by your growing baby pressing on your stomach and the effects of the hormone progesterone." },
      { heading: 'Tips for Relief', body: 'Drink plenty of water, choose high-fibre foods such as brown bread and wholewheat pasta, and eat lots of fresh fruit and vegetables.' },
      { heading: 'Sleep Position', body: 'Sleep on your left side to improve blood flow to the baby and kidneys. Use a pillow between your knees for comfort.' },
    ],
  },
  28: {
    heroEmoji: '🍆', size: 'Eggplant',
    babyTitle: 'Eyes Open & Brain Growth',
    babySections: [
      { heading: 'Eyes Opening', body: "Baby opens eyes for the first time! The eyes can detect light and dark. Shine a torch on your bump — baby may react." },
      { heading: 'Rapid Brain Development', body: 'The brain is developing grooves and folds (gyri and sulci) that increase its surface area and processing power.' },
      { heading: 'Fat Deposits', body: 'Baby is gaining fat rapidly, filling out and looking less wrinkled. This fat regulates body temperature after birth.' },
    ],
    momTitle: 'Third Trimester Begins',
    momSections: [
      { heading: 'Heartburn', body: 'The growing uterus pushes the stomach upward, causing acid reflux. Eat small meals, avoid lying down after eating.' },
      { heading: 'Shortness of Breath', body: 'The uterus is pressing on the diaphragm. This eases in the last few weeks when baby drops into the pelvis.' },
      { heading: 'Sleep on Left Side', body: 'Sleeping on your left side improves blood flow to the placenta and reduces pressure on the vena cava.' },
    ],
  },
  32: {
    heroEmoji: '🎃', size: 'Squash',
    babyTitle: 'Breathing Practice',
    babySections: [
      { heading: 'Breathing Movements', body: 'Baby is practising breathing by inhaling and exhaling amniotic fluid. This strengthens the lungs for birth.' },
      { heading: 'Fingernails Complete', body: 'Fingernails are fully formed and may need trimming soon after birth. Toenails are also growing.' },
      { heading: 'Rapid Weight Gain', body: 'Baby gains about 200g per week now. Most of the weight gain from here is fat and muscle.' },
    ],
    momTitle: 'Pelvic Pressure',
    momSections: [
      { heading: 'Frequent Urination Returns', body: "As baby grows and drops lower, pressure on the bladder increases. You'll need to urinate more frequently again." },
      { heading: 'Pelvic Pressure', body: 'Increased pressure in the pelvis and hips is normal. A maternity support belt can help relieve discomfort.' },
      { heading: 'Colostrum', body: 'Your breasts may start leaking colostrum — the first milk. This is normal and a sign your body is preparing for breastfeeding.' },
    ],
  },
  36: {
    heroEmoji: '🫑', size: 'Papaya',
    babyTitle: 'Nearly Ready',
    babySections: [
      { heading: 'Head Down Position', body: 'Most babies turn head-down (cephalic) by now in preparation for birth. Your doctor will confirm the position.' },
      { heading: 'Lungs Nearly Mature', body: 'The lungs are almost fully developed. Surfactant production is nearly complete — baby could breathe independently.' },
      { heading: 'Daily Weight Gain', body: 'Baby gains about 28g per day. Average weight is now around 2.7 kg and length is 47 cm.' },
    ],
    momTitle: 'Nesting Instinct',
    momSections: [
      { heading: 'Nesting Instinct', body: 'Many women feel a strong urge to clean, organise, and prepare the home. This is the nesting instinct — enjoy it!' },
      { heading: 'Cervix Softening', body: 'The cervix begins to soften (efface) and may start to dilate slightly. Your doctor will check this at appointments.' },
      { heading: 'Braxton Hicks Intensify', body: 'Practice contractions become stronger and more frequent. Time them — if they become regular, contact your doctor.' },
    ],
  },
  40: {
    heroEmoji: '🎯', size: 'Full term baby',
    babyTitle: 'Full Term!',
    babySections: [
      { heading: 'Ready to Meet You', body: 'Baby is fully developed and ready for life outside the womb. All organs are mature and functioning.' },
      { heading: 'Average Size', body: 'Average weight is 3.4 kg (7.5 lbs) and length is 51 cm (20 inches). Every baby is different — this is just an average.' },
      { heading: 'Position', body: 'Baby is likely head-down, engaged in the pelvis, ready for birth. The skull bones are still soft to allow passage through the birth canal.' },
    ],
    momTitle: 'Watch for Labour Signs',
    momSections: [
      { heading: 'Regular Contractions', body: 'True labour contractions come at regular intervals, get closer together, and increase in intensity. Time them with the 5-1-1 rule.' },
      { heading: 'Water Breaking', body: 'The amniotic sac may rupture — a gush or trickle of clear fluid. Go to hospital immediately if this happens.' },
      { heading: 'Bloody Show', body: 'A pink or blood-tinged mucus discharge (the mucus plug) signals that labour is near. Contact your doctor.' },
    ],
  },
};

// ── Hero images per week ──────────────────────────────────────────────────────
const HERO_IMAGES: Record<number, string> = {
  4:  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=400&fit=crop',
  8:  'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&h=400&fit=crop',
  12: 'https://images.unsplash.com/photo-1566004100631-35d015d6a491?w=600&h=400&fit=crop',
  16: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=600&h=400&fit=crop',
  20: 'https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=600&h=400&fit=crop',
  24: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&h=400&fit=crop',
  27: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=600&h=400&fit=crop',
  28: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=600&h=400&fit=crop',
  32: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=600&h=400&fit=crop',
  36: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600&h=400&fit=crop',
  40: 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=600&h=400&fit=crop',
};

function getClosestWeek(w: number): number {
  const keys = Object.keys(WEEK_CONTENT).map(Number).sort((a, b) => a - b);
  let closest = keys[0];
  for (const k of keys) { if (w >= k) closest = k; }
  return closest;
}

// ── Props ─────────────────────────────────────────────────────────────────────
interface Props {
  weeks: number;
  initialTab: 'baby' | 'mom';
  onBack: () => void;
}

// ── Component ─────────────────────────────────────────────────────────────────
export const WeeklyDetailPage: React.FC<Props> = ({ weeks, initialTab, onBack }) => {
  const [tab, setTab] = useState<'baby' | 'mom'>(initialTab);
  const [selectedWeek, setSelectedWeek] = useState(getClosestWeek(weeks));
  const weekStripRef = useRef<HTMLDivElement>(null);

  // Build a list of weeks around current week (±4)
  const allWeeks = Object.keys(WEEK_CONTENT).map(Number).sort((a, b) => a - b);
  const nearWeeks: number[] = [];
  for (let w = Math.max(1, weeks - 4); w <= Math.min(42, weeks + 4); w++) nearWeeks.push(w);

  // Scroll selected week chip into view
  useEffect(() => {
    const strip = weekStripRef.current;
    if (!strip) return;
    const chip = strip.querySelector(`[data-week="${selectedWeek}"]`) as HTMLElement | null;
    if (chip) chip.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [selectedWeek]);

  const content = WEEK_CONTENT[selectedWeek] ?? WEEK_CONTENT[getClosestWeek(selectedWeek)];
  const heroImg = HERO_IMAGES[selectedWeek] ?? HERO_IMAGES[getClosestWeek(selectedWeek)];
  const sections = tab === 'baby' ? content.babySections : content.momSections;
  const title    = tab === 'baby' ? content.babyTitle    : content.momTitle;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', paddingBottom: '100px' }}>

      {/* ── Top bar: back + Baby/Mom toggle ── */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'var(--bg)',
        padding: '14px 16px 10px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        {/* Back */}
        <button
          onClick={onBack}
          style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: 'var(--text)', padding: '4px 8px' }}
        >←</button>

        {/* Baby / Mom pill toggle */}
        <div style={{
          display: 'flex', background: '#F0E8E8', borderRadius: '50px',
          padding: '3px', gap: '2px',
        }}>
          {(['baby', 'mom'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                padding: '8px 28px', borderRadius: '50px', border: 'none',
                fontWeight: 700, fontSize: '14px', cursor: 'pointer',
                background: tab === t ? '#7B3F3F' : 'transparent',
                color: tab === t ? 'white' : '#7B3F3F',
                transition: 'all 0.2s',
                fontFamily: 'var(--app-font)',
              }}
            >
              {t === 'baby' ? 'Baby' : 'Mom'}
            </button>
          ))}
        </div>

        {/* Spacer to balance layout */}
        <div style={{ width: '40px' }} />
      </div>

      {/* ── Hero image ── */}
      <div style={{ position: 'relative', width: '100%', height: '280px', background: '#F5E8E8', overflow: 'hidden' }}>
        <img
          src={heroImg}
          alt={`Week ${selectedWeek}`}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
        />
        {/* Gradient overlay at bottom */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, height: '80px',
          background: 'linear-gradient(transparent, var(--bg))',
        }} />
        {/* Week badge */}
        <div style={{
          position: 'absolute', top: '16px', right: '16px',
          background: 'rgba(123,63,63,0.85)', color: 'white',
          padding: '4px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: 700,
        }}>
          Week {selectedWeek}
        </div>
      </div>

      {/* ── Week selector strip ── */}
      <div
        ref={weekStripRef}
        style={{
          display: 'flex', overflowX: 'auto', gap: '8px',
          padding: '16px 16px 8px',
          scrollbarWidth: 'none',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {nearWeeks.map(w => {
          const isSelected = w === selectedWeek;
          const hasContent = !!WEEK_CONTENT[w] || !!WEEK_CONTENT[getClosestWeek(w)];
          return (
            <button
              key={w}
              data-week={w}
              onClick={() => setSelectedWeek(w)}
              style={{
                flexShrink: 0,
                padding: '8px 18px', borderRadius: '50px',
                border: `1.5px solid ${isSelected ? '#7B3F3F' : '#E0D0D0'}`,
                background: isSelected ? '#7B3F3F' : 'var(--white)',
                color: isSelected ? 'white' : 'var(--text)',
                fontWeight: isSelected ? 700 : 500,
                fontSize: '13px', cursor: 'pointer',
                fontFamily: 'var(--app-font)',
                transition: 'all 0.15s',
                opacity: hasContent ? 1 : 0.5,
              }}
            >
              Week {w}
            </button>
          );
        })}
      </div>

      {/* ── Content ── */}
      <div style={{ padding: '8px 16px 0' }}>

        {/* Main title */}
        <h2 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text)', marginBottom: '12px', lineHeight: 1.3 }}>
          {title}
        </h2>

        {/* First section body shown directly (like the screenshot) */}
        {sections.length > 0 && (
          <p style={{ fontSize: '14px', color: 'var(--text)', lineHeight: 1.75, marginBottom: '20px' }}>
            {sections[0].body}
          </p>
        )}

        {/* Remaining sections as expandable subtopics */}
        {sections.slice(1).map((sec, idx) => (
          <SubtopicSection key={idx} heading={sec.heading} body={sec.body} />
        ))}

        {/* Size chip */}
        <div style={{
          marginTop: '24px', display: 'inline-flex', alignItems: 'center', gap: '8px',
          background: 'var(--pink-light)', padding: '8px 16px', borderRadius: '20px',
        }}>
          <span style={{ fontSize: '20px' }}>{content.heroEmoji}</span>
          <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--pink-dark)' }}>
            Size of a {content.size}
          </span>
        </div>

        {/* Switch tab hint */}
        <div
          onClick={() => setTab(tab === 'baby' ? 'mom' : 'baby')}
          style={{
            marginTop: '24px', padding: '14px 16px',
            background: tab === 'baby' ? 'linear-gradient(135deg, #FFF0F5, #F3E5F5)' : 'linear-gradient(135deg, #E8F5E9, #E3F2FD)',
            borderRadius: '14px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '12px',
          }}
        >
          <span style={{ fontSize: '28px' }}>{tab === 'baby' ? '🤰' : '👶'}</span>
          <div>
            <p style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text)' }}>
              See {tab === 'baby' ? 'Mom changes' : 'Baby growth'} →
            </p>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
              Week {selectedWeek} · {tab === 'baby' ? content.momTitle : content.babyTitle}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Expandable subtopic section ───────────────────────────────────────────────
const SubtopicSection: React.FC<{ heading: string; body: string }> = ({ heading, body }) => {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ marginBottom: '4px' }}>
      {/* Heading row — always visible */}
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          width: '100%', background: 'none', border: 'none', padding: '10px 0',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          cursor: 'pointer', textAlign: 'left',
          borderBottom: '1px solid #F0E8E8',
        }}
      >
        <span style={{ fontSize: '14px', fontWeight: 600, color: '#7B3F3F', fontFamily: 'var(--app-font)' }}>
          {heading}
        </span>
        <span style={{ fontSize: '16px', color: '#7B3F3F', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
          ›
        </span>
      </button>

      {/* Body — shown when expanded */}
      {open && (
        <p style={{
          fontSize: '14px', color: 'var(--text)', lineHeight: 1.75,
          padding: '10px 0 14px',
          animation: 'fadeIn 0.2s ease',
        }}>
          {body}
        </p>
      )}
    </div>
  );
};
