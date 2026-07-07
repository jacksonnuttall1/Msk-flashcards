import React, { useState, useEffect, useCallback } from "react";

function sm2(card, grade) {
  const q = [0, 2, 4, 5][grade];
  let { interval, repetitions, easeFactor } = card;
  if (q < 3) { repetitions = 0; interval = 1; }
  else {
    if (repetitions === 0) interval = 1;
    else if (repetitions === 1) interval = 6;
    else interval = Math.round(interval * easeFactor);
    repetitions += 1;
  }
  easeFactor = Math.max(1.3, easeFactor + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  return { interval, repetitions, easeFactor, nextReview: Date.now() + interval * 86400000 };
}

function freshProgress() {
  return { interval: 1, repetitions: 0, easeFactor: 2.5, nextReview: Date.now() };
}

// ═══════════════════════════════════════════════════════════════════
// CARDS
// Rules applied throughout:
// - One retrieval target per card
// - Normal values only included where they change a clinical decision
// - Every card connects to something you do differently with a patient
// ═══════════════════════════════════════════════════════════════════

const SHOULDER_BATCH = [

  // ── BONY ANATOMY ──────────────────────────────────────────────

  { id:"sh_b01", deck:"anatomy", domain:"Shoulder", subtopic:"Bony Anatomy",
    front:"Which three rotator cuff tendons attach to the greater tubercle (3)?",
    back:"• Supraspinatus, infraspinatus, teres minor\n• All on the posterolateral humeral head\n• Subscapularis is the only cuff muscle attaching to the lesser tubercle (anterior)", link:"https://www.kenhub.com/en/library/anatomy/rotator-cuff" },

  { id:"sh_b02", deck:"anatomy", domain:"Shoulder", subtopic:"Bony Anatomy",
    front:"What three structures form the coracoacromial arch (3)?",
    back:"• Acromion + coracoacromial ligament + coracoid process\n• Forms the roof of the subacromial space\n• Narrowing of this arch is the structural basis of subacromial impingement", link:"https://www.kenhub.com/en/library/anatomy/coracoacromial-arch" },

  { id:"sh_b03", deck:"anatomy", domain:"Shoulder", subtopic:"Bony Anatomy",
    front:"What three structures pass beneath the coracoacromial arch (4)?",
    back:"• Supraspinatus tendon\n• Subacromial bursa\n• Long head of biceps tendon\n• All vulnerable to compression when arch space is reduced", link:"https://www.kenhub.com/en/library/anatomy/subacromial-space" },

  { id:"sh_b04", deck:"anatomy", domain:"Shoulder", subtopic:"Bony Anatomy",
    front:"Why does a Type III (hooked) acromion increase impingement risk (3)?",
    back:"• Inferior hook projects directly into the subacromial space\n• Reduces space for supraspinatus and bursa during elevation\n• Associated with higher rates of full-thickness supraspinatus tears", link:"https://www.kenhub.com/en/library/anatomy/acromion" },

  { id:"sh_b05", deck:"anatomy", domain:"Shoulder", subtopic:"Bony Anatomy",
    front:"What is the critical zone of the supraspinatus (3)?",
    back:"• ~1cm proximal to insertion — poorest vascular supply (watershed zone)\n• Degenerative change accumulates here — highest tear prevalence site\n• Poor healing capacity → high re-tear rates after surgical repair" },

  { id:"sh_b06", deck:"anatomy", domain:"Shoulder", subtopic:"Bony Anatomy",
    front:"Why does the critical zone of supraspinatus have poor healing capacity (3)?",
    back:"• Watershed between osseous and periosteal vessels — chronically hypovascular\n• Insufficient vascular response to support normal tissue repair\n• Explains high prevalence of asymptomatic full-thickness tears in older patients" },

  { id:"sh_b07", deck:"anatomy", domain:"Shoulder", subtopic:"Bony Anatomy",
    front:"Where does the long head of biceps originate and pass through (3)?",
    back:"• Origin: supraglenoid tubercle + superior glenoid labrum\n• Passes through bicipital (intertubercular) groove between greater and lesser tubercles\n• Groove tenderness = LHB pathology; assessed with Yergason's and Speed's tests", link:"https://www.kenhub.com/en/library/anatomy/biceps-brachii-muscle" },

  // ── ROTATOR CUFF ──────────────────────────────────────────────

  { id:"sh_rc01", deck:"anatomy", domain:"Shoulder", subtopic:"Rotator Cuff",
    front:"Supraspinatus: origin, insertion, innervation (3)?",
    back:"• Origin: supraspinous fossa of scapula\n• Insertion: greater tubercle (anterosuperior aspect)\n• Innervation: suprascapular nerve (C5, C6)", link:"https://www.kenhub.com/en/library/anatomy/supraspinatus-muscle" },

  { id:"sh_rc02", deck:"anatomy", domain:"Shoulder", subtopic:"Rotator Cuff",
    front:"What is the primary action of supraspinatus in the GHJ force couple (3)?",
    back:"• Initiates glenohumeral abduction (0–60°)\n• Contributes a superior compressive force — centralises the humeral head\n• Works in force couple with deltoid throughout the full elevation arc", link:"https://www.kenhub.com/en/library/anatomy/supraspinatus-muscle" },

  { id:"sh_rc03", deck:"anatomy", domain:"Shoulder", subtopic:"Rotator Cuff",
    front:"At what arc is supraspinatus most active and at what arc is it most vulnerable to impingement (2)?",
    back:"• Most active: 0–60° — initiates abduction before deltoid dominates\n• Most vulnerable: 70–120° — compressed under coracoacromial arch (painful arc)", link:"https://www.kenhub.com/en/library/anatomy/supraspinatus-muscle" },

  { id:"sh_rc04", deck:"anatomy", domain:"Shoulder", subtopic:"Rotator Cuff",
    front:"Infraspinatus: origin, insertion, innervation (3)?",
    back:"• Origin: infraspinous fossa of scapula\n• Insertion: greater tubercle (posterior aspect)\n• Innervation: suprascapular nerve (C5, C6)", link:"https://www.kenhub.com/en/library/anatomy/infraspinatus-muscle" },

  { id:"sh_rc05", deck:"anatomy", domain:"Shoulder", subtopic:"Rotator Cuff",
    front:"What is the primary action of infraspinatus and its role in GHJ stability (3)?",
    back:"• Primary external rotator of the GHJ\n• Compresses humeral head posteriorly into glenoid\n• Key posterior stability — resists anterior translation during ER loading", link:"https://www.kenhub.com/en/library/anatomy/infraspinatus-muscle" },

  { id:"sh_rc06", deck:"anatomy", domain:"Shoulder", subtopic:"Rotator Cuff",
    front:"Subscapularis: origin, insertion, innervation (3)?",
    back:"• Origin: subscapular fossa (anterior scapula)\n• Insertion: lesser tubercle of humerus\n• Innervation: upper and lower subscapular nerves (C5, C6)", link:"https://www.kenhub.com/en/library/anatomy/subscapularis-muscle" },

  { id:"sh_rc07", deck:"anatomy", domain:"Shoulder", subtopic:"Rotator Cuff",
    front:"What is the primary action of subscapularis and how is it clinically tested (4)?",
    back:"• Primary internal rotator; anterior stabiliser of GHJ\n• Commonly injured in anterior dislocations or forced ER trauma\n• Tests: belly press, lift-off, bear hug\n• Critical for return to manual work — resisted IR and push/pull tasks", link:"https://www.kenhub.com/en/library/anatomy/subscapularis-muscle" },

  { id:"sh_rc08", deck:"anatomy", domain:"Shoulder", subtopic:"Rotator Cuff",
    front:"Teres minor: origin, insertion, innervation (3)?",
    back:"• Origin: upper two-thirds of lateral scapular border\n• Insertion: greater tubercle (inferior aspect)\n• Innervation: axillary nerve (C5, C6)", link:"https://www.kenhub.com/en/library/anatomy/teres-minor-muscle" },

  { id:"sh_rc09", deck:"anatomy", domain:"Shoulder", subtopic:"Rotator Cuff",
    front:"What happens to GHJ mechanics when the rotator cuff fails (4)?",
    back:"• Loss of inferior compressive vector\n• Unopposed deltoid superior shear → humeral head migrates superiorly\n• Secondary subacromial impingement\n• Clinical sign: shrug sign on attempted abduction", link:"https://www.kenhub.com/en/library/anatomy/rotator-cuff" },

  { id:"sh_rc10", deck:"anatomy", domain:"Shoulder", subtopic:"Rotator Cuff",
    front:"Why does suprascapular nerve compression at the suprascapular notch affect both supraspinatus and infraspinatus",
    back:"• Single nerve trunk (C5/C6) supplies both muscles before bifurcating\n• Compression at suprascapular notch affects both\n• Compression at spinoglenoid notch (distal): infraspinatus only\n• Isolated infraspinatus wasting = spinoglenoid lesion — ganglion cyst common in overhead athletes", link:"https://www.kenhub.com/en/library/anatomy/suprascapular-nerve" },

  // ── SCAPULAR MUSCLES ──────────────────────────────────────────

  { id:"sh_sc01", deck:"anatomy", domain:"Shoulder", subtopic:"Scapular Muscles",
    front:"What three muscles form the scapular upward rotation force couple (3)?",
    back:"• Upper trapezius — superior rotation vector\n• Lower trapezius — inferior medial pull and depression\n• Serratus anterior — lateral rotation vector around the thorax", link:"https://www.kenhub.com/en/library/anatomy/trapezius-muscle" },

  { id:"sh_sc02", deck:"anatomy", domain:"Shoulder", subtopic:"Scapular Muscles",
    front:"What happens to shoulder mechanics when scapular upward rotation is impaired (3)?",
    back:"• Glenoid fails to rotate upward under the elevating humerus\n• Subacromial space reduces — increases impingement risk\n• Loss of any one force couple component is sufficient to impair upward rotation", link:"https://www.kenhub.com/en/library/anatomy/trapezius-muscle" },

  { id:"sh_sc03", deck:"anatomy", domain:"Shoulder", subtopic:"Scapular Muscles",
    front:"Serratus anterior: origin, insertion, action, innervation (4)?",
    back:"• Origin: lateral ribs 1–9\n• Insertion: costal surface of medial scapular border\n• Action: protraction and upward rotation; holds medial border against thorax\n• Innervation: long thoracic nerve (C5–C7)", link:"https://www.kenhub.com/en/library/anatomy/serratus-anterior-muscle" },

  { id:"sh_sc04", deck:"anatomy", domain:"Shoulder", subtopic:"Scapular Muscles",
    front:"Long thoracic nerve palsy: presenting deformity, most visible test position, common causes, and prognosis (4)?",
    back:"• Serratus anterior paralysis → medial scapular winging\n• Winging most visible with resisted arm flexion\n• Causes: traction injury, backpack compression, post-surgical\n• Recovery: conservative over 12–24 months", link:"https://www.kenhub.com/en/library/anatomy/long-thoracic-nerve" },

  { id:"sh_sc05", deck:"anatomy", domain:"Shoulder", subtopic:"Scapular Muscles",
    front:"Lower trapezius: action and innervation (2)?",
    back:"• Action: scapular depression, upward rotation, posterior tilt\n• Innervation: spinal accessory nerve (CN XI) + C3/C4", link:"https://www.kenhub.com/en/library/anatomy/trapezius-muscle" },

  { id:"sh_sc06", deck:"anatomy", domain:"Shoulder", subtopic:"Scapular Muscles",
    front:"Why is lower trapezius consistently inhibited in shoulder pain and what is the consequence (4)?",
    back:"• Pain inhibition preferentially suppresses lower trap — upper trap compensates\n• Results in anterior tipping and reduced upward rotation\n• Increases subacromial impingement load\n• Rehab target: prone Y, low row with external rotation" },

  // ── CAPSULE & LIGAMENTS ───────────────────────────────────────

  { id:"sh_cl01", deck:"anatomy", domain:"Shoulder", subtopic:"Capsule & Ligaments",
    front:"What position does the IGHL anterior band primarily restrain and why is this clinically important (4)?",
    back:"• Restrains anterior translation at 90° ABD + ER (apprehension position)\n• Primary structure injured in anterior dislocation\n• Avulsion from glenoid rim = Bankart lesion\n• Surgical Bankart repair restores IGHL anterior band integrity" },

  { id:"sh_cl02", deck:"anatomy", domain:"Shoulder", subtopic:"Capsule & Ligaments",
    front:"Rotator interval: anatomy, bridging structures, effect of contracture, and most sensitive clinical marker",
    back:"• Gap between supraspinatus (superior) and subscapularis (inferior)\n• Bridged by coracohumeral ligament and SGHL\n• Contracture restricts ER and flexion — primary mechanism of adhesive capsulitis\n• Loss of ER is the most sensitive marker of capsular contracture" },

  { id:"sh_cl03", deck:"anatomy", domain:"Shoulder", subtopic:"Capsule & Ligaments",
    front:"Why is the close-packed position of the GHJ the apprehension position for anterior instability (4)?",
    back:"• Close-packed = full ABD + full ER — maximum capsular and ligamentous tension\n• IGHL anterior band is at maximum stretch in this position\n• Anterior instability most provoked here\n• Post-op: placing capsular repair in this position risks over-tightening → ER loss" },

  { id:"sh_cl04", deck:"anatomy", domain:"Shoulder", subtopic:"Capsule & Ligaments",
    front:"Bankart lesion: definition, mechanism, functional consequence, and surgical management (4)?",
    back:"• Anteroinferior labral avulsion from the glenoid rim\n• Occurs with anterior GHJ dislocation\n• Disrupts primary anterior static restraint\n• Arthroscopic Bankart repair reattaches labrum to restore bumper function" },

  { id:"sh_cl05", deck:"anatomy", domain:"Shoulder", subtopic:"Capsule & Ligaments",
    front:"What is a Hill-Sachs lesion and when does it become the primary surgical consideration (3)?",
    back:"• Compression fracture of posterolateral humeral head — impacts glenoid rim during dislocation\n• Engaging Hill-Sachs: engages glenoid rim in functional positions → recurrent instability\n• Engaging lesion = Latarjet procedure preferred over Bankart repair alone" },

  // ── FUNCTIONAL MECHANICS ──────────────────────────────────────

  { id:"sh_fm01", deck:"anatomy", domain:"Shoulder", subtopic:"Functional Mechanics",
    front:"What is the normal scapulohumeral rhythm ratio (3)?",
    back:"• 2:1 — 2° GHJ motion for every 1° scapulothoracic motion\n• Setting phase (0–30°): predominantly GHJ motion\n• Beyond 30°: consistent 2:1 throughout elevation" },

  { id:"sh_fm02", deck:"anatomy", domain:"Shoulder", subtopic:"Functional Mechanics",
    front:"What accessory GHJ motion is required for full shoulder flexion and what happens when it is restricted (3)?",
    back:"• Posterior and inferior humeral head glide as arm flexes\n• Restriction → anterior-superior migration → subacromial compression\n• PA GHJ mobilisation directly targets this mechanism" },

  { id:"sh_fm03", deck:"anatomy", domain:"Shoulder", subtopic:"Functional Mechanics",
    front:"Posterior GHJ capsule tightness: effect on mechanics, consequence in throwers, clinical test, and management (4)?",
    back:"• Tight posterior capsule → anterior-superior humeral head translation during elevation\n• Reduces subacromial space at mid-arc\n• Contributes to internal impingement and GIRD in overhead athletes\n• Treatment: sleeper stretch and cross-body horizontal adduction" },

  { id:"sh_fm04", deck:"anatomy", domain:"Shoulder", subtopic:"Functional Mechanics",
    front:"GIRD: mechanism, clinical significance, assessment, and management (4)?",
    back:"• Glenohumeral internal rotation deficit\n• Caused by posterior capsule + posterior cuff contracture from repetitive throwing\n• Clinically significant: >20° side-to-side difference\n• Risk factor for SLAP tears and labral pathology in overhead athletes" },

  { id:"sh_fm05", deck:"anatomy", domain:"Shoulder", subtopic:"Functional Mechanics",
    front:"What are three clinical consequences of increased thoracic kyphosis on shoulder function (4)?",
    back:"• Anterior scapular tipping and increased scapular IR\n• Reduces subacromial space\n• Impairs length-tension of lower trap and serratus anterior\n• Address T-spine mobility before GHJ in shoulder impingement rehab" },

  // ── ACJ, SCJ & BURSA ──────────────────────────────────────────

  { id:"sh_acj01", deck:"anatomy", domain:"Shoulder", subtopic:"ACJ & SCJ",
    front:"Which ligament group determines Rockwood classification and the surgical threshold for ACJ injuries (4)?",
    back:"• Coracoclavicular ligaments (trapezoid + conoid) resist superior clavicular displacement\n• Grade I–II: CC intact → conservative\n• Grade III: CC torn → controversial; surgical in high-demand overhead athletes\n• Grade IV–VI: surgical" },

  { id:"sh_acj02", deck:"anatomy", domain:"Shoulder", subtopic:"ACJ & SCJ",
    front:"Why is posterior SCJ dislocation a medical emergency (3)?",
    back:"• Clavicle displaces posterior to sternum — risks trachea, oesophagus, great vessels, brachial plexus\n• Can cause airway obstruction or major vascular injury\n• Requires urgent CT angiogram and cardiothoracic surgical consultation" },

  { id:"sh_bu01", deck:"anatomy", domain:"Shoulder", subtopic:"Bursa",
    front:"What does subacromial bursal communication with the GHJ on imaging indicate (3)?",
    back:"• Normal: bursa and GHJ do not communicate\n• Communication on MRI arthrogram or ultrasound = full-thickness rotator cuff tear\n• Diagnostic criterion: fluid passes from GHJ through tear into bursa" },
];

const ELBOW_BATCH = [

  // ── BONY ANATOMY ──────────────────────────────────────────────

  { id:"el_b01", deck:"anatomy", domain:"Elbow", subtopic:"Bony Anatomy",
    front:"Why is elbow effusion visible posteriorly on examination (3)?",
    back:"• All elbow articulations share one joint capsule\n• Posterior recess (olecranon fossa) is path of least resistance\n• Bilateral posterior fullness — visible and palpable at 90° elbow flexion", link:"https://www.kenhub.com/en/library/anatomy/humerus" },

  { id:"el_b02", deck:"anatomy", domain:"Elbow", subtopic:"Bony Anatomy",
    front:"Cubitus valgus: consequence on ulnar nerve, condition caused, common origin, and assessment (4)?",
    back:"• Increased valgus → increased ulnar nerve stretch through flexion arc\n• Chronic stretch → tardy ulnar nerve palsy — progressive deficit years after initial injury\n• Common sequela of childhood lateral condyle fracture\n• Assess carrying angle in all progressive ulnar nerve deficit presentations", link:"https://www.kenhub.com/en/library/anatomy/ulnar-nerve" },

  { id:"el_b03", deck:"anatomy", domain:"Elbow", subtopic:"Bony Anatomy",
    front:"Where does the ulnar nerve pass at the elbow and what makes it vulnerable to compression (3)?",
    back:"• Passes posterior to medial epicondyle in the cubital tunnel\n• Tunnel volume decreases ~55% from extension to full flexion\n• Maximum tension at full flexion — nerve elongates ~5mm through this arc", link:"https://www.kenhub.com/en/library/anatomy/radial-nerve" },

  { id:"el_b04", deck:"anatomy", domain:"Elbow", subtopic:"Bony Anatomy",
    front:"Cubital tunnel syndrome worsening with flexion: mechanism, symptoms explained, key diagnostic test, and management",
    back:"• Full flexion = maximum ulnar nerve tension + minimum tunnel volume\n• Explains: symptoms with phone use, sleeping with elbow bent, repetitive flexion work\n• Elbow flexion test: sustained full flexion >60s reproduces symptoms (Sn 0.75, Sp 0.99)\n• Management: elbow extension splint at night, avoid sustained flexion postures" },

  { id:"el_b05", deck:"anatomy", domain:"Elbow", subtopic:"Bony Anatomy",
    front:"Which fracture puts the radial nerve at risk and what is the clinical deficit (4)?",
    back:"• Holstein-Lewis fracture (distal third humeral shaft)\n• Radial nerve spirals in radial groove at this level\n• Deficit: wrist drop (wrist + finger extension loss) + dorsal hand sensory loss\n• Always assess wrist/finger extension and first webspace sensation after humeral shaft fracture", link:"https://www.kenhub.com/en/library/anatomy/radial-nerve" },

  { id:"el_b06", deck:"anatomy", domain:"Elbow", subtopic:"Bony Anatomy",
    front:"What is posterior interosseous nerve syndrome and how does it differ from lateral epicondylalgia (4)?",
    back:"• PIN compressed at arcade of Frohse (proximal supinator edge)\n• Presentation: lateral elbow pain + finger/wrist extension weakness\n• Key differentiator: motor weakness distinguishes it from lateral epicondylalgia (pure pain, no deficit)\n• Surgical decompression if conservative management fails at 3–6 months", link:"https://www.kenhub.com/en/library/anatomy/posterior-interosseous-nerve" },

  // ── MUSCLES ───────────────────────────────────────────────────

  { id:"el_m01", deck:"anatomy", domain:"Elbow", subtopic:"Muscles",
    front:"Biceps brachii: origin, insertion, innervation (3)?",
    back:"• Long head: supraglenoid tubercle | Short head: coracoid process\n• Insertion: radial tuberosity and bicipital aponeurosis\n• Innervation: musculocutaneous nerve (C5, C6)", link:"https://www.kenhub.com/en/library/anatomy/biceps-brachii-muscle" },

  { id:"el_m02", deck:"anatomy", domain:"Elbow", subtopic:"Muscles",
    front:"Why is biceps most efficient as a supinator at 90° elbow flexion (3)?",
    back:"• Moment arm for supination is greatest at 90° flexion\n• Below and above 90°: mechanical advantage reduces significantly\n• Explains why distal biceps rupture causes greater supination loss than flexion loss", link:"https://www.kenhub.com/en/library/anatomy/brachialis-muscle" },

  { id:"el_m03", deck:"anatomy", domain:"Elbow", subtopic:"Muscles",
    front:"Distal biceps rupture: why supination > flexion loss, degree of deficit, hook test, and urgency",
    back:"• Biceps = most powerful supinator — greater mechanical advantage than supinator muscle alone\n• Brachialis (unaffected pure flexor) preserves ~80% of flexion strength\n• Supination strength loss ~40–50%\n• Surgical repair recommended in active patients to restore supination capacity", link:"https://www.kenhub.com/en/library/anatomy/biceps-brachii-muscle" },

  { id:"el_m04", deck:"anatomy", domain:"Elbow", subtopic:"Muscles",
    front:"Why is brachialis the workhorse elbow flexor compared to biceps (4)?",
    back:"• Pure elbow flexor — not affected by forearm rotation position\n• Biceps efficiency drops significantly in pronation; brachialis remains constant\n• Provides consistent flexion force regardless of forearm position\n• Origin: anterior distal humerus | Insertion: coronoid process + ulnar tuberosity", link:"https://www.kenhub.com/en/library/anatomy/triceps-brachii-muscle" },

  { id:"el_m05", deck:"anatomy", domain:"Elbow", subtopic:"Muscles",
    front:"Why is ECRB the most implicated muscle in lateral epicondylalgia (4)?",
    back:"• Origin at lateral epicondyle — highest tensile load in pronation + wrist flexion (power grip)\n• Sits against sharp lateral condylar edge → repetitive microtrauma\n• Histology: angiofibroblastic hyperplasia — not true inflammation\n• Most loaded in the position of greatest occupational use", link:"https://www.kenhub.com/en/library/anatomy/common-extensor-tendon" },

  { id:"el_m06", deck:"anatomy", domain:"Elbow", subtopic:"Muscles",
    front:"How does wrist position affect ECRB load and how does this inform early lateral epicondylalgia management (4)?",
    back:"• Wrist flexion + forearm pronation = maximum ECRB tensile load\n• Power grip with elbow extended + pronated = highest provocative combination\n• Early management: avoid this position; wrist extension splint reduces load acutely\n• Gradually reintroduce provocative positions as tendon capacity builds" },

  { id:"el_m07", deck:"anatomy", domain:"Elbow", subtopic:"Muscles",
    front:"How do you differentiate medial epicondylalgia from UCL injury on clinical examination (3)?",
    back:"• Medial epicondylalgia: tenderness at/just distal to epicondyle; reproduced by resisted wrist flexion + pronation\n• UCL injury: tenderness ~2cm distal to epicondyle over ligament; reproduced by valgus stress test\n• UCL is deep to CFO — both can coexist in throwing athletes" },

  { id:"el_m08", deck:"anatomy", domain:"Elbow", subtopic:"Muscles",
    front:"Triceps brachii: three heads, origins, and the clinical significance of the long head (4)?",
    back:"• Long head: infraglenoid tubercle — only head crossing GHJ (extends + adducts shoulder)\n• Medial head: posterior humerus below radial groove\n• Lateral head: posterior humerus above radial groove\n• All insert: olecranon | Innervation: radial nerve (C6–C8)" },

  // ── LIGAMENTS ─────────────────────────────────────────────────

  { id:"el_l01", deck:"anatomy", domain:"Elbow", subtopic:"Ligaments",
    front:"Which UCL band is the primary valgus stabiliser and at what arc is it most taut (3)?",
    back:"• Anterior band of the UCL\n• Most taut: 30–120° flexion\n• At full extension: posterior capsule contributes more — UCL anterior band less loaded", link:"https://www.kenhub.com/en/library/anatomy/ulnar-collateral-ligament-of-the-elbow-joint" },

  { id:"el_l02", deck:"anatomy", domain:"Elbow", subtopic:"Ligaments",
    front:"Why must valgus stress testing for UCL laxity be performed at 25–30° flexion (3)?",
    back:"• At full extension: posterior capsule is primary valgus restraint — masks UCL laxity\n• At 25–30° flexion: capsule unlocks, UCL anterior band isolated\n• Testing at 0° can produce false negative for UCL injury", link:"https://www.kenhub.com/en/library/anatomy/lateral-collateral-ligament-of-the-elbow" },

  { id:"el_l03", deck:"anatomy", domain:"Elbow", subtopic:"Ligaments",
    front:"Why does the UCL undergo valgus overload in throwing (4)?",
    back:"• Late cocking and early acceleration: valgus torque up to 64 Nm\n• UCL tensile strength only ~33 Nm — load exceeds capacity with each throw\n• CFO muscular protection compensates when UCL is insufficient\n• UCL insufficiency → CFO overload → medial elbow pain from both structures" },

  { id:"el_l04", deck:"anatomy", domain:"Elbow", subtopic:"Ligaments",
    front:"What instability does LUCL injury produce and how is it tested (3)?",
    back:"• LUCL injury → posterolateral rotatory instability (PLRI)\n• Mechanism: varus + axial load (FOOSH, elbow dislocation)\n• Lateral pivot shift test: apprehension with supination + valgus + axial load" },

  { id:"el_l05", deck:"anatomy", domain:"Elbow", subtopic:"Ligaments",
    front:"Pulled elbow and what is the reduction technique: annular ligament slips over, mechanism, reduction, diagnosis is clinical; x-ray is (4)?",
    back:"• Annular ligament slips over radial head — children usually <6 years\n• Mechanism: sudden axial traction on extended, pronated forearm\n• Reduction: forced supination with elbow extension — felt as a click\n• Diagnosis is clinical; X-ray is normal" },
];

const WRIST_HAND_BATCH = [

  // ── BONY ANATOMY ──────────────────────────────────────────────

  { id:"wh_b01", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Bony Anatomy",
    front:"Name the eight carpal bones and their two rows. (3)?",
    back:"• Proximal row (radial→ulnar): scaphoid, lunate, triquetrum, pisiform\n• Distal row (radial→ulnar): trapezium, trapezoid, capitate, hamate\n• Proximal row: no direct muscle attachments — controlled entirely by ligaments", link:"https://www.kenhub.com/en/library/anatomy/carpal-bones" },

  { id:"wh_b02", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Bony Anatomy",
    front:"Why is the proximal carpal row called an intercalated segment (3)?",
    back:"• No direct muscle attachments — ligament-controlled entirely\n• Forces from radius above and distal row below pass through ligamentous control only\n• Ligament injury → uncontrolled carpal collapse into DISI or VISI", link:"https://www.kenhub.com/en/library/anatomy/scaphoid-bone" },

  { id:"wh_b03", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Bony Anatomy",
    front:"Why is a proximal pole scaphoid fracture more dangerous than a distal pole fracture (4)?",
    back:"• Blood supply enters distally — proximal pole is most distal from supply\n• Proximal fracture interrupts retrograde flow → AVN risk ~30–40%\n• AVN → non-union → SNAC wrist collapse\n• Surgical fixation recommended for proximal pole fractures", link:"https://www.kenhub.com/en/library/anatomy/lunate-bone" },

  { id:"wh_b04", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Bony Anatomy",
    front:"What are the two clinically important features of the hamate (3)?",
    back:"• Hook of hamate: forms lateral wall of Guyon's canal — ulnar nerve compression site\n• Hook fracture: cyclists, golfers, racquet/bat sports from hypothenar impact on equipment\n• Suspect when ulnar wrist pain + hypothenar tenderness after equipment contact" },

  { id:"wh_b05", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Bony Anatomy",
    front:"What makes the talus unique and why does this matter clinically (4)?",
    back:"• No muscular attachments — only bone in the body with this feature\n• Blood supply through ligamentous attachments and limited periosteum\n• Talar neck fractures → high AVN risk\n• Displaced fractures = surgical emergency" },

  { id:"wh_b06", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Bony Anatomy",
    front:"What is the DRUJ, what motion does it enable, and what is its primary stabiliser (4)?",
    back:"• Articulation between ulnar head and sigmoid notch of radius\n• Enables forearm supination and pronation\n• Primary stabiliser: TFCC\n• Instability: piano key sign — ulnar head springs dorsally on compression" },

  // ── CARPAL LIGAMENTS ──────────────────────────────────────────

  { id:"wh_cl01", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Carpal Ligaments",
    front:"What does the TFCC stabilise (3)?",
    back:"• Stabilises the DRUJ\n• Transmits ~20% axial load from carpus to ulna\n• Primary soft tissue restraint against DRUJ dorsal and volar instability" },

  { id:"wh_cl02", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Carpal Ligaments",
    front:"Why does TFCC vascularity determine whether a tear can be repaired (3)?",
    back:"• Central disc: avascular — no healing potential → debridement only\n• Peripheral TFCC: vascularised → surgical repair is possible\n• Central vs peripheral location on MRI = key management decision point" },

  { id:"wh_cl03", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Carpal Ligaments",
    front:"What instability pattern does scapholunate ligament injury produce and how is it identified on X-ray (4)?",
    back:"• SL injury → scaphoid flexes, lunate extends → DISI\n• Lateral X-ray: lunate tilts dorsal; SL angle >60° (normal <60°)\n• Watson's test assesses SL integrity\n• Chronic SL instability → SLAC wrist arthritis" },

  { id:"wh_cl04", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Carpal Ligaments",
    front:"The clinical consequence of ulnar positive variance: ulna longer than radius →, predisposes to, measured on pa x-ray in, treatment (4)?",
    back:"• Ulna longer than radius → increased TFCC and ulnocarpal joint load\n• Predisposes to: TFCC central tears and ulnocarpal impaction syndrome\n• Measured on PA X-ray in neutral rotation\n• Treatment: ulnar shortening osteotomy for symptomatic positive variance" },

  // ── NERVE ANATOMY ─────────────────────────────────────────────

  { id:"wh_n01", deck:"clinical", domain:"Clinical Pearls", subtopic:"Nerve Anatomy",
    front:"Why does wrist position explain CTS nocturnal symptoms (3)?",
    back:"• Carpal tunnel pressure rises sharply with wrist flexion\n• Wrist flexes during sleep → sustained median nerve ischaemia → nocturnal paraesthesia waking patient\n• Management: neutral wrist splint at night reduces tunnel pressure", link:"https://www.kenhub.com/en/library/anatomy/median-nerve" },

  { id:"wh_n02", deck:"clinical", domain:"Clinical Pearls", subtopic:"Nerve Anatomy",
    front:"Why does Phalen's test reproduce CTS symptoms (3)?",
    back:"• Full wrist flexion for 60s maximally increases carpal tunnel pressure\n• Reproduces median nerve ischaemia that causes the patient's symptoms\n• Same mechanism as nocturnal symptoms from sleeping in wrist flexion", link:"https://www.kenhub.com/en/library/anatomy/median-nerve" },

  { id:"wh_n03", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Nerve Anatomy",
    front:"What are the three zones of Guyon's canal and what deficit does compression in each produce",
    back:"• Zone I (proximal to bifurcation): motor + sensory deficit\n• Zone II (deep motor branch): pure motor — intrinsic wasting, no sensory loss\n• Zone III (superficial branch): pure sensory — little and ulnar ring finger\n• Cyclist's palsy: Zone II from handlebar pressure over hamate", link:"https://www.kenhub.com/en/library/anatomy/ulnar-nerve" },

  { id:"wh_n04", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Nerve Anatomy",
    front:"The ulnar paradox and why is it clinically important: high ulnar lesion (elbow) →, high, low, more clawing = more (4)?",
    back:"• High ulnar lesion (elbow) → LESS claw than low lesion (wrist)\n• High: FDP to ring + little also denervated → less IP flexion pull → less claw\n• Low: FDP intact → strong IP flexion + no intrinsics → more claw\n• More clawing = more distal lesion — use this to localise the level of injury", link:"https://www.kenhub.com/en/library/anatomy/radial-nerve" },

  { id:"wh_n05", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Nerve Anatomy",
    front:"What is Froment's sign and what does it localise (3)?",
    back:"• Pinch paper between thumb and index — examiner pulls paper away\n• Positive: thumb IP flexes (FPL recruits instead of adductor pollicis)\n• Localises: adductor pollicis weakness → ulnar nerve deep branch palsy" },

  { id:"wh_n06", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Nerve Anatomy",
    front:"AIN syndrome and how does it differ from CTS: ain, ain syndrome, no sensory loss, causes (4)?",
    back:"• AIN: pure motor branch of median nerve in proximal forearm\n• AIN syndrome: loss of thumb IP + index DIP flexion — cannot make OK sign\n• No sensory loss — this distinguishes it from CTS\n• Causes: compression, neuritis, fascicular entrapment in proximal forearm" },

  { id:"wh_n07", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Nerve Anatomy",
    front:"How do you differentiate Wartenberg's syndrome from de Quervain's (3)?",
    back:"• Wartenberg's: superficial radial nerve compression → dorsal radial hand paraesthesia, no motor deficit\n• De Quervain's: 1st compartment stenosis → mechanical pain at radial styloid, positive Finkelstein's\n• Key: Wartenberg's = sensory symptoms; de Quervain's = mechanical pain with provocation" },

  // ── EXTRINSIC FLEXORS ─────────────────────────────────────────

  { id:"wh_ef01", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Extrinsic Flexors",
    front:"What is the key anatomical difference between FDS and FDP insertion (3)?",
    back:"• FDS: inserts into middle phalanx → flexes PIP joint\n• FDP: passes through FDS split, inserts into distal phalanx → flexes DIP joint\n• FDS test: hold adjacent fingers in extension — isolates FDS in that finger" },

  { id:"wh_ef02", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Extrinsic Flexors",
    front:"What is jersey finger and which finger is most commonly affected (4)?",
    back:"• FDP avulsion from distal phalanx — loss of active DIP flexion\n• Ring finger most commonly affected\n• Mechanism: forced DIP extension during active flexion (grabbing a jersey)\n• Surgical reattachment required" },

  { id:"wh_ef03", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Extrinsic Flexors",
    front:"Why does Zone II have the worst prognosis for flexor tendon repair (4)?",
    back:"• Both FDS and FDP run in a tight fibro-osseous sheath here\n• Adhesion formation is highest in this zone post-repair\n• Requires early controlled active motion protocol to prevent adhesions\n• Zone II = 'no man's land' — A1 pulley to FDS insertion" },

  { id:"wh_ef04", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Extrinsic Flexors",
    front:"Why are the A2 and A4 pulleys the most critical for flexor tendon function (3)?",
    back:"• A2 (proximal phalanx) and A4 (middle phalanx) prevent bowstringing during active flexion\n• A2 loss → significant bowstringing and grip weakness\n• Must be preserved or reconstructed in flexor tendon surgery and post-repair rehab" },

  // ── EXTRINSIC EXTENSORS ───────────────────────────────────────

  { id:"wh_ee01", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Extrinsic Extensors",
    front:"What is de Quervain's tenosynovitis and what anatomical structure is involved",
    back:"• Stenosis of the 1st dorsal extensor compartment sheath at the radial styloid\n• Contains APL (abductor pollicis longus) and EPB (extensor pollicis brevis)\n• Finkelstein's test: wrist ulnar deviation with thumb in palm → reproduces pain\n• Common in new mothers from repetitive infant lifting with radially deviated wrist" },

  { id:"wh_ee02", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Extrinsic Extensors",
    front:"Intersection syndrome differ anatomically from de Quervain's: intersection, pain and crepitus at, de quervain's, palpation location distinguishes them when (4)?",
    back:"• Intersection: 1st and 2nd compartment tendons cross ~4–8cm proximal to radial styloid\n• Pain and crepitus at this crossover point — more proximal than de Quervain's\n• De Quervain's: pain at radial styloid level — more distal\n• Palpation location distinguishes them when Finkelstein's is positive in both" },

  { id:"wh_ee03", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Extrinsic Extensors",
    front:"Why does EPL rupture occur after distal radius fractures and when does it typically present (4)?",
    back:"• EPL turns sharply around Lister's tubercle — tight anatomical point\n• Fracture haematoma → compartment pressure → EPL ischaemia\n• Rupture: 4–12 weeks post-fracture — even after minor DRF\n• Sudden loss of thumb IP extension post-DRF → EIP surgical transfer required" },

  { id:"wh_ee04", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Extrinsic Extensors",
    front:"What injury affects the ECU subsheath in rotational sport and how does it present (4)?",
    back:"• ECU subsheath tears from forced forearm supination + wrist ulnar deviation\n• Common in tennis backhand, golf, cricket batting\n• Presents as ulnar wrist pain with ECU snapping or subluxation\n• Dynamic USS during provocation confirms ECU subluxation" },

  // ── INTRINSIC MUSCLES ─────────────────────────────────────────

  { id:"wh_i01", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Intrinsic Muscles",
    front:"Why is APB the key median nerve motor test rather than FPB (3)?",
    back:"• APB: purely median nerve innervation — no dual supply\n• FPB has dual innervation (median + ulnar) — unreliable for localisation\n• APB wasting = isolated median nerve deficit without ambiguity" },

  { id:"wh_i02", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Intrinsic Muscles",
    front:"What three motions combine to produce thumb opposition (3)?",
    back:"• Abduction + flexion + medial rotation at the 1st CMC joint\n• Primary: opponens pollicis; also APB and FPB superficial head\n• Loss of opposition = inability to perform pinch grip — significant functional disability" },

  { id:"wh_i03", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Intrinsic Muscles",
    front:"What posture does loss of intrinsic hand muscles produce (3)?",
    back:"• Intrinsic minus: MCP hyperextension + IP flexion = claw hand\n• Ring + little only: ulnar nerve lesion (1st and 2nd lumbricals are median nerve)\n• All fingers: combined median + ulnar nerve injury" },

  { id:"wh_i04", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Intrinsic Muscles",
    front:"Why is the first dorsal interosseous the key ulnar nerve motor test (3)?",
    back:"• Purely ulnar nerve innervation — no dual supply\n• Wasting visible and palpable in first webspace\n• Combined with Froment's sign = strong clinical evidence of ulnar nerve lesion" },

  // ── FUNCTIONAL MECHANICS ──────────────────────────────────────

  { id:"wh_fm01", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Functional Mechanics",
    front:"At what wrist position is grip strength maximum and why (4)?",
    back:"• Maximum grip: 20–30° extension + slight ulnar deviation\n• Extension pre-tensions extrinsic finger flexors to optimal length-tension\n• Wrist flexion → active insufficiency of flexors → grip falls significantly\n• Wrist extension splint for CTS reduces flexor load AND improves grip capacity" },

  { id:"wh_fm02", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Functional Mechanics",
    front:"What is Dupuytren's contracture and what anatomy underlies it (4)?",
    back:"• Fibrosis of the palmar fascia forming contractile cords\n• Cords tether flexor sheaths and phalanges → progressive MCP then PIP flexion contracture\n• Ring finger most commonly affected\n• Needle fasciotomy or surgical release severs the cord, restoring extension" },

  // ── THUMB ─────────────────────────────────────────────────────

  { id:"wh_t01", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Thumb",
    front:"What ligament is injured in skier's thumb and what is the mechanism (3)?",
    back:"• UCL of the thumb MCP joint\n• Mechanism: forced radial deviation (valgus stress) — pole plant fall or catching a ball\n• Acute = skier's thumb; chronic attenuation = gamekeeper's thumb" },

  { id:"wh_t02", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Thumb",
    front:"What is a Stener lesion and why does it require surgery (4)?",
    back:"• UCL tears completely and folds proximal to the adductor aponeurosis\n• Aponeurosis lies between torn ends — prevents reapposition and healing\n• Cannot heal conservatively\n• Detected on USS or MRI; surgical repair required" },

  { id:"wh_t03", deck:"anatomy", domain:"Wrist & Hand", subtopic:"Thumb",
    front:"The 1st CMC joint predisposed to osteoarthritis: saddle joint, high repetitive load during pinch, most common hand oa in, grind test (4)?",
    back:"• Saddle joint — high mobility in all planes for opposition\n• High repetitive load during pinch and grip\n• Most common hand OA in women >50 (shallow anatomy + hormonal ligament laxity)\n• Grind test: axial compression + rotation → pain/crepitus (Sn 0.53, Sp 0.80)" },
];

const HIP_BATCH = [

  // ── BONY ANATOMY ──────────────────────────────────────────────

  { id:"hip_b01", deck:"anatomy", domain:"Hip", subtopic:"Bony Anatomy",
    front:"What is the angle of inclination of the femoral neck and what are the clinical consequences of abnormal values",
    back:"• Normal: ~126° (angle between femoral neck and shaft in coronal plane)\n• Coxa valga (>135°): increased hip adduction moment → increased lateral hip loading\n• Coxa vara (<120°): increased compressive load on femoral neck → stress fracture risk\n• Affects Q-angle and lower limb biomechanics throughout the kinetic chain", link:"https://www.kenhub.com/en/library/anatomy/femur" },

  { id:"hip_b02", deck:"anatomy", domain:"Hip", subtopic:"Bony Anatomy",
    front:"What is femoral anteversion and what are the clinical consequences of increased anteversion (4)?",
    back:"• Angle of femoral neck anterior to femoral condyles in transverse plane\n• Normal: 10–15° in adults\n• Increased anteversion: femur rotates internally to seat head in acetabulum\n• Clinical: in-toeing gait, increased hip IR range, reduced ER, elevated ACL and PFJ injury risk", link:"https://www.kenhub.com/en/library/anatomy/femur" },

  { id:"hip_b03", deck:"anatomy", domain:"Hip", subtopic:"Bony Anatomy",
    front:"What is the acetabular labrum and what is its functional role (5)?",
    back:"• Fibrocartilaginous ring deepening the acetabulum\n• Increases joint congruency and stability\n• Fluid pressurisation — distributes load across articular cartilage\n• Proprioceptive function\n• Tears most common anterosuperior — associated with cam FAI impingement", link:"https://www.kenhub.com/en/library/anatomy/acetabular-labrum" },

  { id:"hip_b04", deck:"anatomy", domain:"Hip", subtopic:"Bony Anatomy",
    front:"What bony landmark is the origin of the rectus femoris and why is it clinically relevant (4)?",
    back:"• Anterior inferior iliac spine (AIIS)\n• Rectus femoris avulsion fractures occur here in adolescent athletes\n• AIIS impingement: hypertrophied AIIS can impinge on rectus femoris in hip flexion — subspine impingement\n• Palpable landmark for hip flexor tendinopathy assessment", link:"https://www.kenhub.com/en/library/anatomy/ilium" },

  { id:"hip_b05", deck:"anatomy", domain:"Hip", subtopic:"Bony Anatomy",
    front:"What structures attach to the greater trochanter and why is this clinically significant (4)?",
    back:"• Gluteus medius and minimus attach to the lateral and anterior facets\n• Piriformis, obturator internus, gemelli attach posterosuperiorly\n• Greater trochanteric pain syndrome: gluteus medius/minimus tendinopathy at this attachment\n• Trochanteric bursa sits between gluteus maximus and greater trochanter — secondary to tendinopathy", link:"https://www.kenhub.com/en/library/anatomy/greater-trochanter" },

  // ── CAPSULE & LIGAMENTS ───────────────────────────────────────

  { id:"hip_cl01", deck:"anatomy", domain:"Hip", subtopic:"Capsule & Ligaments",
    front:"The iliofemoral ligament and what motion does it limit: y-ligament of bigelow, limits hip extension and external, taut in standing, slackened in flexion (4)?",
    back:"• Y-ligament of Bigelow — anterior hip capsule, strongest ligament in the body\n• Limits hip extension and external rotation\n• Taut in standing — provides passive stability in upright posture\n• Slackened in flexion — hip most unstable in flexion + IR + adduction (dislocation position)" },

  { id:"hip_cl02", deck:"anatomy", domain:"Hip", subtopic:"Capsule & Ligaments",
    front:"What is the close-packed position of the hip and what is its clinical relevance",
    back:"• Full extension + internal rotation + slight abduction\n• Maximum ligamentous tension — most stable position\n• Open-packed (resting): 30° flexion + 30° ABD + slight ER\n• Post hip arthroplasty: avoid flexion + IR + adduction (dislocation risk) — opposite of close-packed" },

  { id:"hip_cl03", deck:"clinical", domain:"Clinical Pearls", subtopic:"Capsule & Ligaments",
    front:"What is FAI cam morphology and what does it damage (5)?",
    back:"• Aspherical femoral head — excess bone at head-neck junction\n• Alpha angle >55° on lateral X-ray\n• Cam lesion impinges anterosuperior acetabular rim in flexion + IR\n• Damages: anterosuperior labrum first, then adjacent articular cartilage\n• Most common in young athletic males" },

  { id:"hip_cl04", deck:"clinical", domain:"Clinical Pearls", subtopic:"Capsule & Ligaments",
    front:"What is FAI pincer morphology and how does it differ from cam (4)?",
    back:"• Acetabular overcoverage — rim extends too far over femoral head\n• Linear labral compression around rim — circumferential labral damage\n• More common in active middle-aged females\n• Often coexists with cam (mixed morphology) — most common presentation in clinic" },

  // ── MUSCLES ───────────────────────────────────────────────────

  { id:"hip_m01", deck:"anatomy", domain:"Hip", subtopic:"Muscles",
    front:"Gluteus maximus: origin, insertion, action, innervation (4)?",
    back:"• Origin: posterior ilium, sacrum, coccyx, sacrotuberous ligament\n• Insertion: gluteal tuberosity of femur + iliotibial band\n• Action: hip extension, external rotation; upper fibres = abduction\n• Innervation: inferior gluteal nerve (L5, S1, S2)", link:"https://www.kenhub.com/en/library/anatomy/gluteus-maximus-muscle" },

  { id:"hip_m02", deck:"anatomy", domain:"Hip", subtopic:"Muscles",
    front:"Why is gluteus maximus the primary dynamic stabiliser of the SIJ (4)?",
    back:"• Attaches to sacrotuberous ligament — compresses SIJ via force closure mechanism\n• Contraction increases SIJ compression and stiffness\n• Inhibited in chronic LBP and SIJ dysfunction\n• Rehabilitation target: heavy loaded hip extension (deadlift, hip thrust) drives SIJ stability", link:"https://www.kenhub.com/en/library/anatomy/gluteus-maximus-muscle" },

  { id:"hip_m03", deck:"anatomy", domain:"Hip", subtopic:"Muscles",
    front:"Gluteus medius: origin, insertion, action, innervation (4)?",
    back:"• Origin: outer ilium between anterior and posterior gluteal lines\n• Insertion: lateral facet of greater trochanter\n• Action: hip abduction; anterior fibres = IR; posterior fibres = ER\n• Innervation: superior gluteal nerve (L4, L5, S1)", link:"https://www.kenhub.com/en/library/anatomy/gluteus-medius-muscle" },

  { id:"hip_m04", deck:"anatomy", domain:"Hip", subtopic:"Muscles",
    front:"Why is gluteus medius critical in single leg stance and what is the consequence of its failure",
    back:"• Prevents contralateral pelvic drop (Trendelenburg) during stance phase\n• Failure → Trendelenburg sign or gait — contralateral pelvis drops\n• Compensated Trendelenburg: trunk leans ipsilaterally to shift COG\n• Downstream effects: increased hip adduction → elevated lateral knee and lumbar load", link:"https://www.kenhub.com/en/library/anatomy/gluteus-medius-muscle" },

  { id:"hip_m05", deck:"anatomy", domain:"Hip", subtopic:"Muscles",
    front:"Why does gluteus medius tendinopathy cause pain with compressive loading postures (4)?",
    back:"• Tendon compressed between greater trochanter and overlying ITB/fascia lata\n• Compressive load: hip adduction across midline, lying on side, sitting cross-legged\n• These postures compress tendon against trochanter — reactive tendinopathy mechanism\n• Management: avoid compressive postures; progressive loading without compression", link:"https://www.kenhub.com/en/library/anatomy/gluteus-medius-muscle" },

  { id:"hip_m06", deck:"anatomy", domain:"Hip", subtopic:"Muscles",
    front:"Iliopsoas: components, insertion, action, innervation (4)?",
    back:"• Iliacus (iliac fossa) + psoas major (T12–L5 vertebral bodies and transverse processes)\n• Insertion: lesser trochanter of femur\n• Action: primary hip flexor; psoas = lumbar spine stabiliser\n• Innervation: femoral nerve (L2, L3, L4)", link:"https://www.kenhub.com/en/library/anatomy/iliopsoas-muscle" },

  { id:"hip_m07", deck:"anatomy", domain:"Hip", subtopic:"Muscles",
    front:"Why is psoas considered a lumbar stabiliser and what is the clinical implication (4)?",
    back:"• Originates from lumbar vertebral bodies and transverse processes — direct segmental attachment\n• Bilateral contraction compresses lumbar spine longitudinally\n• Tight psoas in hip flexion contracture → increased lumbar lordosis and anterior pelvic tilt\n• Assess Thomas test for hip flexor tightness in all lumbar spine presentations", link:"https://www.kenhub.com/en/library/anatomy/iliopsoas-muscle" },

  { id:"hip_m08", deck:"anatomy", domain:"Hip", subtopic:"Muscles",
    front:"Piriformis: origin, insertion, action, and its relationship to the sciatic nerve (5)?",
    back:"• Origin: anterior sacrum (S2–S4)\n• Insertion: greater trochanter (superior aspect)\n• Action: ER in extension; abduction in 90° flexion\n• Sciatic nerve exits below piriformis in ~83%; pierces it in ~17%\n• Piriformis syndrome: differentiate from L5/S1 radiculopathy — FAIR test, negative SLR", link:"https://www.kenhub.com/en/library/anatomy/piriformis-muscle" },

  { id:"hip_m09", deck:"anatomy", domain:"Hip", subtopic:"Muscles",
    front:"TFL and ITB: origin and insertion, hip action, knee action, and ITB syndrome mechanism (4)?",
    back:"• TFL origin: anterior iliac crest + ASIS; inserts into ITB\n• ITB: thick lateral fascial band from iliac crest to Gerdy's tubercle (lateral tibia)\n• Hip: TFL assists flexion, abduction, IR\n• Knee: ITB provides lateral stability; ITB syndrome from repetitive friction over lateral femoral epicondyle\n• Not a true muscle-tendon unit at the knee — cannot be stretched effectively", link:"https://www.kenhub.com/en/library/anatomy/tensor-fasciae-latae-muscle" },

  { id:"hip_m10", deck:"anatomy", domain:"Hip", subtopic:"Muscles",
    front:"The adductor muscles as a group and what is their primary clinical relevance: group, primary action, innervation, clinical, osteitis pubis (5)?",
    back:"• Group: adductor longus, brevis, magnus, gracilis, pectineus\n• Primary action: hip adduction; adductor magnus posterior = hip extension\n• Innervation: obturator nerve (L2–L4); adductor magnus posterior = sciatic nerve\n• Clinical: adductor longus most commonly strained in groin injuries\n• Osteitis pubis: chronic adductor overload at pubic symphysis attachment", link:"https://www.kenhub.com/en/library/anatomy/adductor-muscles-of-the-hip" },

  { id:"hip_m11", deck:"anatomy", domain:"Hip", subtopic:"Muscles",
    front:"Proximal hamstring attachment: where, what three muscles, and what injury occurs here (4)?",
    back:"• Attachment: ischial tuberosity\n• Muscles: biceps femoris (long head), semitendinosus, semimembranosus\n• Proximal hamstring tendinopathy: deep buttock pain aggravated by sitting, running, hip flexion with knee extended\n• Proximal hamstring avulsion: high-speed sprint or forced hip flexion + knee extension — requires surgical repair if >2cm displaced", link:"https://www.kenhub.com/en/library/anatomy/hamstring-muscles" },

  // ── NERVE ANATOMY ─────────────────────────────────────────────

  { id:"hip_n01", deck:"anatomy", domain:"Hip", subtopic:"Nerve Anatomy",
    front:"What is the course of the sciatic nerve at the hip and where is it vulnerable (4)?",
    back:"• Exits pelvis through greater sciatic foramen below piriformis\n• Runs posterior to hip joint deep to gluteus maximus\n• Vulnerable: piriformis compression, posterior hip dislocation, posterior surgical approach\n• Divides into tibial and common peroneal nerves at distal thigh (variable level)", link:"https://www.kenhub.com/en/library/anatomy/sciatic-nerve" },

  { id:"hip_n02", deck:"anatomy", domain:"Hip", subtopic:"Nerve Anatomy",
    front:"What is meralgia paraesthetica and what causes it (5)?",
    back:"• Compression of lateral femoral cutaneous nerve (L2, L3) at inguinal ligament\n• Purely sensory nerve — supplies anterolateral thigh\n• Symptoms: burning, tingling, numbness anterolateral thigh — no motor deficit, no reflex change\n• Causes: obesity, tight clothing, seatbelt, pregnancy, prolonged hip flexion postures\n• Differentiates from L3 radiculopathy: no motor deficit, no reflex change, localised to LFCN distribution", link:"https://www.kenhub.com/en/library/anatomy/lateral-femoral-cutaneous-nerve" },

  { id:"hip_n03", deck:"anatomy", domain:"Hip", subtopic:"Nerve Anatomy",
    front:"The femoral nerve and what deficit results from its injury: l2, l3, l4, motor, sensory, injury, common cause (5)?",
    back:"• L2, L3, L4 — exits lateral to psoas, passes under inguinal ligament\n• Motor: quadriceps (knee extension), iliopsoas (hip flexion)\n• Sensory: anterior thigh + medial lower leg (saphenous nerve)\n• Injury: loss of knee extension, absent patellar reflex, anterior thigh sensory loss\n• Common cause: psoas haematoma, prolonged hip flexion in surgery, femoral nerve block", link:"https://www.kenhub.com/en/library/anatomy/femoral-nerve" },

  // ── FUNCTIONAL MECHANICS ──────────────────────────────────────

  { id:"hip_fm01", deck:"anatomy", domain:"Hip", subtopic:"Functional Mechanics",
    front:"Hip abductor moment: definition, role in gait, moment arm concept, and coxa vara effect (4)?",
    back:"• During single leg stance: body weight creates adduction moment at hip\n• Gluteus medius must generate equal and opposite abduction moment to prevent pelvic drop\n• Abductor moment arm is the perpendicular distance from hip joint to abductor line of pull\n• Coxa vara reduces this moment arm → gluteus medius must work harder for same stability" },

  { id:"hip_fm02", deck:"anatomy", domain:"Hip", subtopic:"Functional Mechanics",
    front:"What is the FABER test and what structures does it stress (5)?",
    back:"• Flexion, ABduction, External Rotation — figure 4 position\n• Stresses: hip joint (anterior), SIJ (posterior), hip flexors and adductors\n• Positive anterior hip pain: hip joint pathology (OA, FAI, labral tear)\n• Positive posterior pain: SIJ pathology\n• Not highly specific — use in cluster with other tests" },

  { id:"hip_fm03", deck:"clinical", domain:"Clinical Pearls", subtopic:"Functional Mechanics",
    front:"What is the FADIR test, what does it stress, and what are its diagnostic properties (5)?",
    back:"• Flexion, ADduction, Internal Rotation\n• Stresses: anterosuperior labrum + femoral head-neck junction against acetabular rim\n• Sensitivity: 0.96 (excellent rule-out) | Specificity: 0.10 (poor rule-in)\n• Positive FADIR alone: not diagnostic — requires imaging (AP pelvis + Dunn view)\n• Negative FADIR: FAI/labral tear as primary diagnosis is unlikely" },

  { id:"hip_fm04", deck:"anatomy", domain:"Hip", subtopic:"Functional Mechanics",
    front:"Why does hip adduction across the midline compress the gluteus medius tendon (4)?",
    back:"• Hip adduction narrows the space between greater trochanter and overlying ITB/fascia lata\n• Tendon is mechanically compressed against the trochanter\n• This compressive load is the primary driver of reactive GTPS\n• Clinical: avoid sitting with legs crossed, standing with hip hitched, lying on affected side in early management" },

  { id:"hip_fm05", deck:"anatomy", domain:"Hip", subtopic:"Functional Mechanics",
    front:"The Thomas test and what does a positive result indicate: patient supine, both knees to, positive, modified thomas, clinical relevance (4)?",
    back:"• Patient supine, both knees to chest, lower one leg to table\n• Positive: tested leg rises off table — indicates hip flexor tightness (iliopsoas primarily)\n• Modified Thomas: knee drops below table = rectus femoris tightness\n• Clinical relevance: hip flexor tightness → anterior pelvic tilt → increased lumbar lordosis and load" },

  { id:"hip_fm06", deck:"anatomy", domain:"Hip", subtopic:"Functional Mechanics",
    front:"What effect does hip external rotation have on patellofemoral mechanics (4)?",
    back:"• Hip ER rotates femur externally → moves femoral trochlear groove laterally relative to patella\n• Reduces lateral patellar tracking forces\n• Hip IR (weak glutes, femoral anteversion) → increases lateral patellar compression\n• Glute med + glute max strengthening reduces PFJ pain by controlling femoral IR during loading" },

  { id:"hip_fm07", deck:"anatomy", domain:"Hip", subtopic:"Functional Mechanics",
    front:"The Trendelenburg sign and what does it indicate: contralateral pelvis drops during single, indicates, compensated trendelenburg, seen in (4)?",
    back:"• Contralateral pelvis drops during single leg stance on affected side\n• Indicates: ipsilateral gluteus medius weakness or pain inhibition\n• Compensated Trendelenburg: trunk leans toward stance leg to reduce abductor demand\n• Seen in: hip OA, GTPS, post hip arthroplasty, L5 radiculopathy (superior gluteal nerve)" },
];

const KNEE_BATCH = [

  // ── BONY ANATOMY ──────────────────────────────────────────────

  { id:"kn_b01", deck:"anatomy", domain:"Knee", subtopic:"Bony Anatomy",
    front:"What is the tibial plateau posterior slope and why does it matter clinically (4)?",
    back:"• Tibia slopes posteriorly ~7–10° in the sagittal plane\n• Posterior slope increases anterior tibial translation force — loads ACL\n• Increased posterior slope: higher ACL injury risk and re-tear risk post-reconstruction\n• Reduced slope: can be surgically corrected in revision ACL cases", link:"https://www.kenhub.com/en/library/anatomy/tibia" },

  { id:"kn_b02", deck:"anatomy", domain:"Knee", subtopic:"Bony Anatomy",
    front:"What is the Q-angle, what is normal, and what does an elevated Q-angle do to patellofemoral mechanics (4)?",
    back:"• Angle between ASIS–patella line and patella–tibial tuberosity line\n• Normal: ~14° male, ~17° female\n• Elevated Q-angle increases lateral patellar tracking force\n• Relevant in: PFJ pain, patellar instability, WorkCover patients with prolonged kneeling/squatting", link:"https://www.kenhub.com/en/library/anatomy/patella" },

  { id:"kn_b03", deck:"anatomy", domain:"Knee", subtopic:"Bony Anatomy",
    front:"What bony features of the intercondylar notch are relevant to ACL injury risk (4)?",
    back:"• Narrow notch width index (<0.23) associated with increased ACL injury risk\n• Notch stenosis can impinge ACL during extension — mechanical risk factor\n• Notch morphology assessed on MRI or tunnel view X-ray\n• Relevant in revision ACL planning and return to sport risk stratification" },

  { id:"kn_b04", deck:"anatomy", domain:"Knee", subtopic:"Bony Anatomy",
    front:"What is Gerdy's tubercle and what attaches there (4)?",
    back:"• Bony prominence on anterolateral proximal tibia\n• ITB inserts here\n• Tenderness at Gerdy's tubercle = ITB syndrome\n• Distinguishes ITB syndrome (lateral tibial) from lateral meniscus pathology (joint line) on palpation", link:"https://www.kenhub.com/en/library/anatomy/tibia" },

  { id:"kn_b05", deck:"anatomy", domain:"Knee", subtopic:"Bony Anatomy",
    front:"What are the patellar facets and at what knee angles does each come into contact with the femoral trochlea (6)?",
    back:"• Medial and lateral facets — odd facet on extreme medial border\n• 0–30°: inferior pole contacts trochlea\n• 30–60°: mid-facet contact\n• 60–90°: superior facet contact\n• >90°: odd facet contacts medial condyle\n• Clinical: PFJRF highest 60–90° — limit squat depth acutely in PFJ pain" },

  // ── LIGAMENTS ─────────────────────────────────────────────────

  { id:"kn_l01", deck:"anatomy", domain:"Knee", subtopic:"Ligaments",
    front:"ACL: two bundles, what position each is taut, and what each resists (4)?",
    back:"• Anteromedial bundle: taut in flexion — resists anterior tibial translation\n• Posterolateral bundle: taut in extension — resists rotation and hyperextension\n• Combined: primary restraint to anterior translation + rotational instability\n• Both bundles required for full functional ACL stability", link:"https://www.kenhub.com/en/library/anatomy/anterior-cruciate-ligament" },

  { id:"kn_l02", deck:"clinical", domain:"Clinical Pearls", subtopic:"Ligaments",
    front:"Lachman test superior to anterior drawer for ACL assessment: lachman at 20–30° flexion, anterior drawer at 90°, lachman, always perform lachman as primary (4)?",
    back:"• Lachman at 20–30° flexion: ACL isolated, posterior capsule and hamstrings relaxed\n• Anterior drawer at 90°: posterior capsule + hamstrings tighten — masks anterior translation\n• Lachman: Sn 0.85, Sp 0.94 | Anterior drawer: Sn 0.62, Sp 0.88\n• Always perform Lachman as primary ACL test", link:"https://www.kenhub.com/en/library/anatomy/anterior-cruciate-ligament" },

  { id:"kn_l03", deck:"anatomy", domain:"Knee", subtopic:"Ligaments",
    front:"The pivot shift test and what does a positive result indicate: combined valgus + ir, tests, high specificity for acl tear, grade of pivot shift correlates (4)?",
    back:"• Combined valgus + IR + axial load in extension — tibia reduces with clunk as knee flexes\n• Tests: anterolateral rotatory instability — combined ACL + anterolateral structures\n• High specificity for ACL tear; best performed under anaesthesia for accuracy\n• Grade of pivot shift correlates with degree of rotational instability — guides surgical planning", link:"https://www.kenhub.com/en/library/anatomy/anterior-cruciate-ligament" },

  { id:"kn_l04", deck:"anatomy", domain:"Knee", subtopic:"Ligaments",
    front:"PCL: origin, insertion, what motion does it resist, and at what angle is it most taut (4)?",
    back:"• Origin: posterior tibial plateau | Insertion: medial femoral condyle (intracondylar notch)\n• Resists: posterior tibial translation and hyperextension\n• Most taut at 90° flexion — tested with posterior drawer at 90°\n• Sag sign: tibia sags posteriorly at 90° flexion in supine — pathognomonic for PCL tear", link:"https://www.kenhub.com/en/library/anatomy/posterior-cruciate-ligament" },

  { id:"kn_l05", deck:"anatomy", domain:"Knee", subtopic:"Ligaments",
    front:"The primary static and dynamic stabilisers of the medial knee: primary static, secondary static, dynamic, grade iii mcl alone (4)?",
    back:"• Primary static: superficial MCL — primary valgus restraint\n• Secondary static: deep MCL (coronary ligaments), POL (posterior oblique ligament)\n• Dynamic: VMO, pes anserinus tendons (sartorius, gracilis, semitendinosus)\n• Grade III MCL alone: usually conservative; combined with ACL = surgical consideration", link:"https://www.kenhub.com/en/library/anatomy/medial-collateral-ligament-of-the-knee" },

  { id:"kn_l06", deck:"anatomy", domain:"Knee", subtopic:"Ligaments",
    front:"At what angle is the MCL most taut and how does this determine valgus stress test position (4)?",
    back:"• MCL most taut at 0° (full extension) — posterior capsule also contributes\n• At 30° flexion: posterior capsule relaxes, MCL isolated as primary valgus restraint\n• Test at both 0° and 30°: laxity at 30° only = MCL; laxity at 0° = MCL + posterior capsule/PCL\n• Always compare side-to-side", link:"https://www.kenhub.com/en/library/anatomy/medial-collateral-ligament-of-the-knee" },

  { id:"kn_l07", deck:"anatomy", domain:"Knee", subtopic:"Ligaments",
    front:"The posterolateral corner (PLC) and what instability does its injury cause: structures, resists, plc injury alone or, dial test at 30° (4)?",
    back:"• Structures: LCL, popliteus tendon, popliteofibular ligament\n• Resists: varus stress, external tibial rotation, posterior translation\n• PLC injury alone or combined with PCL: posterolateral rotatory instability\n• Dial test at 30° and 90°: ER >10° side-to-side at 30° only = PLC; at both angles = PLC + PCL", link:"https://www.kenhub.com/en/library/anatomy/lateral-collateral-ligament-of-the-knee" },

  { id:"kn_l08", deck:"anatomy", domain:"Knee", subtopic:"Ligaments",
    front:"What is the anterolateral ligament (ALL) and what is its clinical significance (5)?",
    back:"• Distinct ligamentous structure from lateral femoral condyle to lateral tibia\n• Provides anterolateral rotational stability — works with ACL\n• ALL injury associated with high-grade pivot shift\n• Lateral extra-articular tenodesis (LET) at ACL reconstruction targets ALL function\n• Reduces re-tear risk in high-demand athletes" },

  // ── MENISCI ───────────────────────────────────────────────────

  { id:"kn_mn01", deck:"anatomy", domain:"Knee", subtopic:"Menisci",
    front:"What are the functions of the menisci (5)?",
    back:"• Load distribution: transmit 50–70% of compressive load across knee\n• Shock absorption: viscoelastic deformation reduces peak contact stress\n• Joint stability: particularly medial meniscus — secondary ACL restraint\n• Lubrication and proprioception\n• Meniscectomy significantly increases articular cartilage contact stress → OA risk", link:"https://www.kenhub.com/en/library/anatomy/menisci-of-the-knee-joint" },

  { id:"kn_mn02", deck:"anatomy", domain:"Knee", subtopic:"Menisci",
    front:"Meniscal vascularity determine whether a tear can heal: outer 1/3 (red zone), inner 2/3 (white zone), red-white zone, key clinical decision (4)?",
    back:"• Outer 1/3 (red zone): vascularised — healing potential, repair possible\n• Inner 2/3 (white zone): avascular — no healing potential, debridement only\n• Red-white zone: peripheral tears — repair attempted in younger patients\n• Key clinical decision: tear location on MRI determines repair vs partial meniscectomy", link:"https://www.kenhub.com/en/library/anatomy/menisci-of-the-knee-joint" },

  { id:"kn_mn03", deck:"anatomy", domain:"Knee", subtopic:"Menisci",
    front:"What is the role of the medial meniscus as a secondary ACL restraint (4)?",
    back:"• Medial meniscus posterior horn acts as a secondary restraint to anterior tibial translation\n• ACL-deficient knee: medial meniscus bears increased anterior shear load\n• Chronic ACL deficiency → medial meniscus tear rate increases significantly over time\n• Explains why medial meniscus tears are so common in chronic ACL-deficient knees", link:"https://www.kenhub.com/en/library/anatomy/menisci-of-the-knee-joint" },

  { id:"kn_mn04", deck:"clinical", domain:"Clinical Pearls", subtopic:"Menisci",
    front:"What are the clinical tests for meniscal pathology and what are their diagnostic properties",
    back:"• McMurray's: Sn 0.53, Sp 0.59 — poor accuracy alone\n• Thessaly test (weight-bearing): Sn 0.89, Sp 0.97 — best single test\n• Joint line tenderness: Sn 0.63, Sp 0.77\n• Clinical cluster >2 positive tests: better accuracy than single test\n• MRI remains gold standard — sensitivity ~90% for meniscal tears" },

  // ── MUSCLES ───────────────────────────────────────────────────

  { id:"kn_m01", deck:"anatomy", domain:"Knee", subtopic:"Muscles",
    front:"Rectus femoris: origin, insertion, why is it the most clinically important quadriceps muscle (5)?",
    back:"• Origin: anterior inferior iliac spine (AIIS)\n• Insertion: patella → tibial tuberosity (via patellar tendon)\n• Only biarticular quadriceps — crosses both hip and knee\n• Active insufficiency in hip flexion reduces knee extension force\n• Most commonly strained quad — rectus femoris strain at AIIS avulsion in sprinting", link:"https://www.kenhub.com/en/library/anatomy/rectus-femoris-muscle" },

  { id:"kn_m02", deck:"anatomy", domain:"Knee", subtopic:"Muscles",
    front:"What is the role of VMO in patellar tracking and why is isolated VMO training contested",
    back:"• VMO (vastus medialis oblique) pulls patella medially — counters lateral tracking forces\n• VMO inhibited in PFJ pain — contributes to lateral patellar maltracking\n• Isolated VMO training: evidence does not support selective VMO activation over VL\n• Best approach: whole quad strengthening + hip abductor strengthening to reduce lateral forces", link:"https://www.kenhub.com/en/library/anatomy/vastus-medialis-muscle" },

  { id:"kn_m03", deck:"anatomy", domain:"Knee", subtopic:"Muscles",
    front:"What is popliteus and what unique role does it play at the knee (5)?",
    back:"• Origin: lateral femoral condyle | Insertion: posterior tibia\n• 'Unlocks' the knee from full extension via tibial internal rotation\n• Also restrains posterolateral tibial translation — part of PLC\n• Innervation: tibial nerve (L4, S1)\n• Popliteus tendinopathy: lateral knee pain at lateral femoral condyle — common in downhill runners", link:"https://www.kenhub.com/en/library/anatomy/popliteus-muscle" },

  { id:"kn_m04", deck:"anatomy", domain:"Knee", subtopic:"Muscles",
    front:"What is the pes anserinus and what is its clinical significance (4)?",
    back:"• Combined insertion of sartorius, gracilis, semitendinosus on anteromedial proximal tibia\n• Pes anserinus bursitis: pain and tenderness at insertion — medial proximal tibia\n• Common in obese patients and those with knee OA\n• Differentiates from MCL injury (proximal) and medial joint line pain (meniscal) by location", link:"https://www.kenhub.com/en/library/anatomy/pes-anserinus" },

  { id:"kn_m05", deck:"anatomy", domain:"Knee", subtopic:"Muscles",
    front:"At what knee angle does patellofemoral joint reaction force (PFJRF) peak and what is the clinical implication (5)?",
    back:"• PFJRF highest at 60–90° knee flexion\n• Can exceed 5–7x body weight with load at 90°\n• Increases with squat depth and external load\n• Clinical: limit squat depth to pain-free range acutely in PFJ pain\n• Progress squat depth gradually as load tolerance improves" },

  // ── FUNCTIONAL MECHANICS ──────────────────────────────────────

  { id:"kn_fm01", deck:"anatomy", domain:"Knee", subtopic:"Functional Mechanics",
    front:"Screw-home mechanism: what it is, why tibia externally rotates, what unlocks it, and clinical significance of loss (4)?",
    back:"• As knee reaches full extension: tibia externally rotates ~10° — 'locks' the knee\n• Mechanism: medial femoral condyle is larger — rolls further before motion stops\n• Popliteus unlocks the knee by internally rotating tibia at onset of flexion\n• Clinical: loss of screw-home = inability to fully extend — suspect effusion, loose body, or mechanical block" },

  { id:"kn_fm02", deck:"anatomy", domain:"Knee", subtopic:"Functional Mechanics",
    front:"What is the dynamic valgus collapse pattern and why does it increase ACL injury risk (4)?",
    back:"• Combined hip IR + adduction + knee valgus + tibial ER during landing or cutting\n• Increases ACL strain significantly — most common non-contact ACL mechanism\n• Risk factors: weak glute med, hip IR dominance, increased Q-angle, fatigue\n• Prevention: neuromuscular training targeting hip and knee control during landing" },

  { id:"kn_fm03", deck:"anatomy", domain:"Knee", subtopic:"Functional Mechanics",
    front:"What is the relationship between knee flexion angle and ACL strain during landing",
    back:"• ACL strain highest with knee near extension (0–30°) during high-load activities\n• Landing with knee more flexed distributes load across muscles — reduces ACL demand\n• Stiff-legged landing (knee extended at contact) = highest ACL load\n• Landing mechanics training: target soft landing with 30°+ knee flexion at initial contact" },

  { id:"kn_fm04", deck:"clinical", domain:"Clinical Pearls", subtopic:"Functional Mechanics",
    front:"What is the open vs closed kinetic chain debate for ACL rehabilitation and what does current evidence support",
    back:"• Open chain (leg extension): isolated quad contraction increases anterior tibial shear — loads ACL graft 0–60°\n• Closed chain (squat, leg press): co-contraction of hamstrings reduces anterior shear — safer for ACL graft\n• Current evidence: both are safe when properly progressed — OKC from 90–40° (avoids impingement range)\n• Avoid OKC 0–40° in early ACL rehab; safe beyond 6 weeks with progressive loading" },

  { id:"kn_fm05", deck:"anatomy", domain:"Knee", subtopic:"Functional Mechanics",
    front:"ITB syndrome: compression mechanism at 30°, why stretching fails, hip weakness link, and management target (4)?",
    back:"• Thick lateral fascial band from iliac crest to Gerdy's tubercle\n• At ~30° flexion: ITB passes over lateral femoral epicondyle — maximum friction point\n• Repetitive flexion-extension cycling (running) → compressive irritation at this point\n• Not a true stretch-related injury — compression management, not stretching, drives recovery" },

  { id:"kn_fm06", deck:"anatomy", domain:"Knee", subtopic:"Functional Mechanics",
    front:"What accessory knee motion is required for full knee flexion and what restricts it (4)?",
    back:"• Posterior tibial glide required as knee flexes\n• As tibia flexes, tibial plateau must glide posteriorly on femoral condyles\n• Restriction: posterior capsule tightness, effusion, post-surgical stiffness\n• Treatment: posterior tibial glide mobilisation directly addresses this restriction" },

  // ── PATELLOFEMORAL ────────────────────────────────────────────

  { id:"kn_pf01", deck:"anatomy", domain:"Knee", subtopic:"Patellofemoral",
    front:"What factors contribute to lateral patellar maltracking (6)?",
    back:"• Elevated Q-angle (increased lateral pull vector)\n• Tight lateral retinaculum\n• VMO inhibition relative to VL\n• Weak hip abductors → femoral IR → increases effective Q-angle\n• Foot pronation → tibial IR → increases Q-angle\n• All drive lateral contact pressure and lateral patellar tilt" },

  { id:"kn_pf02", deck:"anatomy", domain:"Knee", subtopic:"Patellofemoral",
    front:"What is the difference between patellar tendinopathy and patellofemoral pain syndrome on clinical examination",
    back:"• Patellar tendinopathy: focal inferior pole tenderness; worse after activity; VISA-P score\n• PFJ pain: diffuse peripatellar pain; worse during activity (stairs, prolonged sitting)\n• Clarke's test (patellar grind): poor specificity — positive in both and in asymptomatic people\n• Key: tendinopathy = focal inferior pole; PFJ pain = diffuse anterior knee" },
];

const ANKLE_FOOT_BATCH = [

  // ── BONY ANATOMY ──────────────────────────────────────────────

  { id:"af_b01", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Bony Anatomy",
    front:"What makes the talus unique among all bones and what are the clinical consequences (4)?",
    back:"• No muscular attachments — only bone in the body with this feature\n• Blood supply enters through ligamentous and capsular attachments only\n• Talar neck fracture → high AVN risk — surgical emergency if displaced\n• Talus entirely dependent on intact capsular blood supply for viability", link:"https://www.kenhub.com/en/library/anatomy/talus" },

  { id:"af_b02", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Bony Anatomy",
    front:"Why is the ankle mortise most stable in dorsiflexion and most vulnerable in plantarflexion (4)?",
    back:"• Talus is wider anteriorly — fits tightly in mortise in dorsiflexion\n• Plantarflexion: narrow posterior talus in mortise → loose fit → increased inversion laxity\n• ATFL near vertical in plantarflexion → maximum tension → most commonly injured position\n• Clinical: ankle sprains most common with landing in plantarflexion", link:"https://www.kenhub.com/en/library/anatomy/ankle-joint" },

  { id:"af_b03", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Bony Anatomy",
    front:"What is the calcaneus and what are its three major clinical attachment sites (5)?",
    back:"• Largest tarsal bone — forms the heel\n• Posterior: Achilles tendon insertion (posterosuperior calcaneal tuberosity)\n• Plantar: plantar fascia origin (medial calcaneal tuberosity)\n• Apophysis: Sever's disease — calcaneal apophysis stress in adolescents\n• Stress fractures common in military recruits and distance runners", link:"https://www.kenhub.com/en/library/anatomy/calcaneus" },

  { id:"af_b04", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Bony Anatomy",
    front:"What is the navicular bone and why is it a stress fracture hotspot (5)?",
    back:"• Medial midfoot bone — keystone of the medial longitudinal arch\n• Central third is relatively avascular — watershed zone\n• Navicular stress fracture: dorsal foot pain, point tender over navicular (N-spot)\n• High-risk fracture: NWB until CT or MRI confirms healing\n• Common in: sprinters, jumpers, basketball players", link:"https://www.kenhub.com/en/library/anatomy/navicular-bone" },

  { id:"af_b05", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Bony Anatomy",
    front:"The 5th metatarsal and what two fracture patterns occur there: zone 1, zone 2 (jones fracture), jones fracture in athletes, distinguish on x-ray (4)?",
    back:"• Zone 1: avulsion fracture at base — peroneus brevis pull — treatment: conservative, boot\n• Zone 2 (Jones fracture): at metaphyseal-diaphyseal junction — poor blood supply → non-union risk\n• Jones fracture in athletes: surgical fixation recommended — high non-union rate with conservative\n• Distinguish on X-ray: avulsion = transverse at base; Jones = transverse at junction, 1.5cm distal", link:"https://www.kenhub.com/en/library/anatomy/5th-metatarsal-bone" },

  { id:"af_b06", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Bony Anatomy",
    front:"What are the sesamoid bones of the foot and what is their clinical relevance (5)?",
    back:"• Two sesamoids embedded in flexor hallucis brevis tendons under 1st MTP joint\n• Protect FHL tendon and increase its mechanical advantage\n• Sesamoiditis: pain under 1st MTP with weight-bearing — common in dancers, runners\n• Sesamoid stress fracture: tibial sesamoid most common — CT/MRI to confirm\n• Bipartite sesamoid: normal variant — don't confuse with fracture on X-ray" },

  // ── LIGAMENTS ─────────────────────────────────────────────────

  { id:"af_l01", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Ligaments",
    front:"The three ligaments of the lateral ankle complex and what position is each most taut: atfl, cfl, ptfl, injury sequence (4)?",
    back:"• ATFL: most commonly injured — taut in plantarflexion, resists inversion\n• CFL: taut in neutral/dorsiflexion — resists inversion across both ankle and subtalar joint\n• PTFL: strongest — resists posterior talar displacement, rarely injured\n• Injury sequence: ATFL first, then CFL, then PTFL in severe sprains", link:"https://www.kenhub.com/en/library/anatomy/lateral-ligaments-of-the-ankle-joint" },

  { id:"af_l02", deck:"clinical", domain:"Clinical Pearls", subtopic:"Ligaments",
    front:"What is the anterior drawer test of the ankle and what does it assess (5)?",
    back:"• Stabilise tibia, translate talus anteriorly in ~20° plantarflexion\n• Tests: ATFL integrity\n• Positive: >3mm anterior translation vs contralateral, or soft end-feel\n• Sensitivity 0.73, specificity 0.97 when assessed 4–5 days post-injury (acute haematoma reduces accuracy)\n• Best performed in subacute phase" },

  { id:"af_l03", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Ligaments",
    front:"What is the syndesmosis and what structures comprise it (5)?",
    back:"• Fibrous joint between distal tibia and fibula — holds the mortise together\n• Structures: AITFL, PITFL, interosseous membrane, transverse tibiofibular ligament\n• High ankle sprain: syndesmosis injury — ER + dorsiflexion mechanism\n• More severe and slower to heal than lateral ankle sprain\n• Squeeze test + external rotation stress test assess syndesmosis integrity", link:"https://www.kenhub.com/en/library/anatomy/tibiofibular-syndesmosis" },

  { id:"af_l04", deck:"clinical", domain:"Clinical Pearls", subtopic:"Ligaments",
    front:"You clinically differentiate a lateral ankle sprain from a syndesmosis injury: mechanism, location, squeeze test, er stress test, recovery (5)?",
    back:"• Mechanism: lateral sprain = inversion + plantarflexion; syndesmosis = ER + dorsiflexion\n• Location: lateral sprain = ATFL tenderness anterior to fibula; syndesmosis = AITFL tenderness (anterolateral tibiofibular)\n• Squeeze test: compress fibula to tibia at mid-calf → distal pain = syndesmosis\n• ER stress test: pain with passive ER of foot = syndesmosis\n• Recovery: syndesmosis takes 2–4× longer than Grade II lateral sprain" },

  { id:"af_l05", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Ligaments",
    front:"What is the deltoid ligament and when is its injury clinically significant (5)?",
    back:"• Medial ankle ligament — superficial and deep components\n• Resists eversion, ER, and lateral talar displacement\n• Isolated medial sprain: uncommon — eversion mechanism\n• Clinically significant: medial tenderness + lateral ankle fracture = bimalleolar equivalent\n• Changes Weber fracture classification and surgical decision — never ignore medial tenderness with fibula fracture", link:"https://www.kenhub.com/en/library/anatomy/deltoid-ligament-of-the-ankle" },

  // ── MUSCLES ───────────────────────────────────────────────────

  { id:"af_m01", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Muscles",
    front:"Gastrocnemius: origin, insertion, action, innervation — and how does knee position affect its function (6)?",
    back:"• Origin: medial and lateral femoral condyles\n• Insertion: posterior calcaneus via Achilles tendon\n• Action: plantarflexion + knee flexion\n• Innervation: tibial nerve (S1, S2)\n• Biarticular: stretching requires knee extended — knee flexion reduces gastrocnemius stretch\n• Clinical: isolated soleus tightness = equinus with knee flexed; gastroc tightness = equinus in both positions", link:"https://www.kenhub.com/en/library/anatomy/gastrocnemius-muscle" },

  { id:"af_m02", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Muscles",
    front:"Soleus: origin, action, innervation — and why is it the workhorse plantarflexor (5)?",
    back:"• Origin: posterior head of fibula, soleal line of tibia\n• Action: plantarflexion only — monoarticular, not affected by knee position\n• Innervation: tibial nerve (S1, S2)\n• Workhorse: active throughout stance phase — postural control and propulsion\n• Soleus eccentric loading: primary intervention for mid-portion Achilles tendinopathy", link:"https://www.kenhub.com/en/library/anatomy/soleus-muscle" },

  { id:"af_m03", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Muscles",
    front:"Why does the Achilles tendon midportion have poor vascularity and what is the clinical consequence (4)?",
    back:"• Watershed zone 2–6cm proximal to calcaneal insertion — between proximal and distal vessels\n• Poorest blood supply in the tendon → degenerative change accumulates here\n• Explains: highest incidence of tendinopathy and spontaneous rupture in this zone\n• Insertional tendinopathy: at bone-tendon junction — different pathomechanism, different management" },

  { id:"af_m04", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Muscles",
    front:"Tibialis posterior: origin, insertion, action — and what condition results from its dysfunction (5)?",
    back:"• Origin: posterior tibia and fibula, interosseous membrane\n• Insertion: navicular tuberosity + multiple midfoot bones\n• Action: plantarflexion + inversion; primary dynamic support of medial longitudinal arch\n• Dysfunction: tibialis posterior tendon dysfunction (TPTD) → progressive flatfoot deformity\n• Too many toes sign + single leg heel raise failure = TPTD until proven otherwise", link:"https://www.kenhub.com/en/library/anatomy/tibialis-posterior-muscle" },

  { id:"af_m05", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Muscles",
    front:"Tibialis anterior: origin, insertion, action, innervation (5)?",
    back:"• Origin: lateral tibia + interosseous membrane\n• Insertion: medial cuneiform + base of 1st metatarsal\n• Action: dorsiflexion + inversion\n• Innervation: deep peroneal nerve (L4, L5)\n• Clinical: weakness = foot drop (L4 radiculopathy or common peroneal nerve injury)", link:"https://www.kenhub.com/en/library/anatomy/tibialis-anterior-muscle" },

  { id:"af_m06", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Muscles",
    front:"Peroneus longus and brevis: insertions and actions — and what injury affects each (5)?",
    back:"• Brevis: base of 5th metatarsal — eversion + weak plantarflexion; avulsion fracture at insertion\n• Longus: crosses under foot to medial cuneiform + 1st metatarsal — eversion + plantarflexion; supports transverse arch\n• Both: pass posterior to lateral malleolus in shared sheath\n• Peroneal tendon tear: longitudinal split tear of brevis against fibula — lateral ankle pain with eversion\n• Peroneal subluxation: superior peroneal retinaculum tear — tendons snap over malleolus", link:"https://www.kenhub.com/en/library/anatomy/fibularis-longus-muscle" },

  { id:"af_m07", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Muscles",
    front:"What is the clinical significance of the flexor hallucis longus at the ankle (5)?",
    back:"• FHL passes through fibro-osseous tunnel posterior to talus and medial to calcaneus\n• FHL tendinopathy: posteromedial ankle pain — common in ballet dancers, push-off athletes\n• Stenosing tenosynovitis: triggering or locking of big toe IP joint\n• Assess: resisted hallux plantarflexion; pain behind medial malleolus with active ROM\n• Os trigonum: accessory bone posterior talus — can impinge FHL tunnel in plantarflexion", link:"https://www.kenhub.com/en/library/anatomy/flexor-hallucis-longus-muscle" },

  // ── NERVE ANATOMY ─────────────────────────────────────────────

  { id:"af_n01", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Nerve Anatomy",
    front:"Tarsal tunnel syndrome: nerve involved, symptom distribution, provocative test, causes, and differentiation from plantar fasciitis (4)?",
    back:"• Tibial nerve compression in tarsal tunnel (posterior to medial malleolus)\n• Symptoms: burning, tingling, numbness plantar foot — may radiate to toes\n• Tinel's sign at tarsal tunnel reproduces symptoms\n• Causes: pes planus, space-occupying lesion, post-ankle sprain scarring\n• Differentiates from plantar fasciitis: neurological symptoms, positive Tinel's, night symptoms", link:"https://www.kenhub.com/en/library/anatomy/tibial-nerve" },

  { id:"af_n02", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Nerve Anatomy",
    front:"What is Baxter's nerve and why is it relevant to plantar heel pain (5)?",
    back:"• First branch of lateral plantar nerve — branches from tibial nerve\n• Supplies abductor digiti minimi and heel pad sensation\n• Baxter's nerve entrapment: medial heel pain + intrinsic muscle wasting\n• Clinically mimics plantar fasciitis — differentiator: neurological symptoms, medial heel tenderness more proximal\n• Up to 20% of chronic plantar heel pain cases may involve Baxter's nerve" },

  { id:"af_n03", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Nerve Anatomy",
    front:"Morton's neuroma and what is the anatomical basis: perineural fibrosis of an, metatarsal heads compress nerve between, symptoms, mulder's click, treatment (5)?",
    back:"• Perineural fibrosis of an interdigital nerve — most common 3rd web space (between 3rd and 4th MTP)\n• Metatarsal heads compress nerve between them during weight-bearing\n• Symptoms: burning, tingling, numbness radiating to adjacent toes — relieved by removing shoe\n• Mulder's click: compression of forefoot + squeeze = palpable click + pain\n• Treatment: wide toe box footwear, metatarsal pad, USS-guided injection, surgical excision", link:"https://www.kenhub.com/en/library/anatomy/plantar-digital-nerves" },

  // ── PLANTAR STRUCTURES ────────────────────────────────────────

  { id:"af_ps01", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Plantar Structures",
    front:"What is the plantar fascia and what is the windlass mechanism (4)?",
    back:"• Thick aponeurosis from medial calcaneal tuberosity to metatarsal heads and proximal phalanges\n• Windlass mechanism: toe dorsiflexion → fascia tightens → raises medial longitudinal arch\n• Critical for efficient push-off in gait — stores and releases elastic energy\n• Plantar fasciitis: load-related degeneration at calcaneal origin — not true inflammation", link:"https://www.kenhub.com/en/library/anatomy/plantar-fascia" },

  { id:"af_ps02", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Plantar Structures",
    front:"Why is plantar heel pain worst with first steps in the morning (4)?",
    back:"• Plantar fascia shortens during sleep (non-weight-bearing, foot in plantarflexion)\n• First steps forcibly elongate the fascia → high tensile load on degenerative tissue\n• Warms up with activity as tissue becomes more extensible\n• Clinical hallmark: first-step pain that eases within minutes — differentiates from other heel pain causes" },

  { id:"af_ps03", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Plantar Structures",
    front:"What is the medial longitudinal arch and what three structures support it statically and dynamically (4)?",
    back:"• Static: plantar fascia (primary), spring ligament (plantar calcaneonavicular), plantar intrinsics\n• Dynamic: tibialis posterior (primary), FHL, FDB\n• Collapse: pes planus — tibialis posterior dysfunction is most common cause in adults\n• High arch (pes cavus): increased lateral loading → lateral ankle sprain risk + stress fracture risk" },

  // ── FUNCTIONAL MECHANICS ──────────────────────────────────────

  { id:"af_fm01", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Functional Mechanics",
    front:"Subtalar joint motion: pronation and supination components, role in gait, and upstream kinetic chain consequence (4)?",
    back:"• Subtalar joint: talocalcaneal articulation — allows inversion and eversion\n• Pronation (eversion + DF + ABD): unlocks midfoot, adapts to terrain, absorbs shock\n• Supination (inversion + PF + ADD): locks midfoot, creates rigid lever for push-off\n• Excessive or prolonged pronation: increases tibial IR → elevated knee valgus and patellofemoral load" },

  { id:"af_fm02", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Functional Mechanics",
    front:"Why does ankle dorsiflexion range directly affect injury risk further up the kinetic chain",
    back:"• Restricted DF: compensated by subtalar pronation, tibial IR, or trunk lean\n• Increases: knee valgus, patellofemoral load, and Achilles tendon stress\n• <38° DF (weight-bearing lunge test): associated with elevated injury risk\n• Assess DF in weight-bearing lunge test — functional measure more relevant than non-weight-bearing" },

  { id:"af_fm03", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Functional Mechanics",
    front:"What is the single leg heel raise test and what does failure indicate (5)?",
    back:"• Patient performs maximum single leg heel raises to failure\n• Normative: >25 reps at bodyweight — failure <25 indicates plantarflexor deficit\n• Achilles tendon rupture: unable to perform any — Thompson test confirms\n• Achilles tendinopathy: painful but able to complete — use as load monitoring tool\n• TPTD: heel fails to invert during raise — tibialis posterior not functioning" },

  { id:"af_fm04", deck:"anatomy", domain:"Ankle & Foot", subtopic:"Functional Mechanics",
    front:"What is chronic ankle instability and what structures contribute to it (5)?",
    back:"• Persistent instability and giving way after lateral ankle sprain\n• Mechanical: ligamentous laxity (ATFL, CFL) — structural deficit\n• Functional: proprioceptive deficit, peroneal muscle reaction time delay\n• Both components must be addressed in rehab — balance + perturbation training essential\n• Failure of conservative management after 3–6 months → Brostrom reconstruction" },

  { id:"af_fm05", deck:"clinical", domain:"Clinical Pearls", subtopic:"Functional Mechanics",
    front:"The Ottawa Ankle Rule and when does it indicate X-ray: x-ray indicated if, or, and, sensitivity ~98% for fracture, apply within 10 days (5)?",
    back:"• X-ray indicated if: bony tenderness at posterior tip or distal 6cm of fibula OR tibia\n• OR: bony tenderness at navicular OR base of 5th metatarsal\n• AND: unable to weight bear (4 steps) immediately after injury or in clinic\n• Sensitivity ~98% for fracture — negative Ottawa essentially rules out fracture\n• Apply within 10 days of injury — sensitivity reduces with delayed presentation" },
];

const CERVICAL_BATCH = [

  // ── BONY ANATOMY ──────────────────────────────────────────────

  { id:"cx_b01", deck:"anatomy", domain:"Cervical Spine", subtopic:"Bony Anatomy",
    front:"C1 (atlas) and C2 (axis) anatomically unique compared to C3–C7: c1, c2, oa joint, aa joint, no disc between c1/c2 (5)?",
    back:"• C1: no vertebral body, no spinous process — ring-shaped; articulates with occiput (OA joint)\n• C2: has dens (odontoid process) projecting superiorly — articulates with C1 anterior arch\n• OA joint: allows ~50% of cervical flexion/extension\n• AA joint: allows ~50% of cervical rotation\n• No disc between C1/C2 — purely synovial joints", link:"https://www.kenhub.com/en/library/anatomy/atlas-c1" },

  { id:"cx_b02", deck:"anatomy", domain:"Cervical Spine", subtopic:"Bony Anatomy",
    front:"What is the foramen transversarium and what passes through it (4)?",
    back:"• Bony foramen in the transverse process of C1–C6 (absent at C7)\n• Vertebral artery passes through C6–C1 foramina bilaterally\n• Osteophytes or disc material can compromise the foramen → vertebral artery irritation\n• Clinical relevance: VBI assessment before cervical manipulation — vertebral artery vulnerability", link:"https://www.kenhub.com/en/library/anatomy/axis-c2" },

  { id:"cx_b03", deck:"anatomy", domain:"Cervical Spine", subtopic:"Bony Anatomy",
    front:"What are uncovertebral joints (Luschka joints) and why are they clinically significant",
    back:"• Lateral bony projections (uncinate processes) on superior surface of C3–C7 vertebral bodies\n• Form uncovertebral joints with inferior surface of vertebra above\n• Guide cervical flexion-extension and limit lateral translation\n• Degenerative osteophytes here narrow the intervertebral foramen\n• Most common cause of cervical radiculopathy from foraminal stenosis" },

  { id:"cx_b04", deck:"anatomy", domain:"Cervical Spine", subtopic:"Bony Anatomy",
    front:"What is the cervical facet joint orientation and what motion does it primarily guide (4)?",
    back:"• Cervical facets oriented at ~45° to horizontal — face superiorly and posteriorly\n• Orientation allows: flexion, extension, rotation, lateral flexion (coupled motion)\n• C2/3–C7: facet joints share load with disc — degeneration of one affects the other\n• Facet orientation changes at CT junction — more horizontal thoracic facets restrict cervical rotation" },

  // ── LIGAMENTS ─────────────────────────────────────────────────

  { id:"cx_l01", deck:"anatomy", domain:"Cervical Spine", subtopic:"Ligaments",
    front:"What is the alar ligament and what motion does it primarily restrain (5)?",
    back:"• Paired ligaments from dens tip to medial occipital condyles\n• Primary restraint: contralateral axial rotation at C0/C1\n• Also limits ipsilateral lateral flexion\n• Injury: high-velocity MVA, RA, Down syndrome — red flag for instability\n• Alar ligament stress test: if positive → refer for imaging before any cervical manipulation" },

  { id:"cx_l02", deck:"anatomy", domain:"Cervical Spine", subtopic:"Ligaments",
    front:"What is the transverse ligament of the atlas and what catastrophic injury results from its failure (5)?",
    back:"• Holds dens against anterior arch of C1 — primary restraint to anterior C1 translation\n• Failure → atlanto-axial instability — dens can compress cervical cord\n• Causes: trauma, RA (pannus erosion), Down syndrome (ligamentous laxity)\n• Screen with Sharp-Purser test — positive = refer urgently\n• Contraindication to cervical manipulation until instability excluded" },

  { id:"cx_l03", deck:"anatomy", domain:"Cervical Spine", subtopic:"Ligaments",
    front:"What is the posterior longitudinal ligament (PLL) and what is its clinical relevance in cervical disc herniation (5)?",
    back:"• Runs posterior to vertebral bodies along anterior spinal canal — C2 to sacrum\n• Broader in cervical spine than lumbar — provides central disc herniation resistance\n• Lateral margins thinner — lateral disc herniations less restrained\n• Ossification of PLL (OPLL): common in Asian populations — causes cervical myelopathy\n• Explains why cervical disc herniations more often paracentral or lateral than central" },

  // ── MUSCLES ───────────────────────────────────────────────────

  { id:"cx_m01", deck:"anatomy", domain:"Cervical Spine", subtopic:"Muscles",
    front:"What are the deep cervical flexors and why are they the primary rehabilitation target in cervical pain (5)?",
    back:"• Longus colli + longus capitis — segmental anterior cervical stabilisers\n• Provide craniocervical flexion and segmental compression — stabilise each cervical segment\n• Selectively inhibited within days of onset of cervical pain or WAD\n• Do not automatically recover with pain resolution — require specific retraining\n• Assessed with craniocervical flexion test (CCFt) — target in all cervical rehab", link:"https://www.kenhub.com/en/library/anatomy/longus-colli-muscle" },

  { id:"cx_m02", deck:"clinical", domain:"Clinical Pearls", subtopic:"Muscles",
    front:"What is the craniocervical flexion test (CCFt) and what does it assess (5)?",
    back:"• Patient supine, performs progressive craniocervical flexion against pressure biofeedback\n• Tests: activation capacity of deep cervical flexors (longus colli + capitis)\n• Positive finding: early activation of superficial flexors (SCM, anterior scalene) compensating\n• Target: 22–26mmHg activation levels with deep flexors dominant\n• Gold standard clinical test for deep cervical flexor function" },

  { id:"cx_m03", deck:"anatomy", domain:"Cervical Spine", subtopic:"Muscles",
    front:"What is the clinical significance of the suboccipital muscles (5)?",
    back:"• Rectus capitis posterior major/minor, obliquus capitis superior/inferior\n• Connect C1/C2 to occiput — fine motor control of upper cervical spine\n• Highest muscle spindle density of any muscle — primary proprioceptive role at OA/AA\n• Suboccipital tightness: contributes to cervicogenic headache and upper cervical restriction\n• Suboccipital release targets C0/C1/C2 — reduces cervicogenic headache frequency", link:"https://www.kenhub.com/en/library/anatomy/suboccipital-muscles" },

  { id:"cx_m04", deck:"anatomy", domain:"Cervical Spine", subtopic:"Muscles",
    front:"What is the role of the sternocleidomastoid in cervical pain presentations (5)?",
    back:"• Unilateral: ipsilateral lateral flexion + contralateral rotation\n• Bilateral: cervical flexion and forward head posture maintenance\n• Overactive in cervical pain — compensates for inhibited deep flexors\n• Palpation: SCM tightness + trigger points = common referral pattern to head (cervicogenic headache)\n• Vestibular referral pattern: SCM trigger points can cause dizziness and nausea", link:"https://www.kenhub.com/en/library/anatomy/sternocleidomastoid-muscle" },

  // ── NEUROLOGICAL LEVELS ───────────────────────────────────────

  { id:"cx_n01", deck:"anatomy", domain:"Cervical Spine", subtopic:"Neurological Levels",
    front:"C5 nerve root: myotome, reflex, dermatomal distribution (5)?",
    back:"• Myotome: deltoid (shoulder abduction) + biceps (elbow flexion)\n• Reflex: biceps reflex\n• Dermatomal: lateral arm (regimental badge area)\n• Common cause: C4/5 disc herniation or C4/5 foraminal stenosis\n• Presentation: shoulder abduction weakness + lateral arm paraesthesia" },

  { id:"cx_n02", deck:"anatomy", domain:"Cervical Spine", subtopic:"Neurological Levels",
    front:"C6 nerve root: myotome, reflex, dermatomal distribution (5)?",
    back:"• Myotome: wrist extensors (ECRL/ECRB) + biceps\n• Reflex: brachioradialis reflex\n• Dermatomal: lateral forearm + thumb + index finger\n• Most common cervical radiculopathy level (C5/6 disc)\n• Mimics: lateral epicondylalgia, CTS — differentiate with Spurling's + ULNT1" },

  { id:"cx_n03", deck:"anatomy", domain:"Cervical Spine", subtopic:"Neurological Levels",
    front:"C7 nerve root: myotome, reflex, dermatomal distribution (5)?",
    back:"• Myotome: wrist flexors + triceps (elbow extension) + finger extensors\n• Reflex: triceps reflex\n• Dermatomal: posterior arm + middle finger\n• Second most common cervical radiculopathy level (C6/7 disc)\n• Presentation: triceps weakness + middle finger paraesthesia + triceps reflex loss" },

  { id:"cx_n04", deck:"anatomy", domain:"Cervical Spine", subtopic:"Neurological Levels",
    front:"C8 nerve root: myotome, reflex, dermatomal distribution (5)?",
    back:"• Myotome: finger flexors (FDP, FDS) + intrinsic hand muscles\n• Reflex: no reliable reflex\n• Dermatomal: medial forearm + little finger + ulnar ring finger\n• Mimics: ulnar nerve pathology — differentiate: C8 = proximal sensory change + neck pain; ulnar = Guyon's/cubital\n• C7/T1 disc herniation — less common than C5/6 and C6/7" },

  { id:"cx_n05", deck:"anatomy", domain:"Cervical Spine", subtopic:"Neurological Levels",
    front:"Cervical myelopathy and what are the key clinical signs: compression of the cervical, signs, umn signs, myelopathy hand, red flag (5)?",
    back:"• Compression of the cervical spinal cord — upper motor neurone syndrome\n• Signs: bilateral hand clumsiness, gait disturbance, Lhermitte's sign (electric shock with flexion)\n• UMN signs: hyperreflexia, Hoffmann's sign, Babinski, clonus\n• Myelopathy hand: inability to rapidly open and close fist\n• Red flag — urgent MRI and neurosurgical referral; physio treatment contraindicated" },

  // ── SPECIAL TESTS ─────────────────────────────────────────────

  { id:"cx_st01", deck:"clinical", domain:"Clinical Pearls", subtopic:"Special Tests",
    front:"Spurling's test: what does it do, sensitivity, specificity, and clinical use (4)?",
    back:"• Axial load + ipsilateral lateral flexion → narrows ipsilateral foramen → reproduces radicular symptoms\n• Sensitivity: 0.30–0.50 (poor rule-out) | Specificity: 0.74–0.97 (good rule-in)\n• Positive test with high specificity: confirms suspected radiculopathy\n• Not useful for screening — use to confirm when radiculopathy already suspected" },

  { id:"cx_st02", deck:"clinical", domain:"Clinical Pearls", subtopic:"Special Tests",
    front:"What is the cervical distraction test and what does a positive result indicate (5)?",
    back:"• Manual axial traction applied to cervical spine in supine\n• Positive: reduction or abolition of radicular symptoms with distraction\n• Indicates: foraminal compression is contributing to radicular symptoms\n• Sensitivity 0.44, Specificity 0.90 — use to confirm radiculopathy, not screen\n• Positive distraction + positive Spurling's = strong clinical evidence of cervical radiculopathy" },

  { id:"cx_st03", deck:"clinical", domain:"Clinical Pearls", subtopic:"Special Tests",
    front:"What is the flexion-rotation test (FRT) and what does it assess (5)?",
    back:"• Cervical fully flexed, then passive rotation left and right\n• Isolates C1/C2 rotation — upper cervical locks out lower segments in full flexion\n• Positive: >10° asymmetry or reproduction of headache\n• Sensitivity 0.91, Specificity 0.90 for C1/C2 dysfunction in cervicogenic headache\n• Best single clinical test for cervicogenic headache — use routinely in headache presentations" },

  { id:"cx_st04", deck:"clinical", domain:"Clinical Pearls", subtopic:"Special Tests",
    front:"What are the 5D's and 3N's of vertebrobasilar insufficiency (VBI) and when do they apply (5)?",
    back:"• 5D's: dizziness, diplopia, dysarthria, dysphagia, drop attacks\n• 3N's: nausea, nystagmus, numbness (face or bilateral)\n• Any combination during cervical assessment = red flag for VBI\n• Screen before cervical manipulation — positive history = contraindication\n• VBI symptoms with cervical rotation: vertebral artery compromise at C1/C2" },

  // ── FUNCTIONAL MECHANICS ──────────────────────────────────────

  { id:"cx_fm01", deck:"anatomy", domain:"Cervical Spine", subtopic:"Functional Mechanics",
    front:"Cervical coupled motion: C2-C7 pattern, C0/C1 exception, clinical application, and altered coupling significance (4)?",
    back:"• C2–C7: lateral flexion and rotation are coupled — occur together due to facet orientation\n• Right lateral flexion couples with right rotation (and vice versa)\n• C0/C1: lateral flexion couples with contralateral rotation\n• Clinical: assess coupled motion restriction — manual therapy targets restricted coupled motion\n• Altered coupling pattern may indicate segmental instability or facet pathology" },

  { id:"cx_fm02", deck:"anatomy", domain:"Cervical Spine", subtopic:"Functional Mechanics",
    front:"Forward head posture: load increase per cm, disc and facet loading, muscle changes, and evidence caveat re: pain (4)?",
    back:"• Each 2.5cm of anterior head translation increases effective head weight by ~4.5kg\n• Increases compressive load on lower cervical discs and facets\n• Lengthens and weakens deep cervical flexors — increases superficial flexor activity\n• Increases suboccipital compression — contributes to cervicogenic headache\n• Not directly causally linked to pain — highly prevalent in asymptomatic population" },

  { id:"cx_fm03", deck:"clinical", domain:"Clinical Pearls", subtopic:"Functional Mechanics",
    front:"The clinical pattern of cervicogenic headache vs migraine — key differentiating features: cervicogenic, migraine, key test, both can coexist (4)?",
    back:"• Cervicogenic: unilateral, non-throbbing, neck → occiput → frontotemporal; provoked by neck movement or sustained posture; restricted cervical ROM; positive FRT\n• Migraine: throbbing, photophobia/phonophobia, nausea, aura; not provoked by neck movement\n• Key test: FRT positive = cervicogenic headache until proven otherwise\n• Both can coexist — treat cervicogenic component and reassess migraine frequency" },

  { id:"cx_fm04", deck:"clinical", domain:"Clinical Pearls", subtopic:"Functional Mechanics",
    front:"The whiplash injury mechanism and why does the WAD classification matter for management: mechanism, wad i, wad ii, wad iii, wad iv, wad grade guides (6)?",
    back:"• Mechanism: rapid cervical flexion-extension — injures soft tissue, facet joints, discs\n• WAD I: neck pain, no physical signs\n• WAD II: neck pain + musculoskeletal signs (restricted ROM, tenderness)\n• WAD III: neck pain + neurological signs (radiculopathy)\n• WAD IV: fracture or dislocation\n• WAD grade guides: imaging threshold, early active vs protected management, prognosis" },

  { id:"cx_fm05", deck:"clinical", domain:"Clinical Pearls", subtopic:"Functional Mechanics",
    front:"What psychosocial factors in WAD predict poor recovery (6)?",
    back:"• High initial pain intensity (NRS >5 at presentation)\n• High pain catastrophising (PCS >30)\n• Post-traumatic stress symptoms\n• Cold hyperalgesia at 3 months post-injury\n• Compensation claim involvement — associated with slower recovery\n• These factors outpredict imaging findings for long-term outcome in WAD" },
];

const THORACIC_BATCH = [

  { id:"th_b01", deck:"anatomy", domain:"Thoracic Spine", subtopic:"Bony Anatomy",
    front:"What is the facet joint orientation in the thoracic spine and what motion does it allow and restrict (4)?",
    back:"• Thoracic facets: ~60° to horizontal, facing posteriorly and laterally\n• Allows: rotation (greatest in thoracic spine — up to 35° total)\n• Restricts: flexion and extension (rib cage + facet orientation limit sagittal motion)\n• Clinical: thoracic rotation restriction is the primary movement impairment to address in shoulder and cervical presentations" },

  { id:"th_b02", deck:"anatomy", domain:"Thoracic Spine", subtopic:"Bony Anatomy",
    front:"What is the costovertebral joint and what is its clinical relevance (5)?",
    back:"• Articulation between rib head and thoracic vertebral body + transverse process\n• Restricted costovertebral motion = restricted thoracic rotation and lateral flexion\n• Rib dysfunction: localised thoracic pain, sharp with deep breath or rotation\n• Responds well to costovertebral joint mobilisation or manipulation\n• Must differentiate from pleuritic chest pain — respiratory component to pain is key red flag" },

  { id:"th_b03", deck:"clinical", domain:"Clinical Pearls", subtopic:"Bony Anatomy",
    front:"What is Scheuermann's disease and who does it affect (5)?",
    back:"• Structural kyphosis from vertebral body wedging — >5° wedging across ≥3 consecutive vertebrae\n• Affects adolescents during growth spurts — most common cause of structural kyphosis in young people\n• Presents: thoracic kyphosis that does not correct on extension\n• Management: physiotherapy for postural muscle strength; bracing in severe cases\n• Differentiates from postural kyphosis: postural corrects on extension, Scheuermann's does not" },

  { id:"th_fm01", deck:"anatomy", domain:"Thoracic Spine", subtopic:"Functional Mechanics",
    front:"Why does thoracic hypomobility contribute to both cervical and shoulder pathology (4)?",
    back:"• Thoracic extension contributes to cervical extension range — restriction loads cervical segments\n• Thoracic kyphosis: anterior scapular tipping, reduced upward rotation, reduced subacromial space\n• Compensation for thoracic stiffness shifts load to adjacent regions — cervical and lumbar\n• Thoracic mobilisation before cervical or shoulder treatment improves immediate range in both regions" },

  { id:"th_fm02", deck:"anatomy", domain:"Thoracic Spine", subtopic:"Functional Mechanics",
    front:"What is thoracic outlet syndrome (TOS) and what structures can compress the neurovascular bundle (5)?",
    back:"• Compression of brachial plexus, subclavian artery, or vein between clavicle and 1st rib\n• Compression sites: scalene triangle (neurogenic most common), costoclavicular space, pectoralis minor tunnel\n• Neurogenic TOS: C8/T1 distribution — medial forearm + hand symptoms\n• Vascular TOS: pallor, coldness, absent radial pulse with provocation\n• Roos test (elevated arm stress test): 3 minutes ABD + ER → reproduces symptoms" },

  { id:"th_fm03", deck:"anatomy", domain:"Thoracic Spine", subtopic:"Functional Mechanics",
    front:"What is the clinical significance of thoracic rotation for rotational sport athletes (4)?",
    back:"• Throwing, golf, tennis, cricket require 40–60° thoracic rotation per stroke\n• Thoracic rotation restriction compensated by excessive lumbar rotation — elevated disc and facet load\n• Thoracic rotation also contributes to shoulder ER range in overhead athletes\n• Priority: restore thoracic rotation before addressing glenohumeral or lumbar pathology in rotational athletes" },

  { id:"th_cl01", deck:"clinical", domain:"Clinical Pearls", subtopic:"Clinical",
    front:"What are the key red flags for serious thoracic pathology (8)?",
    back:"• Constant progressive pain unrelated to posture or movement\n• Night pain waking from sleep\n• History of malignancy\n• Age >50 with new thoracic pain\n• Unexplained weight loss\n• Fever or systemic illness\n• Neurological signs (myelopathy, bladder/bowel)\n• Any of these: urgent imaging and medical referral — do not treat as mechanical" },

  { id:"th_cl02", deck:"clinical", domain:"Clinical Pearls", subtopic:"Clinical",
    front:"A rib stress fracture and who is at risk: fatigue fracture from repetitive loading, at risk, presentation, imaging, management (5)?",
    back:"• Fatigue fracture from repetitive loading — most common ribs 4–9\n• At risk: rowers (posterior ribs from serratus anterior pull), golfers (ribs 4–6 from forced rotation), coughing\n• Presentation: localised rib pain, sharp with deep breath, cough, or rotation\n• Imaging: plain X-ray often misses early — bone scan or MRI more sensitive\n• Management: relative rest, pain-guided return to load — 6–8 weeks typical" },
];

const LUMBAR_BATCH = [

  // ── BONY ANATOMY ──────────────────────────────────────────────

  { id:"lx_b01", deck:"anatomy", domain:"Lumbar Spine", subtopic:"Bony Anatomy",
    front:"How does lumbar facet joint orientation change from L1 to L5 and what is the clinical implication (4)?",
    back:"• L1/2: facets ~45° to coronal plane — allow some rotation\n• L4/5 and L5/S1: facets approach sagittal plane — restrict rotation, guide flexion/extension\n• More sagittal facets at L4/5 and L5/S1: higher rotational stress → higher disc injury risk\n• Explains why L4/5 and L5/S1 are the most common levels for disc herniation" },

  { id:"lx_b02", deck:"anatomy", domain:"Lumbar Spine", subtopic:"Bony Anatomy",
    front:"What is the intervertebral disc structure and how does load distribution change with posture",
    back:"• Annulus fibrosus (outer collagen rings) + nucleus pulposus (central hydrophilic gel)\n• Disc bears ~80% compressive load in neutral standing\n• Flexion: increases anterior disc compression + posterior nucleus migration — increases annular tension posteriorly\n• Extension: shifts load posteriorly to facets (up to 30%)\n• Disc degeneration → load shifts to facets → facet hypertrophy" },

  { id:"lx_b03", deck:"anatomy", domain:"Lumbar Spine", subtopic:"Bony Anatomy",
    front:"Spondylolysis and what population is most at risk: stress fracture of the, most at risk, presentation, imaging, management (5)?",
    back:"• Stress fracture of the pars interarticularis — most common at L5\n• Most at risk: adolescent athletes in extension-loaded sports (gymnastics, cricket fast bowling, football)\n• Presentation: unilateral lumbar pain worse with extension, single leg extension test positive\n• Imaging: CT most sensitive; MRI (SPECT/CT) shows bone marrow oedema in active stress reaction\n• Management: relative rest, load modification, graduated return over 3–6 months" },

  { id:"lx_b04", deck:"anatomy", domain:"Lumbar Spine", subtopic:"Bony Anatomy",
    front:"What is spondylolisthesis and how does grading affect management (5)?",
    back:"• Anterior slippage of one vertebra on the one below — L4/5 or L5/S1 most common\n• Meyerding grading: Grade I (<25% slip), II (25–50%), III (50–75%), IV (>75%)\n• Grade I–II: conservative management — core stability, extension avoidance in acute phase\n• Grade III–IV or progressive neurological deficit: surgical referral\n• Isthmic (pars defect) vs degenerative (facet OA) — different pathomechanism, same clinical approach" },

  // ── MUSCLES ───────────────────────────────────────────────────

  { id:"lx_m01", deck:"anatomy", domain:"Lumbar Spine", subtopic:"Muscles",
    front:"What is multifidus and why is it the primary rehabilitation target in lumbar pain (5)?",
    back:"• Deep segmental extensor — runs from sacrum to C2, largest at lumbar levels\n• Provides intersegmental stiffness and control — not a prime mover\n• Selectively atrophies within days of LBP onset — does not spontaneously recover with pain resolution\n• Atrophy visible on MRI cross-section at affected levels\n• Target: low-load isometric co-contraction early, progress to functional loading", link:"https://www.kenhub.com/en/library/anatomy/multifidus-muscle" },

  { id:"lx_m02", deck:"anatomy", domain:"Lumbar Spine", subtopic:"Muscles",
    front:"What is the function of transversus abdominis in lumbar stability and how is it assessed (5)?",
    back:"• Deepest abdominal layer — circumferential orientation\n• Contraction → increases intra-abdominal pressure + thoracolumbar fascia tension → lumbar stiffness\n• Feedforward activation: fires before limb movement in healthy individuals — delayed in LBP\n• Assessment: real-time ultrasound or clinical drawing-in manoeuvre\n• Target early in LBP rehab — restores feedforward control before functional loading", link:"https://www.kenhub.com/en/library/anatomy/transversus-abdominis-muscle" },

  { id:"lx_m03", deck:"anatomy", domain:"Lumbar Spine", subtopic:"Muscles",
    front:"Thoracolumbar fascia: layer attachments, hydraulic amplifier mechanism, LD-gluteus cross pattern, and WorkCover relevance (4)?",
    back:"• Posterior layer: attachment for LD, gluteus maximus, transversus abdominis (via lateral raphe)\n• Creates hydraulic amplifier effect — IAP increases TLF tension → lumbar extensor support\n• LD–gluteus maximus cross pattern: key lumbopelvic load transfer mechanism during gait\n• Disruption: impaired force transfer → increased lumbar shear load\n• Relevant in WorkCover manual handling claims — explains global trunk loading requirement" },

  { id:"lx_m04", deck:"anatomy", domain:"Lumbar Spine", subtopic:"Muscles",
    front:"Quadratus lumborum and what is its clinical role: origin, action, innervation, ql trigger points, overactive in hip abductor weakness (5)?",
    back:"• Origin: posterior iliac crest | Insertion: 12th rib + L1–L4 transverse processes\n• Action: ipsilateral lateral flexion; bilateral = lumbar extension; hip hiker in gait\n• Innervation: T12–L4 ventral rami\n• QL trigger points: common in LBP — refer to lateral hip and groin\n• Overactive in hip abductor weakness — compensates during single leg stance", link:"https://www.kenhub.com/en/library/anatomy/quadratus-lumborum-muscle" },

  // ── NEUROLOGICAL LEVELS ───────────────────────────────────────

  { id:"lx_n01", deck:"anatomy", domain:"Lumbar Spine", subtopic:"Neurological Levels",
    front:"L4 nerve root: myotome, reflex, dermatomal distribution, and common disc level (5)?",
    back:"• Myotome: tibialis anterior (dorsiflexion) + quadriceps (knee extension)\n• Reflex: patellar reflex\n• Dermatomal: medial lower leg + medial foot\n• Common disc: L3/L4 herniation\n• Mimics: femoral nerve injury (same myotome and reflex) — differentiate with straight leg raise and femoral nerve stretch" },

  { id:"lx_n02", deck:"anatomy", domain:"Lumbar Spine", subtopic:"Neurological Levels",
    front:"L5 nerve root: myotome, reflex, dermatomal distribution, and common disc level (5)?",
    back:"• Myotome: EHL (big toe extension) + tibialis anterior + gluteus medius\n• Reflex: no reliable reflex (medial hamstring inconsistent)\n• Dermatomal: dorsum of foot + 1st webspace + lateral lower leg\n• Common disc: L4/L5 herniation\n• L5 weakness: subtle — test EHL strength specifically; foot drop in severe cases" },

  { id:"lx_n03", deck:"anatomy", domain:"Lumbar Spine", subtopic:"Neurological Levels",
    front:"S1 nerve root: myotome, reflex, dermatomal distribution, and common disc level (5)?",
    back:"• Myotome: gastrocnemius/soleus (plantarflexion) + peronei (eversion) + gluteus maximus\n• Reflex: Achilles reflex\n• Dermatomal: lateral and plantar foot + little toe\n• Common disc: L5/S1 herniation\n• Single leg heel raise failure + Achilles reflex loss = S1 radiculopathy until proven otherwise" },

  { id:"lx_n04", deck:"clinical", domain:"Clinical Pearls", subtopic:"Neurological Levels",
    front:"What is cauda equina syndrome and why is it a surgical emergency (6)?",
    back:"• Compression of the cauda equina nerve roots below L1/L2\n• Red flag symptoms: bilateral leg symptoms, saddle anaesthesia, bladder/bowel dysfunction\n• Urinary retention most common — ask specifically: can you feel when your bladder is full?\n• Same-day MRI and emergency surgical decompression required\n• Delay in decompression → permanent bladder, bowel, sexual dysfunction\n• Never send home without excluding CES when these symptoms present" },

  // ── FUNCTIONAL MECHANICS ──────────────────────────────────────

  { id:"lx_fm01", deck:"anatomy", domain:"Lumbar Spine", subtopic:"Functional Mechanics",
    front:"Spinal neutral zone: definition, what increases it, muscular compensation role, and clinical instability pattern (4)?",
    back:"• Region of intervertebral motion around neutral where resistance to movement is minimal\n• Increased neutral zone = spinal instability — more motion with less passive resistance\n• Disc degeneration and ligament injury increase neutral zone\n• Muscle system must compensate for increased neutral zone — explains why stabilisation training works\n• Clinical: instability pattern — symptoms with end-range loading and catching sensations" },

  { id:"lx_fm02", deck:"clinical", domain:"Clinical Pearls", subtopic:"Functional Mechanics",
    front:"What is the SLR test, what does it assess, and what are its diagnostic properties (5)?",
    back:"• Passive hip flexion with knee extended — stretches sciatic nerve and L4/5/S1 nerve roots\n• Sensitivity: 0.73–0.92 (good rule-out) | Specificity: 0.28–0.44 (poor rule-in)\n• Positive: reproduction of radicular leg symptoms below knee at <70° hip flexion\n• Crossed SLR: Sn 0.28, Sp 0.90 — positive = strong rule-in for disc herniation\n• Negative SLR effectively rules out significant nerve root compromise at L4/5 or L5/S1" },

  { id:"lx_fm03", deck:"clinical", domain:"Clinical Pearls", subtopic:"Functional Mechanics",
    front:"What is the Waddell sign battery and how should it be interpreted in WorkCover patients (5)?",
    back:"• 5 non-organic signs: non-anatomic tenderness, simulation (axial load/rotation), distraction (SLR discrepancy), regional (non-dermatomal), overreaction\n• ≥3 positive = significant non-organic component\n• Does NOT mean malingering — consistent with psychological overlay, fear-avoidance, central sensitisation\n• In WorkCover: document objectively and flag in reports — triggers psychosocial screening\n• Always interpret in context of full clinical picture" },

  { id:"lx_fm04", deck:"clinical", domain:"Clinical Pearls", subtopic:"Functional Mechanics",
    front:"What is the McKenzie classification system and what movement principle underlies it (5)?",
    back:"• Classifies LBP into: derangement (most common), dysfunction, postural, other\n• Derangement: directional preference — symptoms centralise with repeated movement in one direction\n• Centralisation: peripheralisation reverses, pain moves from leg/buttock toward lumbar spine\n• Centralisation is a positive prognostic sign — associated with faster recovery\n• Find the direction of preference clinically: repeated flexion or extension — prescribe accordingly" },

  { id:"lx_fm05", deck:"clinical", domain:"Clinical Pearls", subtopic:"Functional Mechanics",
    front:"What are the yellow flags for chronicity in lumbar pain and why do they change management (6)?",
    back:"• Psychosocial: pain catastrophising, fear-avoidance, passive coping, low recovery expectation\n• Occupational: heavy manual work, job dissatisfaction, WorkCover claim\n• Psychological: depression, anxiety, somatisation\n• Screen with: STarT Back, ÖREBRO, FABQ\n• High yellow flag load → 4–5× increased chronicity risk\n• Early psychologically-informed management significantly reduces this risk" },
];

const SIJ_BATCH = [

  { id:"sij_b01", deck:"anatomy", domain:"SIJ & Pelvis", subtopic:"Bony Anatomy",
    front:"What is the sacroiliac joint and how much motion does it normally have (5)?",
    back:"• Articulation between sacral auricular surface and iliac auricular surface\n• Synovial anteriorly, syndesmotic posteriorly — hybrid joint\n• Normal motion: 2–4° rotation and 1–2mm translation — minimal but important\n• Motion decreases with age — fuses partially in older adults\n• Clinical: SIJ dysfunction = altered motion pattern, not gross instability" },

  { id:"sij_b02", deck:"anatomy", domain:"SIJ & Pelvis", subtopic:"Ligaments",
    front:"What is the primary stabilising ligament of the SIJ and what loads does it resist (5)?",
    back:"• Interosseous sacroiliac ligament — strongest ligament in the body\n• Resists shear forces across SIJ during gait and loading\n• Posterior SIJ ligaments resist nutation (anterior sacral rotation)\n• Force closure model: gluteus maximus + thoracolumbar fascia + biceps femoris compress SIJ\n• Form closure (bony) + force closure (muscular) = SIJ stability" },

  { id:"sij_b03", deck:"anatomy", domain:"SIJ & Pelvis", subtopic:"Ligaments",
    front:"What is the sacrotuberous ligament and why is it relevant to SIJ and hamstring pathology (5)?",
    back:"• Runs from sacrum to ischial tuberosity\n• Resists sacral nutation — key SIJ stabiliser\n• Biceps femoris long head partially blends with it — hamstring tension increases SIJ compression\n• Proximal hamstring tendinopathy: pain at ischial tuberosity can co-exist with SIJ dysfunction\n• Clinical: assess both SIJ and proximal hamstring in deep buttock pain presentations" },

  { id:"sij_cl01", deck:"clinical", domain:"Clinical Pearls", subtopic:"Clinical",
    front:"What is the best clinical test cluster for SIJ pain and what constitutes a positive cluster",
    back:"• Laslett cluster (2005): distraction, thigh thrust, FABER, compression, sacral thrust\n• ≥3 of 5 positive: LR+ 4.16 — significant increase in probability of SIJ pain\n• Single tests: poor accuracy — clusters outperform individual tests\n• Thigh thrust: most sensitive single test (Sn 0.88)\n• No imaging finding reliably confirms SIJ as pain source — clinical cluster is primary diagnostic tool" },

  { id:"sij_cl02", deck:"clinical", domain:"Clinical Pearls", subtopic:"Clinical",
    front:"Osteitis pubis and what population is most commonly affected: stress-related degeneration of the pubic, population, presentation, imaging, management (5)?",
    back:"• Stress-related degeneration of the pubic symphysis and surrounding soft tissue\n• Population: footballers, soccer players, distance runners — high adductor and rectus abdominis load\n• Presentation: groin pain bilateral or unilateral, aggravated by kicking, sprinting, change of direction\n• Imaging: bone marrow oedema at pubic symphysis on MRI\n• Management: load reduction, adductor and hip flexor strengthening, graduated return 8–16 weeks" },

  { id:"sij_m01", deck:"anatomy", domain:"SIJ & Pelvis", subtopic:"Muscles",
    front:"What is the pelvic floor and why is it relevant to lumbopelvic stability (5)?",
    back:"• Group of muscles forming the base of the pelvis — levator ani, coccygeus, external sphincters\n• Co-activates with TA and multifidus during trunk loading — part of the deep stabilising system\n• Pelvic floor dysfunction: associated with LBP, SIJ pain, urinary incontinence\n• Assess in all postpartum patients with LBP or SIJ pain\n• Pelvic floor retraining + lumbar stabilisation: combined approach outperforms either alone" },

  { id:"sij_fm01", deck:"anatomy", domain:"SIJ & Pelvis", subtopic:"Functional Mechanics",
    front:"What is the active straight leg raise test and what does it assess (5)?",
    back:"• Patient supine, raise straight leg 20cm, rate effort/pain\n• Positive: heavy or painful — indicates impaired lumbopelvic force transfer\n• Manual compression of pelvis during test: reduces symptoms = confirms SIJ force closure deficit\n• Sensitive for posterior pelvic girdle pain in pregnancy and postpartum\n• Negative ASLR: effectively rules out posterior pelvic girdle pain as primary diagnosis" },
];

const NEURO_BATCH = [

  // ── BRACHIAL PLEXUS ───────────────────────────────────────────

  { id:"nr_bp01", deck:"anatomy", domain:"Neuroanatomy", subtopic:"Brachial Plexus",
    front:"The five terminal branches of the brachial plexus and their root levels: musculocutaneous, median, ulnar, radial, axillary (5)?",
    back:"• Musculocutaneous: C5–C7 — elbow flexion + lateral forearm sensation\n• Median: C6–T1 — wrist flexion, pronation, lateral hand intrinsics\n• Ulnar: C8–T1 — hand intrinsics (medial), grip\n• Radial: C5–T1 — elbow/wrist/finger extension, dorsal hand sensation\n• Axillary: C5–C6 — deltoid + teres minor, regimental badge sensation", link:"https://www.kenhub.com/en/library/anatomy/brachial-plexus" },

  { id:"nr_bp02", deck:"anatomy", domain:"Neuroanatomy", subtopic:"Brachial Plexus",
    front:"The organisation of the brachial plexus from roots to terminal branches? (5 levels): roots, trunks, divisions, cords, terminal branches (5)?",
    back:"• Roots: C5, C6, C7, C8, T1\n• Trunks: upper (C5/6), middle (C7), lower (C8/T1)\n• Divisions: anterior and posterior from each trunk\n• Cords: lateral, medial, posterior (named by position relative to axillary artery)\n• Terminal branches: musculocutaneous, median, ulnar, radial, axillary", link:"https://www.kenhub.com/en/library/anatomy/brachial-plexus" },

  { id:"nr_bp03", deck:"anatomy", domain:"Neuroanatomy", subtopic:"Brachial Plexus",
    front:"An Erb's palsy and what nerve roots are involved: upper brachial plexus injury, mechanism, deficit, muscles lost, birth trauma most common cause (5)?",
    back:"• Upper brachial plexus injury — C5/C6 roots or upper trunk\n• Mechanism: forced shoulder depression + neck lateral flexion away (traction)\n• Deficit: waiter's tip position — shoulder IR + adduction + elbow extension + forearm pronation\n• Muscles lost: deltoid, supraspinatus, infraspinatus, biceps, brachioradialis\n• Birth trauma most common cause; tackle injuries in rugby also common", link:"https://www.kenhub.com/en/library/anatomy/brachial-plexus" },

  { id:"nr_bp04", deck:"anatomy", domain:"Neuroanatomy", subtopic:"Brachial Plexus",
    front:"What is Klumpke's palsy and what nerve roots are involved (5)?",
    back:"• Lower brachial plexus injury — C8/T1 roots or lower trunk\n• Mechanism: forced arm abduction — overhead traction\n• Deficit: claw hand + intrinsic hand muscle wasting + Horner's syndrome (if T1 rami involved)\n• Muscles lost: intrinsics, FDP (medial), FPL\n• Horner's syndrome (ptosis, miosis, anhidrosis): T1 sympathetic fibres affected — indicates root avulsion", link:"https://www.kenhub.com/en/library/anatomy/brachial-plexus" },

  // ── LUMBOSACRAL PLEXUS ────────────────────────────────────────

  { id:"nr_ls01", deck:"anatomy", domain:"Neuroanatomy", subtopic:"Lumbosacral Plexus",
    front:"The five main terminal branches of the lumbosacral plexus: femoral nerve, obturator nerve, sciatic nerve, superior gluteal, inferior gluteal (5)?",
    back:"• Femoral nerve: L2–L4 — quadriceps, hip flexors, anterior thigh + medial lower leg sensation\n• Obturator nerve: L2–L4 — adductors, medial thigh sensation\n• Sciatic nerve: L4–S3 — all below knee muscles, posterior thigh\n• Superior gluteal: L4–S1 — gluteus medius, minimus, TFL\n• Inferior gluteal: L5–S2 — gluteus maximus", link:"https://www.kenhub.com/en/library/anatomy/lumbosacral-plexus" },

  { id:"nr_ls02", deck:"anatomy", domain:"Neuroanatomy", subtopic:"Lumbosacral Plexus",
    front:"What is the common peroneal nerve, where is it vulnerable, and what deficit results from injury (5)?",
    back:"• Branch of sciatic nerve — divides at popliteal fossa\n• Most vulnerable: fibular neck — compressed by plaster cast, prolonged leg crossing\n• Deficit: foot drop (DF loss), toe extension loss, eversion loss\n• Sensory: dorsum of foot + lateral lower leg\n• Differentiates from L4/L5 radiculopathy: no lumbar symptoms, negative SLR, tibial nerve function intact", link:"https://www.kenhub.com/en/library/anatomy/common-fibular-nerve" },

  { id:"nr_ls03", deck:"anatomy", domain:"Neuroanatomy", subtopic:"Lumbosacral Plexus",
    front:"What is the femoral nerve stretch test and what does it assess (5)?",
    back:"• Patient prone, examiner passively flexes knee — stretches femoral nerve and L2/3/4 roots\n• Positive: reproduction of anterior thigh pain or radicular symptoms\n• Assesses: L2/3/4 nerve root irritation — upper lumbar disc herniation\n• Sensitivity 0.84, Specificity 0.83 for upper lumbar radiculopathy\n• Complements SLR which tests L4/5/S1 — together cover full lumbar nerve root assessment", link:"https://www.kenhub.com/en/library/anatomy/femoral-nerve" },

  // ── PERIPHERAL NERVE VULNERABILITY ───────────────────────────

  { id:"nr_pn01", deck:"anatomy", domain:"Neuroanatomy", subtopic:"Peripheral Nerves",
    front:"What are the Sunderland nerve injury classifications and what do they mean for prognosis? (5 grades)",
    back:"• Grade I (neurapraxia): conduction block, no structural damage — full recovery days to weeks\n• Grade II (axonotmesis): axon disruption, endoneurium intact — good recovery, 1mm/day regrowth\n• Grade III: axon + endoneurium disrupted — incomplete recovery, 1mm/day but misdirection risk\n• Grade IV: only epineurium intact — poor recovery without surgery\n• Grade V (neurotmesis): complete division — surgical repair required" },

  { id:"nr_pn02", deck:"anatomy", domain:"Neuroanatomy", subtopic:"Peripheral Nerves",
    front:"What is the rate of peripheral nerve regeneration and how do you calculate expected recovery time (5)?",
    back:"• Regeneration rate: ~1mm/day (or ~1 inch/month)\n• Calculate: distance from injury to target muscle / 1mm per day = approximate recovery time\n• Add: 4–6 weeks for initial delay before regeneration begins\n• Recovery of sensation before motor: sensory fibres smaller, remyelinate faster\n• Tinel's sign tracks regeneration: moves distally as axons advance" },

  { id:"nr_pn03", deck:"anatomy", domain:"Neuroanatomy", subtopic:"Peripheral Nerves",
    front:"What is the double crush phenomenon and why is it clinically important (5)?",
    back:"• A nerve compressed at one site is more vulnerable to compression at a second site\n• Axoplasmic flow disrupted proximally → distal segment more susceptible to pressure\n• Example: C6 radiculopathy + CTS coexisting — both contributing to lateral hand symptoms\n• Clinical: treat proximal lesion first; if distal symptoms persist, address separately\n• Common: cervical radiculopathy + CTS, thoracic outlet + cubital tunnel" },

  // ── NEURODYNAMICS ─────────────────────────────────────────────

  { id:"nr_nd01", deck:"clinical", domain:"Clinical Pearls", subtopic:"Neurodynamics",
    front:"Neurodynamic testing: two mechanical properties assessed, structural differentiation principle, and clinical interpretation (4)?",
    back:"• Intrinsic mobility: nerve slides longitudinally within its bed (sliding/elongation)\n• Extrinsic mobility: nerve bed moves around the nerve — joint and tissue movement\n• Adverse neural tension: nerve cannot accommodate movement → symptoms reproduced with structural differentiation\n• Structural differentiation: changing a distal component alters symptoms = confirms neural source" },

  { id:"nr_nd02", deck:"clinical", domain:"Clinical Pearls", subtopic:"Neurodynamics",
    front:"ULNT1 (median bias): sequence, nerve tested, normal response, and sensitising manoeuvre (5)?",
    back:"• Sequence: shoulder depression → 110° ABD → ER → elbow extension → wrist + finger extension\n• Nerve: median (C6, C7, C8)\n• Normal response: stretch sensation lateral forearm + digits 1–3\n• Sensitising: cervical contralateral lateral flexion → increases symptoms\n• Positive: reproduces symptoms AND structural differentiation alters response", link:"https://www.kenhub.com/en/library/anatomy/median-nerve" },

  { id:"nr_nd03", deck:"clinical", domain:"Clinical Pearls", subtopic:"Neurodynamics",
    front:"ULNT2b (radial bias): key differentiating position and clinical use (5)?",
    back:"• Sequence: shoulder depression → GHJ IR → elbow extension → wrist + finger flexion\n• Nerve: radial nerve (C5–C7)\n• Key differentiator from ULNT1: forearm pronation + wrist flexion (vs supination + extension)\n• Clinical use: differentiates lateral epicondylalgia with radial nerve sensitisation from pure tendinopathy\n• Positive radial ULNT with negative median ULNT = radial nerve involvement", link:"https://www.kenhub.com/en/library/anatomy/radial-nerve" },

  { id:"nr_nd04", deck:"clinical", domain:"Clinical Pearls", subtopic:"Neurodynamics",
    front:"Slump test: sequence and what does it assess compared to SLR (5)?",
    back:"• Sequence: sitting slump → cervical flexion → knee extension → ankle dorsiflexion\n• Sensitising: cervical extension reduces symptoms = confirms neural source\n• Assesses: full length of sciatic nerve and spinal cord — more sensitive than SLR for neural tissue\n• Sn 0.84 for lumbar disc herniation with radiculopathy — superior to SLR sensitivity\n• Use when SLR negative but neural symptoms persist" },
];

const TISSUE_PHYSIOLOGY_BATCH = [

  // ── TISSUE HEALING ────────────────────────────────────────────

  { id:"tp_h01", deck:"anatomy", domain:"Tissue Physiology", subtopic:"Healing",
    front:"The three phases of tissue healing and their timeframes: inflammatory, proliferative, remodelling, clinical (4)?",
    back:"• Inflammatory: 0–72hrs (up to 7 days) — haematoma, cytokine cascade, vasodilation\n• Proliferative: 3 days–6 weeks — type III collagen deposition, disorganised, weak\n• Remodelling: 6 weeks–12–24 months — type III→type I conversion, load-driven fibre alignment\n• Clinical: load during proliferative phase stimulates alignment; too little load = weak tissue" },

  { id:"tp_h02", deck:"anatomy", domain:"Tissue Physiology", subtopic:"Healing",
    front:"Why does ligament healing result in inferior tissue quality compared to the original ligament (5)?",
    back:"• Healed ligament: predominantly type III collagen (vs type I in native ligament)\n• Disorganised fibre arrangement — lower tensile strength than original\n• Never fully remodels to native quality even after 12+ months\n• Explains: higher re-sprain risk after lateral ankle sprain — tissue is mechanically inferior\n• Proprioceptive deficit also persists — mechanical AND neuromuscular deficits require rehabilitation" },

  { id:"tp_h03", deck:"anatomy", domain:"Tissue Physiology", subtopic:"Healing",
    front:"What is the Sunderland Grade I nerve injury (neurapraxia) and what is the expected recovery (5)?",
    back:"• Focal demyelination — conduction block at injury site\n• Axon structurally intact — no wallerian degeneration\n• Full recovery expected: days to weeks\n• Example: Saturday night palsy (radial nerve), common peroneal compression from cast\n• No Tinel's sign — axon intact; distinguishes from Grade II and above" },

  { id:"tp_h04", deck:"anatomy", domain:"Tissue Physiology", subtopic:"Healing",
    front:"What is the difference between articular (hyaline) cartilage and fibrocartilage and why does each have different healing capacity",
    back:"• Hyaline cartilage: type II collagen, avascular, aneural — no intrinsic healing capacity\n• Fibrocartilage (meniscus, labrum, disc): type I + II collagen — peripheral zones vascularised\n• Hyaline cartilage defects: filled with fibrocartilage repair tissue — mechanically inferior\n• Meniscus: peripheral (red zone) heals; central (white zone) does not\n• Implications: cartilage defects are permanent; meniscal repair only viable in red zone" },

  // ── TENDON PHYSIOLOGY ─────────────────────────────────────────

  { id:"tp_t01", deck:"anatomy", domain:"Tissue Physiology", subtopic:"Tendon",
    front:"Mechanotransduction: definition, load variables that drive response, HSR vs eccentric evidence, and loading principle (4)?",
    back:"• Mechanical load → tenocyte deformation → chemical signalling → collagen synthesis\n• Load magnitude, rate, and frequency all influence adaptive response\n• Heavy slow resistance (HSR): superior to eccentric alone for tendinopathy (Beyer 2015)\n• Underloading = failed adaptation; overloading = reactive tendinopathy\n• Clinical: progressive loading is the primary intervention — not rest, not stretching" },

  { id:"tp_t02", deck:"anatomy", domain:"Tissue Physiology", subtopic:"Tendon",
    front:"What are the three stages of tendinopathy and how does each stage change load management (3)?",
    back:"• Reactive: sudden load spike, non-inflammatory cellular response, reversible\n  → Reduce load, isometrics, monitor 24hr response\n• Dysrepair: failed healing attempt, disorganised matrix\n  → Heavy slow resistance, structured loading program\n• Degenerative: permanent matrix disruption, poor reversibility, asymptomatic regions common\n  → Load management, HSR, may not fully resolve — manage rather than cure" },

  { id:"tp_t03", deck:"anatomy", domain:"Tissue Physiology", subtopic:"Tendon",
    front:"What is the 24-hour rule in tendinopathy management and how is it applied (5)?",
    back:"• Pain during exercise: ≤4/10 acceptable if settles within session\n• Post-exercise: symptoms should return to baseline within 24 hours\n• Morning stiffness >20 min: indicates previous day's load was too high\n• If pain >24hrs: reduce volume or intensity — not progressing yet\n• This rule guides load progression more accurately than pain alone" },

  { id:"tp_t04", deck:"clinical", domain:"Clinical Pearls", subtopic:"Tendon",
    front:"The effect of corticosteroid injection on tendon tissue: short-term, medium-term, long-term, tendon structure, guideline (5)?",
    back:"• Short-term: reduces pain (3–6 weeks) — superior to other treatments at 6 weeks\n• Medium-term: no benefit over placebo at 6–12 months\n• Long-term: may be inferior to exercise — higher recurrence rate\n• Tendon structure: collagen disorganisation and cell toxicity with repeated injections\n• Guideline: maximum 1–2 injections; never inject directly into tendon substance" },

  // ── BONE PHYSIOLOGY ───────────────────────────────────────────

  { id:"tp_b01", deck:"anatomy", domain:"Tissue Physiology", subtopic:"Bone",
    front:"Wolff's Law: principle, cellular mechanism, WBAT evidence, stress shielding consequence (4)?",
    back:"• Bone remodels in response to the mechanical demands placed upon it\n• Osteocytes detect strain via lacunocanalicular network → osteoblast activation\n• WBAT post-fracture: superior to immobilisation for bone adaptation and healing\n• Stress shielding from offloading: cortical atrophy over time\n• Application: progressive loading drives bone adaptation — underpins bone stress injury rehab" },

  { id:"tp_b02", deck:"anatomy", domain:"Tissue Physiology", subtopic:"Bone",
    front:"The bone stress injury continuum and how does imaging severity guide load management: grade i–ii, grade iii, grade iv, high-risk sites, low-risk sites (5)?",
    back:"• Grade I–II: periosteal reaction on MRI, no cortical involvement — reduce load, cross-train, return 4–6 weeks\n• Grade III: endosteal oedema, partial cortical involvement — NWB or protected WB, 6–10 weeks\n• Grade IV: cortical fracture line — NWB, surgical consideration, 10–16 weeks\n• High-risk sites: navicular, femoral neck, anterior tibial cortex — treat as Grade III/IV regardless\n• Low-risk sites: posteromedial tibia, fibula — more conservative management acceptable" },

  // ── MUSCLE PHYSIOLOGY ─────────────────────────────────────────

  { id:"tp_mu01", deck:"anatomy", domain:"Tissue Physiology", subtopic:"Muscle",
    front:"Length-tension relationship: optimal length concept, active insufficiency, passive insufficiency, and biarticular implication (4)?",
    back:"• Muscle generates maximum force at optimal (resting) length — neither too short nor too long\n• Too short: active insufficiency (e.g. hip flexors in deep squat if already shortened)\n• Too long: passive insufficiency (e.g. hamstrings in full hip flexion + knee extension)\n• Clinical: position a muscle at optimal length for max force during strengthening\n• Biarticular muscles: position at one joint affects force at the other — consider in exercise selection" },

  { id:"tp_mu02", deck:"anatomy", domain:"Tissue Physiology", subtopic:"Muscle",
    front:"What is the difference between Type I and Type II muscle fibres and what is the clinical relevance",
    back:"• Type I (slow twitch): fatigue resistant, aerobic, postural — stabilisers (multifidus, soleus, VMO)\n• Type II (fast twitch): high force, fatigue quickly, anaerobic — power muscles (quads, glutes)\n• Atrophy: Type II atrophies faster with disuse; Type I more resistant\n• Training specificity: low-load endurance trains Type I; heavy resistance trains Type II\n• WorkCover: early rehab targets Type I endurance; RTW loading requires Type II capacity" },

  { id:"tp_mu03", deck:"anatomy", domain:"Tissue Physiology", subtopic:"Muscle",
    front:"What is delayed onset muscle soreness (DOMS), when does it peak, and what causes it (5)?",
    back:"• Muscle soreness peaking 24–72 hours after unaccustomed eccentric exercise\n• Mechanism: myofibrillar disruption → inflammatory response → sensitisation\n• Not lactic acid — lactate clears within 1 hour of exercise\n• Repeated bout effect: second bout of same exercise produces significantly less DOMS\n• Clinical relevance: warn patients starting new exercise programs; DOMS ≠ injury or tendinopathy flare" },

  { id:"tp_mu04", deck:"anatomy", domain:"Tissue Physiology", subtopic:"Muscle",
    front:"What is the difference between a Grade I, II, and III muscle strain and what does each mean for return to sport (5)?",
    back:"• Grade I: <10% fibres torn, minimal strength loss — RTS 1–2 weeks\n• Grade II: partial tear, significant strength loss, palpable defect possible — RTS 4–8 weeks\n• Grade III: complete rupture, loss of function, visible/palpable defect — RTS 3–6 months (surgical consideration)\n• Criteria-based RTS: pain-free + strength symmetry >90% + functional testing — not time-based\n• Re-injury rate highest in first 2 weeks of return regardless of grade" },
];

const CLINICAL_PATTERNS_BATCH = [
  { id:"cp_sh_rct01", deck:"clinical", domain:"Shoulder", subtopic:"Rotator Cuff Tendinopathy",
    front:"A 45-year-old painter has gradual onset lateral shoulder pain aggravated by overhead work and lying on the shoulder at night. What is the most likely diagnosis and first assessment priority (4)?",
    back:"• Rotator cuff tendinopathy (supraspinatus most common)\n• First priority: differentiate tendinopathy from partial/full thickness tear — affects loading prescription\n• Assess: painful arc (70–120°), resisted ER and abduction strength, external rotation lag sign\n• Night pain alone does not indicate tear — also common in reactive tendinopathy" },

    { id:"cp_sh_rct02", deck:"clinical", domain:"Shoulder", subtopic:"Rotator Cuff Tendinopathy",
    front:"The loading progression for rotator cuff tendinopathy: stage 1 (reactive), stage 2 (subacute), stage 3 (remodelling), progress when (4)?",
    back:"• Stage 1 (reactive): isometric ER and abduction — pain ≤4/10, no arc loading\n• Stage 2 (subacute): isotonic — side-lying ER, prone Y and T, low row\n• Stage 3 (remodelling): functional loading — overhead press progression, sport-specific\n• Progress when: pain ≤4/10 during, returns to baseline within 24hrs" },

    { id:"cp_sh_rct03", deck:"clinical", domain:"Shoulder", subtopic:"Rotator Cuff Tendinopathy",
    front:"The role of scapular rehabilitation in rotator cuff tendinopathy: impaired scapular upward rotation →, target, address t-spine mobility first, evidence (4)?",
    back:"• Impaired scapular upward rotation → reduced subacromial space → compressive tendon load\n• Target: lower trapezius (prone Y), serratus anterior (wall slide), upper/lower trap balance\n• Address T-spine mobility first — thoracic kyphosis directly reduces subacromial space\n• Evidence: scapular-focused rehab reduces pain and improves function (Struyf 2013)" },

    { id:"cp_sh_rct04", deck:"clinical", domain:"Shoulder", subtopic:"Rotator Cuff Tendinopathy",
    front:"What is the evidence for corticosteroid injection in rotator cuff tendinopathy",
    back:"• Short-term (4–6 weeks): injection superior for pain — useful when pain limits rehab participation\n• Long-term (12 months): exercise superior — injection alone has poor long-term outcomes\n• Maximum: 2 injections — structural risk with repeated injections\n• Always combine with rehabilitation — injection is an adjunct, not treatment" },

    { id:"cp_sh_rct05", deck:"clinical", domain:"Shoulder", subtopic:"Rotator Cuff Tendinopathy",
    front:"When should rotator cuff tendinopathy be referred for surgical opinion (4)?",
    back:"• Failure of structured conservative management at 3–6 months\n• Confirmed full-thickness tear with significant functional deficit\n• Young patient (<40) with full-thickness traumatic tear — early repair preferred\n• Evidence: acromioplasty = sham surgery outcomes (Beard 2018) — set expectations before referral" },

    { id:"cp_sh_rct06", deck:"clinical", domain:"Shoulder", subtopic:"Rotator Cuff Tendinopathy",
    front:"What is the expected prognosis for rotator cuff tendinopathy with structured rehabilitation (4)?",
    back:"• 70–80% good outcomes with structured exercise at 12 months\n• Median recovery: 3–6 months for return to full function\n• Poor prognostic factors: full-thickness tear, age >60, high-demand overhead occupation, diabetes\n• Patient education: set realistic 3–6 month expectations from day one" },

    { id:"cp_sh_tear01", deck:"clinical", domain:"Shoulder", subtopic:"Rotator Cuff Tear",
    front:"You clinically differentiate a significant rotator cuff tear from tendinopathy: tear indicators, tendinopathy, external rotation lag sign, age >60 + acute (4)?",
    back:"• Tear indicators: ER lag sign positive, significant ER or ABD weakness, drop arm sign\n• Tendinopathy: painful arc, painful resisted testing but strength maintained\n• External rotation lag sign: Sn 0.56 (full thickness), Sp 0.98 — positive = strong indicator\n• Age >60 + acute onset + significant weakness: high suspicion regardless of mechanism" },

    { id:"cp_sh_tear02", deck:"clinical", domain:"Shoulder", subtopic:"Rotator Cuff Tear",
    front:"The surgical indications for rotator cuff repair: full-thickness tear + functional deficit, young active patient (<60) with, acute tear on chronic, avoid (4)?",
    back:"• Full-thickness tear + functional deficit not responding to 3 months conservative management\n• Young active patient (<60) with full-thickness traumatic tear — early repair preferred\n• Acute tear on chronic: sudden weakness after trauma in known tendinopathy patient\n• Avoid: surgery for asymptomatic or minimally symptomatic tears in older patients" },

    { id:"cp_sh_tear03", deck:"clinical", domain:"Shoulder", subtopic:"Rotator Cuff Tear",
    front:"What are the post-operative phases after rotator cuff repair and key milestones",
    back:"• Phase 1 (0–6 weeks): sling, pendular exercises only — protect repair\n• Phase 2 (6–12 weeks): passive → active assisted ROM, no resistance\n• Phase 3 (12–24 weeks): progressive strengthening — isometric → isotonic\n• Phase 4 (6–12 months): return to full overhead and sport\n• Re-tear rate 15–40% — biological healing takes 3–4 months minimum" },

    { id:"cp_sh_tear04", deck:"clinical", domain:"Shoulder", subtopic:"Rotator Cuff Tear",
    front:"What is the return to work timeline after rotator cuff repair for a manual worker",
    back:"• Sedentary/light duties: 6–8 weeks (one-handed, below shoulder height)\n• Light manual (≤5kg, no overhead): 3–4 months\n• Heavy manual (overhead, repetitive lifting): 6–12 months minimum\n• WorkCover: pre-COC report at each phase — specific hours and duties with clinical rationale" },

    { id:"cp_sh_disl01", deck:"clinical", domain:"Shoulder", subtopic:"Anterior Shoulder Dislocation",
    front:"A 22-year-old presents after a tackle with squared-off shoulder, arm held in ABD and ER. What is the first priority before reduction (4)?",
    back:"• Neurovascular screen: axillary nerve (regimental badge sensation) + musculocutaneous nerve (lateral forearm)\n• Axillary nerve most commonly injured — assess every anterior dislocation\n• X-ray before reduction: confirm direction and rule out associated fracture\n• Document neurovascular status pre and post reduction" },

    { id:"cp_sh_disl02", deck:"clinical", domain:"Shoulder", subtopic:"Anterior Shoulder Dislocation",
    front:"What four associated injuries must be excluded after anterior shoulder dislocation (5)?",
    back:"• Bankart lesion: anteroinferior labral avulsion\n• Hill-Sachs lesion: posterolateral humeral head compression fracture\n• Greater tuberosity fracture: up to 15% of anterior dislocations\n• Rotator cuff tear: risk increases significantly over age 40\n• MRI if weakness persists post-reduction in patient >40" },

    { id:"cp_sh_disl03", deck:"clinical", domain:"Shoulder", subtopic:"Anterior Shoulder Dislocation",
    front:"Recurrence risk so high in young patients and what drives the surgical decision: age <20, young high-demand athlete, engaging hill-sachs or large, age >40 (4)?",
    back:"• Age <20: recurrence up to 90% — Bankart lesion does not heal reliably conservatively\n• Young high-demand athlete: surgical discussion after first dislocation\n• Engaging Hill-Sachs or large bony Bankart: Latarjet preferred over arthroscopic Bankart\n• Age >40: recurrence ~15% — conservative management preferred; assess rotator cuff" },

    { id:"cp_sh_disl04", deck:"clinical", domain:"Shoulder", subtopic:"Anterior Shoulder Dislocation",
    front:"A 52-year-old has weakness and reduced ER 6 weeks after anterior dislocation. What are the two diagnoses to exclude (4)?",
    back:"• Rotator cuff tear: common in >40 post-dislocation — MRI to confirm\n• Axillary nerve neurapraxia: check regimental badge sensation, deltoid bulk and strength\n• Axillary nerve neurapraxia: expected recovery 3–6 months\n• No recovery at 3 months: EMG/NCS to assess severity — guides prognosis and further management" },

    { id:"cp_sh_ac01", deck:"clinical", domain:"Shoulder", subtopic:"Adhesive Capsulitis",
    front:"Adhesive capsulitis: diagnosis criteria, capsular pattern, most sensitive sign, and differential diagnoses (4)?",
    back:"• Diagnosis of exclusion: global capsular restriction + normal X-ray\n• Capsular pattern: ER > ABD > IR (ER most restricted)\n• Loss of ER is the most sensitive marker of capsular contracture\n• Distinguish from: rotator cuff tear (restricted active, preserved passive), cervical referred (ROM preserved)" },

    { id:"cp_sh_ac02", deck:"clinical", domain:"Shoulder", subtopic:"Adhesive Capsulitis",
    front:"The three stages of adhesive capsulitis, their timeframes, and how does stage drive management: stage 1 (painful), stage 2 (frozen), stage 3 (thawing), key (4)?",
    back:"• Stage 1 (Painful): progressive pain, ROM limiting — 3–9 months → pain management, gentle movement\n• Stage 2 (Frozen): pain reduces, marked restriction — 9–15 months → ROM recovery, mobilisation\n• Stage 3 (Thawing): gradual ROM recovery — 15–24 months → function restoration\n• Key: match treatment intensity to stage — Stage 1 aggressive stretching worsens outcome" },

    { id:"cp_sh_ac03", deck:"clinical", domain:"Shoulder", subtopic:"Adhesive Capsulitis",
    front:"What is the evidence for corticosteroid injection in adhesive capsulitis and when is it indicated",
    back:"• Best evidence: intra-articular injection in Stage 1 and early Stage 2\n• Short-term (4–6 weeks): injection superior to physio alone for pain and ROM\n• Combined injection + physio: superior to either alone\n• Hydrodistension: additional ROM benefit in Stage 2\n• Always combine with rehabilitation — injection without physio has poor sustained outcomes" },

    { id:"cp_sh_ac04", deck:"clinical", domain:"Shoulder", subtopic:"Adhesive Capsulitis",
    front:"What systemic conditions are associated with secondary adhesive capsulitis (5)?",
    back:"• Diabetes: 10–20% of diabetics — more severe, slower recovery, may be bilateral\n• Thyroid disease (hypo and hyper)\n• Dupuytren's contracture — shared fibroproliferative pathology\n• Cardiac disease / post-CABG\n• Screen for diabetes in all capsulitis presentations — changes prognosis communication" },

    { id:"cp_sh_acj01", deck:"clinical", domain:"Shoulder", subtopic:"ACJ Sprain",
    front:"Rockwood classification of ACJ injuries: at what grade is management controversial and what drives the surgical decision (4)?",
    back:"• Grade I: ACJ sprain, CC intact → conservative, 1–2 weeks\n• Grade II: ACJ torn, CC sprained → conservative, 2–4 weeks\n• Grade III: both torn → controversial — conservative vs surgical (high-demand overhead athlete = surgical discussion)\n• Grade IV–VI: significant displacement → surgical" },

    { id:"cp_sh_acj02", deck:"clinical", domain:"Shoulder", subtopic:"ACJ Sprain",
    front:"You differentiate ACJ sprain from GHJ pathology on clinical examination: acj, ghj/subacromial, scarf test, local anaesthetic injection into acj (4)?",
    back:"• ACJ: focal tenderness directly over ACJ; pain with cross-body adduction; pain at top of arc (>150°)\n• GHJ/subacromial: diffuse anterior or lateral pain; painful arc 70–120°; positive Hawkins/Neer\n• Scarf test: arm across body with overpressure — specific for ACJ\n• Local anaesthetic injection into ACJ: pain abolished = confirms ACJ as source" },

    { id:"cp_el_le01", deck:"clinical", domain:"Elbow", subtopic:"Lateral Epicondylalgia",
    front:"A 42-year-old tradie has lateral elbow pain for 3 months, worse with gripping and wrist extension. What examination confirms the diagnosis (4)?",
    back:"• Lateral epicondylalgia — ECRB tendinopathy at lateral epicondyle\n• Confirmatory: tenderness 1cm distal to lateral epicondyle over ECRB origin\n• Cozen's test: resisted wrist extension + forearm pronated — reproduces pain\n• Confirm not PIN syndrome: no motor weakness (finger/wrist extension)" },

    { id:"cp_el_le02", deck:"clinical", domain:"Elbow", subtopic:"Lateral Epicondylalgia",
    front:"What is the pathology of lateral epicondylalgia and why does this change management (4)?",
    back:"• Angiofibroblastic hyperplasia — disorganised collagen, no inflammatory cells\n• NOT inflammatory — explains why NSAIDs and corticosteroids have poor long-term results\n• Implication: anti-inflammatory treatments are misdirected — load management and progressive loading are primary\n• Change patient communication: 'not inflamed — needs loading and adaptation'" },

    { id:"cp_el_le03", deck:"clinical", domain:"Elbow", subtopic:"Lateral Epicondylalgia",
    front:"The loading progression for lateral epicondylalgia: stage 1, stage 2, stage 3, 24-hour rule applies; timeline (4)?",
    back:"• Stage 1: wrist extension splint, activity modification, avoid pronation + wrist flexion\n• Stage 2: isometric → isotonic (Tyler twist/FlexBar, eccentric wrist extension)\n• Stage 3: progressive grip strengthening, power grip, sport-specific\n• 24-hour rule applies; timeline: 6–12 weeks improvement, 3–6 months full resolution" },

    { id:"cp_el_le04", deck:"clinical", domain:"Elbow", subtopic:"Lateral Epicondylalgia",
    front:"The evidence for corticosteroid injection in lateral epicondylalgia: short-term (6 weeks), long-term (12 months), avoid as first-line, maximum 2 injections (4)?",
    back:"• Short-term (6 weeks): superior to physio and wait-and-see\n• Long-term (12 months): WORSE outcomes than physio or wait-and-see (Bisset 2006 RCT)\n• Avoid as first-line — reserve for severe pain limiting participation in rehab\n• Maximum 2 injections — tissue toxicity with repeated injections" },

    { id:"cp_el_le05", deck:"clinical", domain:"Elbow", subtopic:"Lateral Epicondylalgia",
    front:"What cervical assessment is essential in lateral elbow pain presentations (5)?",
    back:"• C6 radiculopathy mimics lateral elbow pain — lateral forearm, thumb, index paraesthesia\n• Assess: cervical ROM, Spurling's, ULNT2b (radial nerve bias)\n• Double crush: C6 + lateral epicondylalgia can coexist\n• If cervical signs present: treat cervical component first — may resolve elbow symptoms\n• Failure to assess cervical spine = most common missed diagnosis in lateral elbow pain" },

    { id:"cp_el_le06", deck:"clinical", domain:"Elbow", subtopic:"Lateral Epicondylalgia",
    front:"The natural history and WorkCover approach to lateral epicondylalgia: natural history, workcover, functional capacity, rtw, coc (5)?",
    back:"• Natural history: 80–90% resolve within 12 months without treatment\n• WorkCover: document specific occupational tasks (grip force, duration, wrist position)\n• Functional capacity: grip strength (dynamometer), pain with specific tasks\n• RTW: modify grip-intensive tasks, graduated return to full duties\n• COC: 'modified keyboard use, no grip >2kg, no repetitive wrist extension'" },

    { id:"cp_el_cub01", deck:"clinical", domain:"Elbow", subtopic:"Cubital Tunnel Syndrome",
    front:"Cubital tunnel syndrome: symptoms, provocative factors, key diagnostic test, and differentiation from Guyon's canal (4)?",
    back:"• Ulnar nerve compression at elbow — medial elbow ache, ring and little paraesthesia, intrinsic weakness\n• Aggravated: prolonged elbow flexion (phone, sleeping), repetitive flexion work\n• Key test: elbow flexion test — sustained full flexion >60s → reproduces symptoms (Sn 0.75, Sp 0.99)\n• Differentiate from Guyon's canal: FCU weakness at elbow = elbow lesion; normal FCU = wrist lesion" },

    { id:"cp_el_cub02", deck:"clinical", domain:"Elbow", subtopic:"Cubital Tunnel Syndrome",
    front:"The conservative management and surgical threshold for cubital tunnel syndrome: conservative first-line, timeline, surgical referral, post-surgical (4)?",
    back:"• Conservative first-line: elbow extension splint at night, avoid prolonged flexion, padding over medial elbow\n• Timeline: 6–12 weeks before surgical referral\n• Surgical referral: failure of conservative at 3–6 months, significant intrinsic wasting, progressive deficit\n• Post-surgical: intrinsic wasting often permanent even after successful decompression — set expectations" },

    { id:"cp_el_me01", deck:"clinical", domain:"Elbow", subtopic:"Medial Epicondylalgia",
    front:"You differentiate medial epicondylalgia from UCL injury on examination: medial epicondylalgia, ucl injury, ucl is deep to cfo, moving valgus stress test (4)?",
    back:"• Medial epicondylalgia: tenderness AT medial epicondyle; reproduced by resisted wrist flexion + pronation\n• UCL injury: tenderness 2cm DISTAL to medial epicondyle; reproduced by valgus stress test at 30°\n• UCL is deep to CFO — both can coexist in throwing athletes\n• Moving valgus stress test: Sn 1.00, Sp 0.75 for UCL tear — highly sensitive" },

    { id:"cp_el_me02", deck:"clinical", domain:"Elbow", subtopic:"Medial Epicondylalgia",
    front:"UCL injury in the throwing athlete: mechanism, presentation, conservative management, and surgical threshold (4)?",
    back:"• Valgus overload — late cocking and early acceleration phase: valgus torque up to 64 Nm\n• Presentation: medial elbow pain + loss of velocity + loss of control\n• Conservative: 3–6 months — rest from throwing, progressive rehabilitation\n• Tommy John surgery (UCL reconstruction): if conservative fails in high-demand throwers\n• Return to throwing: 12–18 months after reconstruction" },

    { id:"cp_el_dbr01", deck:"clinical", domain:"Elbow", subtopic:"Distal Biceps Rupture",
    front:"Distal biceps rupture: clinical presentation, hook test, strength loss pattern, and urgencyook test, weakness, urgency (4)?",
    back:"• Acute antecubital fossa pain + pop + immediate weakness during eccentric load (lifting)\n• Hook test: hook finger under biceps tendon in antecubital fossa — absent tendon = rupture\n• Weakness: supination > flexion (40–50% supination loss vs ~20% flexion loss)\n• Urgency: repair within 2–3 weeks before tendon retracts — delay >4 weeks requires graft reconstruction" },

    { id:"cp_el_dbr02", deck:"clinical", domain:"Elbow", subtopic:"Distal Biceps Rupture",
    front:"Who should be referred for surgical repair of distal biceps rupture and what is the WorkCover approach (4)?",
    back:"• Surgical: young active males (<60), manual workers, athletes — restores supination and flexion strength\n• Non-operative: sedentary, older, unfit for surgery — accept supination deficit\n• WorkCover: refer within 48–72hrs if surgical candidate — window closes at 2–3 weeks\n• RTW post-surgical: sedentary 6 weeks, light manual 3 months, heavy manual 4–6 months" },

    { id:"cp_wh_cts01", deck:"clinical", domain:"Wrist & Hand", subtopic:"Carpal Tunnel Syndrome",
    front:"What is the most specific clinical test for CTS and what systemic conditions must be screened for (4)?",
    back:"• Most specific: Durkan's carpal tunnel compression test (Sn 0.87, Sp 0.90)\n• Phalen's: Sn 0.75, Sp 0.47 | Tinel's: Sn 0.60, Sp 0.64\n• Bilateral CTS → screen: diabetes, hypothyroidism, RA, pregnancy, acromegaly\n• Nocturnal paraesthesia digits 1–3 + flick sign = CTS until proven otherwise" },

    { id:"cp_wh_cts02", deck:"clinical", domain:"Wrist & Hand", subtopic:"Carpal Tunnel Syndrome",
    front:"You differentiate CTS from C6 radiculopathy: cts, c6, key differentiator, ncs differentiates definitively (4)?",
    back:"• CTS: symptoms digits 1–3, nocturnal, relieved by shaking, positive Durkan's/Phalen's, no neck pain\n• C6: radiates from neck to lateral forearm, Spurling's positive, brachioradialis reflex reduced, neck pain\n• Key differentiator: C6 = sensory above wrist; CTS = sensory only below wrist\n• NCS differentiates definitively — slowing at wrist = CTS; normal NCS at wrist = radiculopathy" },

    { id:"cp_wh_cts03", deck:"clinical", domain:"Wrist & Hand", subtopic:"Carpal Tunnel Syndrome",
    front:"The conservative management of CTS and when is surgical referral indicated: conservative first-line, surgical indications, success rate, workcover (4)?",
    back:"• Conservative first-line: neutral wrist splint at night + corticosteroid injection (40mg methylprednisolone)\n• Surgical indications: failure at 3–6 months, thenar wasting, severe NCS, progressive motor deficit\n• Success rate: 90%+ symptom resolution post surgical release\n• WorkCover: NCS required for surgical approval — order early" },

    { id:"cp_wh_cts04", deck:"clinical", domain:"Wrist & Hand", subtopic:"Carpal Tunnel Syndrome",
    front:"The prognosis for CTS and what are the WorkCover documentation priorities: surgical, thenar wasting, workcover, rtw post-surgical (4)?",
    back:"• Surgical: 90%+ symptom resolution — most effective treatment\n• Thenar wasting: may not recover even after successful decompression\n• WorkCover: document occupational tasks (repetitive wrist flexion/extension, vibrating tools, forceful pinch)\n• RTW post-surgical: modified keyboard 4–6 weeks, full duties 6–12 weeks" },

    { id:"cp_wh_dq01", deck:"clinical", domain:"Wrist & Hand", subtopic:"De Quervain's Tenosynovitis",
    front:"What is the clinical diagnosis of de Quervain's and what is the management",
    back:"• 1st dorsal compartment stenosis (APL + EPB) at radial styloid\n• Finkelstein's test: ulnar deviation with thumb in palm → pain (Sn 0.89)\n• Management: thumb spica splint first-line; corticosteroid injection 80% success rate\n• Surgical: 1st compartment release if 2 injections fail\n• Anatomical variant: subcompartmentation in 20–34% — explains injection failure" },

    { id:"cp_wh_sc01", deck:"clinical", domain:"Wrist & Hand", subtopic:"Scaphoid Fracture",
    front:"Why must scaphoid fracture be assumed until proven otherwise after FOOSH (5)?",
    back:"• X-ray misses up to 20% of scaphoid fractures acutely\n• Missed diagnosis: AVN, non-union, SNAC wrist collapse\n• Clinical suspicion: anatomical snuffbox tenderness + scaphoid tubercle + axial thumb compression pain\n• Never tell patient 'X-ray normal so nothing broken' with snuffbox tenderness after FOOSH\n• MRI at 24–48hrs: most sensitive gold standard for early diagnosis" },

    { id:"cp_wh_sc02", deck:"clinical", domain:"Wrist & Hand", subtopic:"Scaphoid Fracture",
    front:"What determines conservative vs surgical management of scaphoid fractures (4)?",
    back:"• Conservative (below elbow cast 8–12 weeks): stable waist fractures, no displacement\n• Surgical: proximal pole (AVN risk 30–40%), displaced >1mm, delayed presentation >4 weeks\n• Proximal pole: surgical always — highest AVN risk, never conservative\n• WorkCover: treat as fracture until proven otherwise; immobilise and refer urgently for MRI" },

    { id:"cp_wh_sc03", deck:"clinical", domain:"Wrist & Hand", subtopic:"Scaphoid Fracture",
    front:"Scaphoid non-union and what are the consequences if untreated: failed healing — most, rate, consequence, treatment, ct confirms non-union and guides (5)?",
    back:"• Failed healing — most common cause: missed or inadequately treated fracture\n• Rate: ~10% of conservatively managed waist fractures\n• Consequence: humpback deformity → DISI → SNAC wrist (progressive OA)\n• Treatment: bone grafting + fixation — outcomes worsen significantly with delay\n• CT confirms non-union and guides surgical planning" },

    { id:"cp_wh_tfcc01", deck:"clinical", domain:"Wrist & Hand", subtopic:"TFCC Tear",
    front:"What is the clinical assessment of TFCC tear and what determines conservative vs surgical management",
    back:"• Fovea sign: tenderness between ulnar styloid and ECU tendon (Sn 0.95, Sp 0.87)\n• Piano key sign: DRUJ instability — springy dorsal ulnar head\n• Central tears (avascular): conservative — debridement if surgical\n• Peripheral tears (vascularised): repair possible — 6–8 weeks immobilisation then surgery if fails\n• MRI arthrogram: gold standard — determines tear location and management pathway" },

    { id:"cp_wh_ucl01", deck:"clinical", domain:"Wrist & Hand", subtopic:"Thumb UCL Injury",
    front:"A Stener lesion and when does thumb UCL injury require surgical referral: stener lesion, cannot heal conservatively, assessment, uss, repair within 3 weeks (5)?",
    back:"• Stener lesion: UCL folds proximal to adductor aponeurosis — physical barrier to healing\n• Cannot heal conservatively — surgical repair required\n• Assessment: valgus stress at 0° and 30° — >35° or >15° side difference = significant\n• USS: confirms Stener lesion (Sn 0.92) — essential before management decision\n• Repair within 3 weeks: best outcomes; >6 weeks may require graft reconstruction" },

    { id:"cp_cx_rad01", deck:"clinical", domain:"Cervical Spine", subtopic:"Cervical Radiculopathy",
    front:"What is the clinical presentation of cervical radiculopathy and what is the natural history (4)?",
    back:"• Neck pain + radicular arm pain in dermatomal pattern + possible motor/sensory/reflex changes\n• Most common: C6 (C5/6 disc) and C7 (C6/7 disc) — account for >80% of cases\n• Natural history: 75–90% resolve with conservative management within 12 weeks\n• Even large disc herniations resorb spontaneously — conservative is appropriate first-line in most cases" },

    { id:"cp_cx_rad02", deck:"clinical", domain:"Cervical Spine", subtopic:"Cervical Radiculopathy",
    front:"The conservative management protocol for cervical radiculopathy: acute (0–4 weeks), sub-acute (4–12 weeks), progressive, most improve 6–12 weeks (4)?",
    back:"• Acute (0–4 weeks): pain management, neural tissue offloading (arm position), gentle ROM\n• Sub-acute (4–12 weeks): manual therapy, cervical traction, neural mobilisation\n• Progressive: deep cervical flexor retraining, cervical and shoulder strengthening\n• Most improve 6–12 weeks — imaging indicated if neurological deficit or not improving at 4–6 weeks" },

    { id:"cp_cx_rad03", deck:"clinical", domain:"Cervical Spine", subtopic:"Cervical Radiculopathy",
    front:"What are the red flags in cervical radiculopathy requiring urgent referral (5)?",
    back:"• Progressive motor weakness: neurosurgical referral within days\n• Bilateral upper limb symptoms: suggests central cord compression\n• Myelopathy signs: Hoffmann's, clonus, hyperreflexia, gait disturbance\n• Bladder/bowel symptoms: spinal cord emergency\n• Any of these: MRI same day or ED referral — do not treat with physiotherapy" },

    { id:"cp_cx_rad04", deck:"clinical", domain:"Cervical Spine", subtopic:"Cervical Radiculopathy",
    front:"You differentiate cervical radiculopathy from peripheral nerve entrapment: c6 vs cts, c8 vs ulnar nerve, double crush, ncs/emg differentiates definitively (4)?",
    back:"• C6 vs CTS: C6 = symptoms above wrist, neck pain, Spurling's positive; CTS = nocturnal, below wrist, Durkan's positive\n• C8 vs ulnar nerve: C8 = medial forearm + neck pain; ulnar = elbow/wrist Tinel's, FCU weakness\n• Double crush: both can coexist — treat proximal lesion first\n• NCS/EMG differentiates definitively — order if clinical picture unclear" },

    { id:"cp_cx_rad05", deck:"clinical", domain:"Cervical Spine", subtopic:"Cervical Radiculopathy",
    front:"What are the surgical indications for cervical radiculopathy and the WorkCover documentation priorities (5)?",
    back:"• Surgical: progressive motor deficit (urgent), failure of conservative at 6–12 weeks, significant functional limitation\n• ACDF most common procedure — ACDR equivalent outcomes, preserves motion\n• WorkCover: document dermatomal distribution + neurological findings at every visit\n• Functional capacity: no sustained overhead, no heavy lifting, driving capacity\n• RTW post-ACDF: non-manual 6–12 weeks, manual 3–6 months" },

    { id:"cp_cx_fac01", deck:"clinical", domain:"Cervical Spine", subtopic:"Cervical Facet Pain",
    front:"What is the clinical presentation of cervical facet pain and what is the evidence-based management (4)?",
    back:"• Unilateral cervicogenic pain referring to occiput/scapula/arm — no neurological signs\n• Aggravated: extension + ipsilateral rotation; eased by flexion\n• Management: cervical mobilisation + exercise — superior to either alone (Gross 2015 Cochrane)\n• Medial branch block: diagnostic + therapeutic; RFN if 2 positive blocks — effective 12–24 months" },

    { id:"cp_cx_fac02", deck:"clinical", domain:"Cervical Spine", subtopic:"Cervical Facet Pain",
    front:"What is cervicogenic headache — clinical features, key test, and treatment (5)?",
    back:"• Unilateral, non-throbbing, occiput → frontotemporal; provoked by neck movement\n• FRT: Sn 0.91, Sp 0.90 — best single clinical test for C1/C2 dysfunction\n• Treatment: upper cervical manual therapy (C1/2 mobilisation) + specific exercise\n• Jull 2002: manual therapy + exercise superior to either alone\n• Differentiate from migraine: migraine = throbbing, photophobia, nausea, not provoked by neck movement" },

    { id:"cp_cx_wad01", deck:"clinical", domain:"Cervical Spine", subtopic:"WAD",
    front:"WAD classification and how does grade determine early management: wad i, wad ii, wad iii, wad iv, never immobilise wad i (5)?",
    back:"• WAD I: neck pain, no signs → education, early active movement, no imaging\n• WAD II: neck pain + MSK signs → physio, manual therapy, exercise\n• WAD III: neck pain + neurological signs → assess radiculopathy, MRI if progressive\n• WAD IV: fracture → ED referral\n• Never immobilise WAD I or II — worsens prognosis (Rosenfeld 2003)" },

    { id:"cp_cx_wad02", deck:"clinical", domain:"Cervical Spine", subtopic:"WAD",
    front:"What are the key prognostic factors for poor recovery after WAD and what is the CTP documentation standard (5)?",
    back:"• Poor prognosis: high initial pain NRS >5, pain catastrophising PCS >30, PTSD symptoms, cold hyperalgesia\n• These outpredict imaging findings for long-term outcome\n• CTP: document WAD grade, ROM in degrees, neurological findings at initial assessment\n• Monthly reports: ROM, pain scores, functional gains — must demonstrate active progress\n• Pre-COC: functional capacity + specific hours and duties recommendation" },

    { id:"cp_cx_mye01", deck:"clinical", domain:"Cervical Spine", subtopic:"Cervical Myelopathy",
    front:"What is cervical myelopathy and why must it be distinguished from radiculopathy before treatment (6)?",
    back:"• Spinal cord compression — upper motor neurone syndrome\n• Signs: bilateral hand clumsiness, Hoffmann's, hyperreflexia, clonus, Babinski, broad-based gait\n• Lhermitte's sign: electric shock down spine with cervical flexion\n• Myelopathy hand: cannot rapidly open/close fist\n• Physiotherapy CONTRAINDICATED until myelopathy excluded by MRI + neurosurgical review\n• Any bilateral hand clumsiness + gait disturbance = myelopathy until proven otherwise — urgent MRI" },

    { id:"cp_lx_nslbp01", deck:"clinical", domain:"Lumbar Spine", subtopic:"Non-Specific LBP",
    front:"The first clinical priority at presentation of non-specific LBP: screen for red flags, if no red flags, avoid, stay active (4)?",
    back:"• Screen for red flags: fracture (mechanism), malignancy (age >50, weight loss, night pain, cancer history), infection (fever, IV drug use), CES (bladder/bowel, saddle anaesthesia)\n• If no red flags: imaging not required in first 4–6 weeks\n• Avoid: unnecessary imaging — increases fear, over-medicalisation, poor outcomes\n• Stay active: superior to bed rest — communicate clearly from first consultation" },

    { id:"cp_lx_nslbp02", deck:"clinical", domain:"Lumbar Spine", subtopic:"Non-Specific LBP",
    front:"The STarT Back Tool and how does it change management: 9-item questionnaire, low, medium, high, matched treatment reduces costs and, takes 2 minutes (6)?",
    back:"• 9-item questionnaire — stratifies LBP into low, medium, high risk of chronicity\n• Low: brief advice, reassurance, exercise — minimal treatment needed\n• Medium: physiotherapy on physical factors — manual therapy, exercise\n• High: physiotherapy addressing psychosocial — pain education, graded exposure, CBT elements\n• Matched treatment reduces costs and improves outcomes (Hill 2011 RCT)\n• Takes 2 minutes — use at every first appointment" },

    { id:"cp_lx_nslbp03", deck:"clinical", domain:"Lumbar Spine", subtopic:"Non-Specific LBP",
    front:"What are yellow flags for LBP chronicity and how does a high flag load change management (5)?",
    back:"• Yellow flags: catastrophising, fear-avoidance, passive coping, low recovery expectation, job dissatisfaction, depression/anxiety\n• Screen: FABQ occupational subscale >34, PCS >30, STarT Back high\n• High yellow flag load: 4–5× increased chronicity risk\n• Management: pain neuroscience education + graded exposure + CBT elements + progressive exercise\n• WorkCover + high yellow flags = highest risk profile — flag to GP early" },

    { id:"cp_lx_nslbp04", deck:"clinical", domain:"Lumbar Spine", subtopic:"Non-Specific LBP",
    front:"The natural history of non-specific LBP and what does it mean for patient communication: acute lbp, however, chronic lbp, communication, avoid (5)?",
    back:"• Acute LBP: 90% substantially improve within 6 weeks\n• However: 60–80% have recurrence within 12 months\n• Chronic LBP: once >12 weeks, psychosocial factors dominant\n• Communication: 'most back pain gets better — building a habit of exercise is the best prevention'\n• Avoid: 'your back is damaged' — nocebo effect increases chronicity risk" },

    { id:"cp_lx_nslbp05", deck:"clinical", domain:"Lumbar Spine", subtopic:"Non-Specific LBP",
    front:"The WorkCover documentation approach for non-specific LBP: avoid vague descriptors, better, functional capacity, rtw, pre-coc (5)?",
    back:"• Avoid vague descriptors: 'patient cannot perform prolonged standing' is inadequate\n• Better: 'patient tolerates standing 20 minutes before pain increases from 3/10 to 7/10'\n• Functional capacity: lifting height/weight, sitting/standing tolerance, bending\n• RTW: graduated — modified duties with specific functional parameters\n• Pre-COC: findings → specific hours/duties recommendation with clinical rationale" },

    { id:"cp_lx_disc01", deck:"clinical", domain:"Lumbar Spine", subtopic:"Lumbar Disc Herniation",
    front:"The clinical presentation of lumbar disc herniation with radiculopathy: leg pain dominant over, aggravated, l4/l5, l5/s1, slr positive at <70° with (5)?",
    back:"• Leg pain dominant over back pain — radiates below knee in dermatomal pattern\n• Aggravated: sitting, flexion, Valsalva (cough/sneeze)\n• L4/L5: L5 pattern — EHL weakness, dorsum of foot + 1st webspace, no reliable reflex\n• L5/S1: S1 pattern — Achilles reflex loss, plantarflexion weakness, lateral foot\n• SLR positive at <70° with reproduction of radicular symptoms below knee" },

    { id:"cp_lx_disc02", deck:"clinical", domain:"Lumbar Spine", subtopic:"Lumbar Disc Herniation",
    front:"What is the natural history of lumbar disc herniation and what are the surgical indications (6)?",
    back:"• 75–90% resolve with conservative management within 12 weeks — extruded fragments resorb\n• Conservative first-line in most cases: 6–12 weeks before surgical consideration\n• Absolute surgical: cauda equina syndrome — same-day MRI + emergency decompression\n• Urgent surgical: progressive motor deficit\n• Relative surgical: failure of structured conservative at 6–12 weeks\n• SPORT trial: surgery faster pain relief at 1 year — equivalent at 2 years" },

    { id:"cp_lx_disc03", deck:"clinical", domain:"Lumbar Spine", subtopic:"Lumbar Disc Herniation",
    front:"What is cauda equina syndrome — key symptoms, urgency, and documentation requirement (5)?",
    back:"• Bilateral leg symptoms + saddle anaesthesia + bladder/bowel dysfunction\n• Urinary retention most common — ask: 'can you feel when your bladder is full?'\n• Same-day MRI + emergency surgical decompression — delay = permanent deficit\n• Never send home if any suspicion — ED referral immediately\n• Document: bladder/bowel questions asked and answered at every lumbar spine assessment" },

    { id:"cp_lx_disc04", deck:"clinical", domain:"Lumbar Spine", subtopic:"Lumbar Disc Herniation",
    front:"The WorkCover documentation approach for lumbar disc herniation: document, neurological findings, mri, rtw, coc, ces screening (6)?",
    back:"• Document: mechanism (lifting, twisting, awkward posture), specific task, load, duration\n• Neurological findings: level (reflex, motor, sensory) documented at every visit\n• MRI: request early in WorkCover with neurological signs — justifies with clinical findings\n• RTW: no bending + twisting combined, graduated lifting program\n• COC: 'seated tasks only, no lifting >5kg, positional change every 30 minutes'\n• CES screening: document at every visit — medicolegally essential" },

    { id:"cp_lx_disc05", deck:"clinical", domain:"Lumbar Spine", subtopic:"Lumbar Disc Herniation",
    front:"What is lumbar spinal stenosis and how does it differ from disc herniation clinically (5)?",
    back:"• Neurogenic claudication: bilateral leg pain/heaviness with walking, relieved by sitting or flexion\n• Worse: walking downhill, standing (extension loads stenotic canal)\n• Better: sitting, cycling, shopping trolley lean (spinal flexion opens canal)\n• SLR negative; bicycle test positive — cycling pain-free but walking reproduces symptoms\n• Management: walking program + flexion exercises; surgical decompression if conservative fails" },

    { id:"cp_lx_fac01", deck:"clinical", domain:"Lumbar Spine", subtopic:"Lumbar Facet Pain",
    front:"What is the clinical presentation of lumbar facet pain and management (5)?",
    back:"• Unilateral or central lumbar pain — refers to buttock and posterior thigh, rarely below knee\n• Aggravated: extension + ipsilateral rotation; eased by flexion\n• Morning stiffness easing with movement — differs from disc (worsens with prolonged sitting)\n• Management: manual therapy + lumbar stabilisation; medial branch block if not responding at 6 weeks\n• RFN if 2 positive blocks — effective 12–24 months" },

    { id:"cp_lx_spon01", deck:"clinical", domain:"Lumbar Spine", subtopic:"Spondylolysis & Spondylolisthesis",
    front:"What is spondylolysis in an adolescent athlete and how is it managed (5)?",
    back:"• Pars interarticularis stress fracture at L5 — extension-loaded sports (gymnastics, cricket, AFL)\n• One-leg extension test: stand on one leg, extend spine — reproduces ipsilateral pain\n• CT most sensitive for fracture; MRI/SPECT-CT for active stress reaction\n• Management: activity modification 3–6 months; CT-confirmed healing before return\n• Spondylolisthesis Grade I–II: conservative; Grade III–IV or neurological deficit → surgical referral" },

    { id:"cp_sij_dys01", deck:"clinical", domain:"SIJ & Pelvis", subtopic:"SIJ Dysfunction",
    front:"What is the clinical presentation of SIJ pain and the best diagnostic test cluster",
    back:"• Unilateral buttock/posterior pelvic pain below L5 — Fortin's finger sign (points to PSIS)\n• Aggravated: walking, single leg stance, stairs, rolling in bed\n• Laslett cluster (≥3/5 positive): distraction, thigh thrust, FABER, compression, sacral thrust\n• Thigh thrust: most sensitive single test (Sn 0.88)\n• Distinguishes from lumbar: lumbar ROM preserved; SIJ pain reproduced by loading tests not lumbar movement" },

    { id:"cp_sij_dys02", deck:"clinical", domain:"SIJ & Pelvis", subtopic:"SIJ Dysfunction",
    front:"The management of SIJ dysfunction: manual therapy, exercise, sij belt, corticosteroid injection, rfn, pelvic floor + lumbar stabilisation (6)?",
    back:"• Manual therapy: SIJ manipulation/mobilisation — short-term pain relief\n• Exercise: gluteus maximus + multifidus — improves force closure\n• SIJ belt: immediate pain relief — over greater trochanters\n• Corticosteroid injection: image-guided intra-articular — diagnostic and therapeutic\n• RFN: for chronic SIJ pain confirmed by 2 positive diagnostic blocks\n• Pelvic floor + lumbar stabilisation: combined approach outperforms either alone" },

    { id:"cp_sij_dys03", deck:"clinical", domain:"SIJ & Pelvis", subtopic:"SIJ Dysfunction",
    front:"You screen for ankylosing spondylitis in an SIJ presentation: suspect, asas criteria, investigations, refer, average diagnosis delay (5)?",
    back:"• Suspect: young male, bilateral SIJ pain, morning stiffness >1 hour, improves with movement\n• ASAS criteria: age <45, insidious onset, improves with exercise, no improvement with rest, night pain\n• Investigations: X-ray pelvis (sacroiliitis), MRI pelvis, HLA-B27, ESR/CRP\n• Refer: rheumatology — early DMARD treatment improves outcomes\n• Average diagnosis delay: 8–10 years — high index of suspicion required" },

    { id:"cp_sij_op01", deck:"clinical", domain:"SIJ & Pelvis", subtopic:"Osteitis Pubis",
    front:"What is osteitis pubis — presentation, population, and management (5)?",
    back:"• Stress-related degeneration of pubic symphysis — footballers, soccer, runners\n• Presentation: groin pain bilateral or unilateral, aggravated by kicking, sprinting, change of direction\n• Imaging: bone marrow oedema at pubic symphysis on MRI\n• Management: load reduction, adductor and hip flexor strengthening, graduated return 8–16 weeks\n• Distinguish from adductor strain: symphysis point tender, bilateral, MRI confirms" },

    { id:"cp_sij_post01", deck:"clinical", domain:"SIJ & Pelvis", subtopic:"Posterior Pelvic Girdle Pain",
    front:"What is posterior pelvic girdle pain in pregnancy/postpartum and how is it assessed (6)?",
    back:"• SIJ pain from relaxin-induced ligamentous laxity — reduced force closure\n• Active SLR test: lift straight leg 20cm from supine, rate effort/pain\n• Manual pelvic compression during ASLR reduces symptoms = confirms SIJ force closure deficit\n• Management: SIJ belt, gluteal + pelvic floor strengthening\n• Natural history: most resolve within 3–6 months of delivery\n• Avoid: provoking postures (crossing legs, prolonged single leg stance)" },

    { id:"cp_hip_gtps01", deck:"clinical", domain:"Hip", subtopic:"GTPS",
    front:"What is GTPS, what is the primary pathology, and what compressive postures must be avoided (5)?",
    back:"• Umbrella term: gluteus medius/minimus tendinopathy at greater trochanter + secondary bursa\n• Primary pathology: tendon compressed between trochanter and ITB/fascia lata\n• Avoid: hip adduction across midline — crossing legs, hip hitching, lying on side, FABER\n• Do NOT stretch ITB: hip adduction = compressive load on sensitised tendon → flare\n• Education on compressive postures is the most important first intervention" },

    { id:"cp_hip_gtps02", deck:"clinical", domain:"Hip", subtopic:"GTPS",
    front:"What is the loading progression for GTPS and what is the evidence for corticosteroid injection (6)?",
    back:"• Stage 1: isometric gluteal loading — side-lying hip abduction isometrics\n• Stage 2: isotonic without compression — standing abduction, lateral band walks (hip neutral)\n• Stage 3: progressive — single leg press, step-ups, lateral step-downs\n• Stage 4: functional loading — running, stairs, sport-specific\n• Injection: superior short-term; physio superior at 12 months (LEAP trial, Mellor 2018 JAMA)\n• 24-hour rule applies; timeline: 8–12 weeks improvement, 3–6 months full resolution" },

    { id:"cp_hip_gtps03", deck:"clinical", domain:"Hip", subtopic:"GTPS",
    front:"You differentiate GTPS from lumbar referred pain and what are the WorkCover priorities: gtps, lumbar referred, palpation, workcover, coc (5)?",
    back:"• GTPS: direct lateral hip over trochanter; reproduced by compression (lying on side, FABER, single leg stance)\n• Lumbar referred: diffuse lateral thigh; L3/L4 pattern; lumbar movement reproduces symptoms\n• Palpation: tenderness directly over greater trochanter = GTPS; proximal/diffuse = lumbar\n• WorkCover: document specific tasks (prolonged walking, stairs, uneven terrain)\n• COC: 'sitting with hip neutral, walking ≤30 min/hr, no stair climbing >2 flights'" },

    { id:"cp_hip_oa01", deck:"clinical", domain:"Hip", subtopic:"Hip OA",
    front:"What is the clinical diagnosis of hip OA and what is the evidence-based management",
    back:"• Clinical diagnosis (Altman criteria): age >50 + groin pain + hip IR <15° or flexion <115°\n• X-ray confirms: joint space narrowing, osteophytes, subchondral sclerosis\n• First-line: exercise + education (all guidelines); manual therapy + exercise superior to exercise alone\n• Weight management: each kg lost reduces hip load significantly\n• THA: most effective for severe OA; 95%+ patient satisfaction at 10 years" },

    { id:"cp_hip_oa02", deck:"clinical", domain:"Hip", subtopic:"Hip OA",
    front:"The THA dislocation precautions and post-surgical RTW timeline: posterior approach, anterior approach, patient education, rtw, workcover coc (5)?",
    back:"• Posterior approach: avoid hip flexion >90° + IR + adduction — 6 weeks\n• Anterior approach: fewer restrictions — some surgeons have no precautions\n• Patient education: no low chairs, no crossing legs, shower chair, toilet raisers\n• RTW: sedentary 4–6 weeks, light manual 3 months, heavy manual 4–6 months\n• WorkCover COC: document precautions explicitly — employer must be informed" },

    { id:"cp_hip_fai01", deck:"clinical", domain:"Hip", subtopic:"FAI & Labral Tear",
    front:"What is the clinical presentation of FAI and what drives conservative vs surgical management",
    back:"• Deep groin pain (C-sign); aggravated by sitting, hip flexion, pivoting\n• FADIR: Sn 0.96 (excellent rule-out), Sp 0.10 (poor rule-in)\n• Young to middle-aged active adults; cam = young athletic males; pincer = middle-aged females\n• Conservative trial: 3–6 months structured management — activity modification + hip strengthening\n• Surgical: arthroscopic femoroplasty + labral repair — if conservative fails; labral repair superior to debridement long-term" },

    { id:"cp_hip_hs01", deck:"clinical", domain:"Hip", subtopic:"Hamstring Strain",
    front:"The mechanism and grading of acute hamstring strain: mechanism, biceps femoris long head, grade i, grade ii, grade iii, mri (6)?",
    back:"• Mechanism: eccentric failure at terminal swing — hip flexed + knee extending (sprinting)\n• Biceps femoris long head: most commonly injured (80%)\n• Grade I: <10% fibres, walk, minimal weakness — RTS 1–2 weeks\n• Grade II: partial tear, palpable defect, bruising, weakness — RTS 4–8 weeks\n• Grade III: complete rupture, loss of function — RTS 3–6 months, surgical consideration\n• MRI: gold standard for grading and location — proximal tendon = longer recovery" },

    { id:"cp_hip_hs02", deck:"clinical", domain:"Hip", subtopic:"Hamstring Strain",
    front:"What is the loading progression for hamstring strain and the key return-to-sprint criteria",
    back:"• Stage 1 (0–1 week): isometric in pain-free range, PEACE principles\n• Stage 2 (1–3 weeks): submaximal isotonic — prone leg curl, bridge\n• Stage 3 (3–6 weeks): eccentric loading — Nordic hamstring curl, Romanian deadlift\n• Stage 4 (6–10 weeks): sprint mechanics, progressive speed work\n• Return to sprint criteria: pain-free at max speed + strength symmetry >90% + hop tests >90%\n• Never return to sprinting without eccentric capacity — re-injury rate 12–24% in first month" },

    { id:"cp_hip_hs03", deck:"clinical", domain:"Hip", subtopic:"Hamstring Strain",
    front:"What is the Nordic hamstring curl, what is the evidence for it, and what is proximal hamstring tendinopathy (5)?",
    back:"• Nordic: 65% reduction in hamstring injury rate with 10-week program (Petersen 2011 BJSM)\n• HSR equivalent or superior to eccentric alone (Beyer 2015)\n• Proximal hamstring tendinopathy: deep buttock pain aggravated by sitting and running — insidious onset\n• Proximal tendinopathy management: heavy slow resistance; avoid sustained sitting and aggressive stretching\n• Proximal avulsion: >2cm retraction + young active patient = surgical referral urgently" },

    { id:"cp_hip_snap01", deck:"clinical", domain:"Hip", subtopic:"Snapping Hip",
    front:"The two types of snapping hip and how is each managed: external (most common), internal, external, internal, intra-articular snap, uss dynamic (6)?",
    back:"• External (most common): ITB/gluteus maximus snaps over greater trochanter — lateral snap\n• Internal: iliopsoas tendon snaps over iliopectineal eminence — groin snap\n• External: usually painless unless associated GTPS — hip abductor strengthening, compressive load management\n• Internal: usually painless unless associated tendinopathy — gradual iliopsoas loading\n• Intra-articular snap: painful — loose body or labral tear; MRI arthrogram required\n• USS dynamic: confirms snap type — guides targeted management" },

    { id:"cp_kn_acl01", deck:"clinical", domain:"Knee", subtopic:"ACL Tear",
    front:"ACL tear: typical mechanism, immediate presentation, haemarthrosis significance, and clinical test accuracy (4)?",
    back:"• Non-contact (70%): deceleration, cutting, landing with dynamic valgus + IR + near extension\n• Immediate: audible pop + rapid haemarthrosis within 2–4 hours\n• Haemarthrosis within 4 hours: ACL tear until proven otherwise\n• Lachman (20–30° flexion): Sn 0.85, Sp 0.94 — gold standard clinical test\n• Pivot shift: Sn 0.24 awake but Sp 0.98 — best rule-in when positive" },

    { id:"cp_kn_acl02", deck:"clinical", domain:"Knee", subtopic:"ACL Tear",
    front:"What concomitant injuries must be assessed after ACL tear (5)?",
    back:"• ACL + lateral meniscus: most common non-contact combination\n• ACL + MCL + medial meniscus (unhappy triad): contact valgus mechanism\n• Always assess: MCL (valgus stress), PCL (sag sign), LCL/PLC (dial test)\n• Medial meniscus tear rate increases significantly each year of ACL deficiency\n• MRI mandatory — identifies associated injuries that change surgical planning" },

    { id:"cp_kn_acl03", deck:"clinical", domain:"Knee", subtopic:"ACL Tear",
    front:"What are the surgical vs conservative indications and return to sport criteria for ACL tear (5)?",
    back:"• Surgical: young patient, high-demand sport/work, positive pivot shift, meniscal/PLC tear\n• Conservative: low-demand, older, coper (~15–20% remain functionally stable)\n• RTS criteria: LSI ≥90% (strength + hop tests), ACL-RSI ≥65, minimum 9 months\n• Return before 9 months: 3–4× higher re-injury risk\n• Young athletes: non-operative re-injury risk 3–4× higher — strong evidence for reconstruction" },

    { id:"cp_kn_acl04", deck:"clinical", domain:"Knee", subtopic:"ACL Tear",
    front:"What is the post-ACL reconstruction rehabilitation progression",
    back:"• Phase 1 (0–2 weeks): swelling control, quad activation, full extension, ROM 0–90°\n• Phase 2 (2–6 weeks): progressive WB, CKC exercises, ROM 0–130°\n• Phase 3 (6–12 weeks): strengthening — leg press, squat, hamstring, hip\n• Phase 4 (12–24 weeks): running progression, OKC from 90–40°\n• Phase 5 (6–9 months): full contact\n• WorkCover RTW: sedentary 2–4 weeks, light manual 3 months, heavy manual 6–9 months" },

    { id:"cp_kn_men01", deck:"clinical", domain:"Knee", subtopic:"Meniscal Tear",
    front:"What determines meniscal repair vs partial meniscectomy, and what is a meniscal root tear (5)?",
    back:"• Repair: peripheral (red zone), young patient (<40), concurrent ACL reconstruction\n• Meniscectomy: central (white zone), complex/radial, older patient\n• Root tear: avulsion of meniscal horn — causes meniscal extrusion + rapid progressive OA\n• Root tear management: urgent surgical repair — time-sensitive; do not rehabilitate as simple meniscal tear\n• Evidence: exercise = surgery for degenerative meniscal tears at 2 years (ESCAPE trial)" },

    { id:"cp_kn_pfp01", deck:"clinical", domain:"Knee", subtopic:"Patellofemoral Pain",
    front:"What is the clinical presentation of PFP and what are the contributing factors (6)?",
    back:"• Diffuse peripatellar pain; worse prolonged sitting (theatre sign), stairs, squatting\n• Bilateral in 25–50%; most common in female runners and adolescents\n• Local: patellar maltracking, lateral retinacular tightness, VMO inhibition\n• Proximal: hip abductor weakness → femoral IR → increased lateral patellar load\n• Distal: foot pronation → tibial IR → increases effective Q-angle\n• Assess hip, knee, and foot — single-plane thinking misses the diagnosis" },

    { id:"cp_kn_pfp02", deck:"clinical", domain:"Knee", subtopic:"Patellofemoral Pain",
    front:"What is the loading progression for PFP and the role of hip strengthening (6)?",
    back:"• Stage 1: pain-free range, avoid deep flexion (>60°) and high PFJRF activities\n• Stage 2: progressive quad and hip — mini-squat, leg press, hip abductor strengthening\n• Stage 3: functional — squat depth progression, step-downs, lunges\n• Stage 4: sport-specific running and jumping\n• Hip strengthening alone reduces PFP (Khayambashi 2012); combined hip + knee superior to knee alone\n• PFJRF highest 60–90° — limit depth acutely; 24-hour rule guides progression" },

    { id:"cp_kn_pfp03", deck:"clinical", domain:"Knee", subtopic:"Patellofemoral Pain",
    front:"The prognosis for PFP and how do you differentiate it from patellar tendinopathy: pfp prognosis, pfp, patellar tendinopathy, palpation, treatment differs (5)?",
    back:"• PFP prognosis: poor long-term — up to 50% still symptomatic at 5–8 years\n• PFP: diffuse peripatellar; worse during activity (prolonged sitting, stairs); theatre sign positive\n• Patellar tendinopathy: focal inferior pole; worse AFTER activity (next morning); VISA-P score\n• Palpation: PFP = peripatellar; tendinopathy = single finger inferior pole identification\n• Treatment differs: PFP = hip + quad + load management; tendinopathy = progressive tendon loading" },

    { id:"cp_kn_pat01", deck:"clinical", domain:"Knee", subtopic:"Patellar Tendinopathy",
    front:"What is the loading progression for patellar tendinopathy and why should passive stretching be avoided",
    back:"• Stage 1 (reactive): isometric — wall sit, Spanish squat — immediate analgesia\n• Stage 2 (HSR): heavy slow resistance — leg press, squat, leg extension 90–40°\n• Stage 3 (energy storage): plyometrics — drop jump, bounding, sport-specific\n• Stage 4: return to sport with progressive jumping load\n• Avoid passive quad stretch: deep knee flexion compresses tendon against inferior patellar pole → flare\n• 24-hour rule; corticosteroid injection — worse outcomes than exercise at 12 months" },

    { id:"cp_kn_mcl01", deck:"clinical", domain:"Knee", subtopic:"MCL Sprain",
    front:"MCL sprain grading, management, and what concomitant injuries must be excluded: grade i, grade ii, grade iii, exclude, combined acl + grade (5)?",
    back:"• Grade I: mild, no instability → conservative, RTS 1–2 weeks\n• Grade II: soft end-feel on valgus → hinge brace, RTS 4–6 weeks\n• Grade III: gross instability → conservative if isolated; surgical if combined ACL or PCL\n• Exclude: ACL (Lachman), PCL (sag sign), medial meniscus (Thessaly), PLC (dial test)\n• Combined ACL + Grade III MCL: staged surgery — MCL heals first, then ACL reconstruction" },

    { id:"cp_kn_itb01", deck:"clinical", domain:"Knee", subtopic:"ITB Syndrome",
    front:"What is the mechanism of ITB syndrome and why does stretching not address it (5)?",
    back:"• Compression of fat pad beneath ITB at lateral femoral epicondyle at ~30° flexion (not friction)\n• ITB is not truly stretchable — dense fascial band with minimal elastic capacity\n• Stretching forces hip adduction = increases compressive load = worsens symptoms\n• Target: hip abductor strengthening, running technique modification (reduce crossover gait, increase cadence)\n• Noble test: direct pressure at lateral epicondyle at 30° → reproduces pain" },

    { id:"cp_af_las01", deck:"clinical", domain:"Ankle & Foot", subtopic:"Lateral Ankle Sprain",
    front:"Lateral ankle sprain: Ottawa Rule indications, fracture patterns to exclude, grading, and neurovascular check (4)?",
    back:"• Apply Ottawa Ankle Rules: bony tenderness at posterior tip fibula/tibia, navicular, or 5th metatarsal base + unable to WB 4 steps\n• Ottawa negative: fracture effectively excluded — X-ray not required\n• Exclude: 5th metatarsal fracture, peroneal tendon tear, syndesmosis injury, OCD talar lesion\n• Grade: I (stretch, no instability), II (partial tear, some instability), III (complete tear, gross instability)" },

    { id:"cp_af_las02", deck:"clinical", domain:"Ankle & Foot", subtopic:"Lateral Ankle Sprain",
    front:"What is the acute management and rehabilitation progression for Grade II lateral ankle sprain",
    back:"• PEACE (first 72hrs): Protect, Elevate, Avoid anti-inflammatories, Compress, Educate\n• LOVE (subacute): Load (pain-guided), Optimism, Vascularisation, Exercise\n• Week 1–2: protected WB (brace), peroneal activation\n• Week 2–4: proprioceptive training — balance board, peroneal strengthening\n• Week 4–6: jogging, lateral movement, agility\n• Functional ankle brace on return to sport: reduces re-injury 50% (Verhagen 2004)" },

    { id:"cp_af_las03", deck:"clinical", domain:"Ankle & Foot", subtopic:"Lateral Ankle Sprain",
    front:"You differentiate lateral ankle sprain from syndesmosis injury: mechanism, location, squeeze test, er stress test, recovery, never manage syndesmosis as (6)?",
    back:"• Mechanism: ATFL = inversion + plantarflexion; syndesmosis = ER + dorsiflexion\n• Location: ATFL = anterior to fibula; syndesmosis = AITFL (anterolateral tibiofibular)\n• Squeeze test: compress fibula to tibia at mid-calf → distal pain = syndesmosis\n• ER stress test: passive ER of foot → AITFL pain = syndesmosis\n• Recovery: syndesmosis takes 2–4× longer than equivalent ATFL grade\n• Never manage syndesmosis as ATFL sprain — prolonged poor outcome" },

    { id:"cp_af_las04", deck:"clinical", domain:"Ankle & Foot", subtopic:"Lateral Ankle Sprain",
    front:"What is chronic ankle instability and what are the WorkCover priorities for ankle sprain (5)?",
    back:"• Mechanical: ATFL/CFL laxity; functional: proprioceptive deficit + delayed peroneal reaction\n• Both must be addressed — balance + perturbation training essential\n• Brostrom reconstruction: if conservative fails at 6 months\n• WorkCover: Grade I = modified duties same week; Grade II = 2–4 weeks; Grade III = 8–12 weeks\n• COC: 'WB with brace on even surfaces, no uneven terrain, no ladder/scaffold work'" },

    { id:"cp_af_at01", deck:"clinical", domain:"Ankle & Foot", subtopic:"Achilles Tendinopathy",
    front:"How do you differentiate midportion from insertional Achilles tendinopathy and why does it matter (5)?",
    back:"• Midportion: pain 2–6cm proximal to insertion — eccentric loading appropriate\n• Insertional: pain at bone-tendon junction — avoid eccentric below neutral (compressive load worsens)\n• Royal London Hospital test: pain reduces in plantarflexion = midportion\n• Alfredson's eccentric protocol (heel drops over step): midportion only — will aggravate insertional\n• Insertional: isometric and concentric at neutral + above; heel raise reduces compression" },

    { id:"cp_af_at02", deck:"clinical", domain:"Ankle & Foot", subtopic:"Achilles Tendinopathy",
    front:"What is the loading progression for midportion Achilles tendinopathy and the evidence base",
    back:"• Stage 1 (reactive): isometric — 45s holds × 5, pain ≤4/10\n• Stage 2 (HSR): bilateral → single leg heel raise with load; 3×15, 3×12, 3×8\n• Stage 3: walk → jog → run progression; hopping\n• Stage 4: sport-specific\n• HSR equivalent or superior to Alfredson eccentric alone (Beyer 2015)\n• Corticosteroid: worse outcomes at 12 months; peritendinous injection associated with rupture risk" },

    { id:"cp_af_at03", deck:"clinical", domain:"Ankle & Foot", subtopic:"Achilles Tendinopathy",
    front:"What are the WorkCover priorities and return to running criteria for Achilles tendinopathy (6)?",
    back:"• WorkCover: document occupational loading — walking distance per shift, surface, footwear\n• Heel raise insole: immediate — reduces Achilles load\n• RTW: progressive walking distance, avoid prolonged standing on hard surfaces\n• COC: 'walking ≤30 min continuously, no uneven terrain, heel raise worn, avoid barefoot at work'\n• Return to running: morning stiffness <20 min, pain ≤2/10 at start, single leg heel raise >25 reps\n• Progress distance before speed; 8–12mm heel drop footwear reduces load during transition" },

    { id:"cp_af_rup01", deck:"clinical", domain:"Ankle & Foot", subtopic:"Achilles Tendon Rupture",
    front:"What is the clinical presentation of Achilles rupture and what determines surgical vs conservative management (6)?",
    back:"• Sudden posterior ankle pain + pop; unable to perform single leg heel raise\n• Thompson test: squeeze calf — absent plantarflexion (Sn 0.96, Sp 0.93)\n• Palpable gap 2–6cm proximal to insertion in acute cases\n• Conservative (Exeter protocol) vs surgical: equivalent outcomes at 1–2 years with early functional rehab\n• Re-rupture: surgical ~3.9% vs conservative ~9.8%\n• Surgical preference: young athlete, elite, gap >10mm on USS" },

    { id:"cp_af_rup02", deck:"clinical", domain:"Ankle & Foot", subtopic:"Achilles Tendon Rupture",
    front:"The Exeter protocol for conservative Achilles tendon rupture management: week 0–2, week 2–4, week 6–8, week 8–12, uss at 6 weeks, return to sport (6)?",
    back:"• Week 0–2: NWB boot with 3 heel wedges (30° equinus)\n• Week 2–4: progressive WB — remove one wedge at week 2, 4, 6\n• Week 6–8: flat shoe, full WB, begin strengthening\n• Week 8–12: progressive calf strengthening, walking program\n• USS at 6 weeks: confirm tendon continuity before removing final wedge\n• Return to sport: 9–12 months — full single leg heel raise + criteria-based" },

    { id:"cp_af_php01", deck:"clinical", domain:"Ankle & Foot", subtopic:"Plantar Heel Pain",
    front:"Plantar heel pain: cardinal symptom, differentiating features, pathology (not inflammation), and management implication (4)?",
    back:"• Medial calcaneal tuberosity pain — worst with first steps in morning, eases with activity\n• First-step test: cardinal feature — differentiates from fat pad syndrome, Baxter's nerve, stress fracture\n• Pathology: load-related degeneration at plantar fascia origin — NOT true inflammation\n• Implication: anti-inflammatories misdirected for chronic cases; load management is primary\n• Heel spur: secondary ossification — not the pain source; commonly asymptomatic" },

    { id:"cp_af_php02", deck:"clinical", domain:"Ankle & Foot", subtopic:"Plantar Heel Pain",
    front:"The management progression for plantar heel pain: stage 1, stage 2, stage 3, stage 4, calf stretching, eswt, natural history (7)?",
    back:"• Stage 1: heel cup + night splint (maintains DF during sleep, reduces first-step pain)\n• Stage 2: intrinsic foot strengthening — short foot exercise, toe curls\n• Stage 3: windlass loading — calf raises with towel under toes, progressive loading\n• Stage 4: running, jumping, return to full activity\n• Calf stretching: addresses DF deficit driving fascia overload — plantar fascia-specific stretch superior (DiGiovanni 2003)\n• ESWT: indicated after 3 months failure; superior to sham at 12 months (Rompe 2009)\n• Natural history: 80–90% resolve within 12 months" },

    { id:"cp_af_php03", deck:"clinical", domain:"Ankle & Foot", subtopic:"Plantar Heel Pain",
    front:"Baxter's nerve entrapment and how does it mimic plantar fasciitis: first branch of lateral, up to 20% of chronic, differentiator, tinel's, workcover, coc (6)?",
    back:"• First branch of lateral plantar nerve — entrapment causes medial heel pain\n• Up to 20% of chronic plantar heel pain may involve Baxter's nerve\n• Differentiator: neurological symptoms, medial heel tenderness more proximal, intrinsic wasting\n• Tinel's: positive at tarsal tunnel reproduces symptoms\n• WorkCover: prolonged standing workers — document occupational load and footwear\n• COC: 'no prolonged standing >30 minutes without break, cushioned footwear, anti-fatigue mat required'" },

    { id:"cp_af_5mt01", deck:"clinical", domain:"Ankle & Foot", subtopic:"5th Metatarsal Fracture",
    front:"What are the two 5th metatarsal fracture patterns and how does each drive management",
    back:"• Zone 1 (avulsion): base of 5th MT — peroneus brevis pull; X-ray transverse at base\n• Zone 2 (Jones fracture): metaphyseal-diaphyseal junction — poor blood supply, non-union risk\n• Avulsion: conservative — boot/walking shoe, return 4–6 weeks\n• Jones fracture: surgical fixation in athletes — high non-union rate conservative\n• Distinguish on X-ray: avulsion = at tuberosity; Jones = 1.5cm distal at junction\n• WorkCover: Jones fracture = refer to orthopaedic surgeon — never treat as simple avulsion" },

    { id:"cp_paed_os01", deck:"clinical", domain:"Paediatric", subtopic:"Osgood-Schlatter Disease",
    front:"What is Osgood-Schlatter disease and how is it managed (6)?",
    back:"• Tibial tuberosity apophysitis — patellar tendon traction on immature apophysis\n• Age: 10–15 years (boys), 8–13 years (girls) — adolescent growth spurt; bilateral 25–30%\n• Presentation: tibial tuberosity pain + swelling, worse kneeling/running/jumping\n• Self-limiting: resolves when growth plate closes — 12–24 months\n• Management: relative load reduction, quad and hamstring flexibility, return to sport as symptoms allow\n• Never restrict activity completely — pain-guided participation is appropriate" },

    { id:"cp_paed_sev01", deck:"clinical", domain:"Paediatric", subtopic:"Sever's Disease",
    front:"Sever's disease and how is it managed: calcaneal apophysitis, age, presentation, squeeze test, management, self-limiting, return to sport (7)?",
    back:"• Calcaneal apophysitis — Achilles traction on immature calcaneal apophysis\n• Age: 8–14 years; bilateral common; worsens during growth spurts\n• Presentation: posterior heel pain worse with running and jumping\n• Squeeze test: medial-lateral calcaneal compression at apophysis = positive\n• Management: heel raise, relative load reduction, calf stretching, supportive footwear\n• Self-limiting: resolves with physis fusion — 12–18 months\n• Return to sport: pain-guided — no evidence activity restriction speeds resolution" },

    { id:"cp_paed_spon01", deck:"clinical", domain:"Paediatric", subtopic:"Adolescent Spondylolysis",
    front:"What is adolescent spondylolysis and how is it managed (6)?",
    back:"• Pars interarticularis stress fracture at L5 — extension-loaded sports (gymnastics, cricket, AFL)\n• One-leg extension test: stand on one leg, extend spine — reproduces ipsilateral pain\n• CT for fracture; MRI/SPECT-CT for active stress reaction\n• Management: activity modification 3–6 months; CT-confirmed healing before graduated return\n• ~75% of acute stress reactions heal with conservative management\n• Return to sport: 6 weeks graduated after CT-confirmed healing" },

    { id:"cp_paed_sh01", deck:"clinical", domain:"Paediatric", subtopic:"Salter-Harris Fractures",
    front:"What is the Salter-Harris classification and the key clinical rule in skeletally immature patients (6)?",
    back:"• Grade I: physis only — X-ray may be normal; physeal tenderness = fracture until proven otherwise\n• Grade II: physis + metaphysis — most common, good prognosis\n• Grade III: physis + epiphysis — intra-articular, surgical if displaced\n• Grade IV: physis + metaphysis + epiphysis — surgical\n• Grade V: crush injury — poorest prognosis, growth arrest possible\n• Never diagnose ligament sprain without excluding growth plate injury in skeletally immature" },

    { id:"cp_paed_reds01", deck:"clinical", domain:"Paediatric", subtopic:"RED-S",
    front:"What is RED-S and what are the clinical signs to screen for in young athletes (6)?",
    back:"• Relative Energy Deficiency in Sport: insufficient caloric intake relative to energy expenditure\n• MSK signs: stress fractures (multiple or atypical sites), poor bone density for age\n• Other: amenorrhoea, fatigue, poor performance, recurrent illness, bradycardia\n• Screen: bone stress injuries in young athletes + low BMI or disordered eating history\n• Refer: dietitian + sports physician + psychologist — multidisciplinary management\n• Males also affected — broader than female athlete triad" },

    { id:"cp_th_fac01", deck:"clinical", domain:"Thoracic Spine", subtopic:"Thoracic Facet Dysfunction",
    front:"What is thoracic facet dysfunction and why does thoracic hypomobility affect shoulder and cervical presentations (6)?",
    back:"• Thoracic facets oriented ~60° to horizontal — primary motion is rotation\n• Restriction: limited thoracic rotation and lateral flexion\n• Thoracic kyphosis: anterior scapular tipping → reduced upward rotation → reduced subacromial space\n• T-spine extension contributes to cervical extension — restriction loads cervical segments\n• Thoracic mobilisation before cervical or shoulder treatment improves immediate range in both regions\n• Treatment: thoracic rotation mobilisation, SNAGS, extension PPIVT at restricted levels" },

    { id:"cp_th_tos01", deck:"clinical", domain:"Thoracic Spine", subtopic:"Thoracic Outlet Syndrome",
    front:"TOS and how is it assessed: compression of brachial plexus, subclavian, neurogenic tos, vascular tos, roos test, sites, management (6)?",
    back:"• Compression of brachial plexus, subclavian artery or vein between clavicle and 1st rib\n• Neurogenic TOS: C8/T1 distribution — medial forearm + hand symptoms (most common)\n• Vascular TOS: pallor, coldness, absent radial pulse with provocation\n• Roos test: 3 minutes ABD + ER → reproduces symptoms\n• Sites: scalene triangle, costoclavicular space, pectoralis minor tunnel\n• Management: scalene and pectoralis minor stretching, posture correction, first rib mobilisation" },

    { id:"cp_th_red01", deck:"clinical", domain:"Thoracic Spine", subtopic:"Thoracic Red Flags",
    front:"What are the red flags for serious thoracic pathology requiring urgent imaging and referral (8)?",
    back:"• Constant progressive pain unrelated to posture or movement\n• Night pain waking from sleep\n• History of malignancy\n• Age >50 with new thoracic pain\n• Unexplained weight loss or fever\n• Neurological signs (myelopathy, bladder/bowel)\n• Any of these: urgent imaging and medical referral — do not treat as mechanical\n• Thoracic malignancy from mets is more common than primary — always take cancer history" }
];


const ALL_BATCHES = {
  "shoulder-v4":         SHOULDER_BATCH,
  "elbow-v4":            ELBOW_BATCH,
  "wrist-hand-v4":       WRIST_HAND_BATCH,
  "hip-v1":              HIP_BATCH,
  "knee-v1":             KNEE_BATCH,
  "ankle-foot-v1":       ANKLE_FOOT_BATCH,
  "cervical-v1":         CERVICAL_BATCH,
  "thoracic-v1":         THORACIC_BATCH,
  "lumbar-v1":           LUMBAR_BATCH,
  "sij-v1":              SIJ_BATCH,
  "neuroanatomy-v1":     NEURO_BATCH,
  "tissue-physio-v1":    TISSUE_PHYSIOLOGY_BATCH,
  "clinical-patterns-v1": CLINICAL_PATTERNS_BATCH,
};

// localStorage-based storage — persists on this device/browser between sessions
const LS_PREFIX = "msk_fc_";

function storageGet(key) {
  try {
    const raw = localStorage.getItem(LS_PREFIX + key);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
    return true;
  } catch { return false; }
}

function storageTest() {
  try {
    localStorage.setItem(LS_PREFIX + "_test", "1");
    const ok = localStorage.getItem(LS_PREFIX + "_test") === "1";
    localStorage.removeItem(LS_PREFIX + "_test");
    return ok;
  } catch { return false; }
}

function todayStr() { return new Date().toISOString().slice(0, 10); }
function updateStreak(streak) {
  const today = todayStr();
  if (streak.lastStudied === today) return streak;
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  return { count: streak.lastStudied === yesterday ? streak.count + 1 : 1, lastStudied: today };
}

const GRADES = [
  { label:"Again", color:"#e05252", key:0, hint:"< 1 day" },
  { label:"Hard",  color:"#d4872a", key:1, hint:"1 day"   },
  { label:"Good",  color:"#3a9e5f", key:2, hint:"~4 days" },
  { label:"Easy",  color:"#3b7dd8", key:3, hint:"~7 days" },
];
const DECK_META = {
  anatomy:  { label:"Anatomy",  color:"#4ade80", dimColor:"#4ade8022", borderColor:"#4ade8040" },
  clinical: { label:"Clinical", color:"#60a5fa", dimColor:"#60a5fa22", borderColor:"#60a5fa40" },
};
const T = {
  bg:"#0d1117", surface:"#161b22", border:"#21262d",
  text:"#e6edf3", muted:"#7d8590", green:"#3fb950", red:"#f85149",
};

export default function App() {
  const [ready,          setReady]          = useState(false);
  const [cards,          setCards]          = useState([]);
  const [progress,       setProgress]       = useState({});
  const [streak,         setStreak]         = useState({ count:0, lastStudied:"" });
  const [activeDecks,    setActiveDecks]    = useState(new Set(["anatomy"]));
  const [activeDomains,  setActiveDomains]  = useState(new Set());
  const [activeSubtopics,setActiveSubtopics]= useState(new Set());
  const [view,           setView]           = useState("study");
  const [flipped,        setFlipped]        = useState(false);
  const [exiting,        setExiting]        = useState(false);
  const [sessionCount,   setSessionCount]   = useState(0);
  const [storageOk,      setStorageOk]      = useState(null);
  const [shuffle,        setShuffle]        = useState(false);
  const [shuffleQueue,   setShuffleQueue]   = useState([]);

  useEffect(() => {
    // localStorage is synchronous — no async needed
    const ok = storageTest();
    setStorageOk(ok);

    // Load all card batches — install new ones only
    let installed = storageGet("installed_batches") || [];
    let allCards  = storageGet("all_cards") || [];
    let changed   = false;

    for (const [batchId, batch] of Object.entries(ALL_BATCHES)) {
      if (!installed.includes(batchId)) {
        const existingIds = new Set(allCards.map(c => c.id));
        const newCards = batch.filter(c => !existingIds.has(c.id));
        allCards = [...allCards, ...newCards];
        installed.push(batchId);
        changed = true;
      }
    }
    if (changed) {
      storageSet("all_cards", allCards);
      storageSet("installed_batches", installed);
    }

    // Load progress — only initialise cards with no existing entry
    const prog = storageGet("card_progress") || {};
    let progChanged = false;
    for (const c of allCards) {
      if (prog[c.id] === undefined || prog[c.id] === null) {
        prog[c.id] = freshProgress();
        progChanged = true;
      }
    }
    if (progChanged) storageSet("card_progress", prog);

    // Load streak
    const str = storageGet("streak") || { count:0, lastStudied:"" };

    setCards(allCards);
    setProgress(prog);
    setStreak(str);
    setReady(true);
  }, []);

  const saveProgress = useCallback((np) => {
    setProgress(np); storageSet("card_progress", np);
  }, []);

  // Multi-select filter derivation
  const deckCards     = activeDecks.size === 0
    ? cards
    : cards.filter(c => activeDecks.has(c.deck));
  const domainCards   = activeDomains.size === 0
    ? deckCards
    : deckCards.filter(c => activeDomains.has(c.domain));
  const filteredCards = activeSubtopics.size === 0
    ? domainCards
    : domainCards.filter(c => activeSubtopics.has(c.subtopic));
  const dueCards      = filteredCards.filter(c => progress[c.id] && progress[c.id].nextReview <= Date.now());
  const activeQueue   = shuffle
    ? (shuffleQueue.length > 0 ? shuffleQueue : [...dueCards].sort(() => Math.random() - 0.5))
    : dueCards;
  const current       = activeQueue[0] || null;
  const allDomains    = [...new Set(deckCards.map(c => c.domain))];
  const allSubtopics  = [...new Set(domainCards.map(c => c.subtopic))];
  const totalDue      = cards.filter(c => progress[c.id] && progress[c.id].nextReview <= Date.now()).length;
  const pct           = filteredCards.length > 0 ? Math.round(((filteredCards.length - dueCards.length) / filteredCards.length) * 100) : 0;
  const futureDue     = filteredCards.filter(c => progress[c.id] && progress[c.id].nextReview > Date.now());
  const nextDueMs     = futureDue.length > 0 ? Math.min(...futureDue.map(c => progress[c.id].nextReview)) : null;
  // dm: pick first active deck meta, fallback anatomy
  const firstDeck     = activeDecks.size > 0 ? [...activeDecks][0] : "anatomy";
  const dm            = DECK_META[firstDeck] || DECK_META.anatomy;

  const hasFilters    = activeDecks.size !== 1 || !activeDecks.has("anatomy") || activeDomains.size > 0 || activeSubtopics.size > 0;

  const toggleDeck = (key) => {
    setActiveDecks(prev => {
      const next = new Set(prev);
      if (next.has(key) && next.size === 1) return next; // keep at least one
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
    setActiveDomains(new Set());
    setActiveSubtopics(new Set());
    setFlipped(false);
  };

  const toggleDomain = (d) => {
    setActiveDomains(prev => {
      const next = new Set(prev);
      next.has(d) ? next.delete(d) : next.add(d);
      return next;
    });
    setActiveSubtopics(new Set());
    setFlipped(false);
  };

  const toggleSubtopic = (st) => {
    setActiveSubtopics(prev => {
      const next = new Set(prev);
      next.has(st) ? next.delete(st) : next.add(st);
      return next;
    });
    setFlipped(false);
  };

  const clearFilters = () => {
    setActiveDecks(new Set(["anatomy"]));
    setActiveDomains(new Set());
    setActiveSubtopics(new Set());
    setFlipped(false);
    if (shuffle) setShuffleQueue([]);
  };

  const gradeCard = (g) => {
    if (!current) return;
    setExiting(true);
    const ns = updateStreak(streak);
    setStreak(ns);
    storageSet("streak", ns);
    setTimeout(() => {
      const np = { ...progress, [current.id]: { ...progress[current.id], ...sm2(progress[current.id], g) } };
      saveProgress(np);
      if (shuffle) {
        setShuffleQueue(q => {
          const remaining = q.slice(1);
          if (remaining.length === 0) {
            const updated = filteredCards.filter(c => np[c.id] && np[c.id].nextReview <= Date.now());
            return [...updated].sort(() => Math.random() - 0.5);
          }
          return remaining;
        });
      }
      setFlipped(false);
      setExiting(false);
      setSessionCount(s => s+1);
    }, 200);
  };

  const toggleShuffle = () => {
    setShuffle(s => {
      const next = !s;
      if (next) {
        setShuffleQueue([...dueCards].sort(() => Math.random() - 0.5));
      } else {
        setShuffleQueue([]);
      }
      return next;
    });
  };

  if (!ready) return (
    <div style={{ background:T.bg, minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Inter', system-ui, sans-serif", color:T.muted, fontSize:14 }}>
      Loading…
    </div>
  );

  return (
    <div style={{ background:T.bg, minHeight:"100vh", color:T.text, fontFamily:"'Inter', system-ui, -apple-system, sans-serif", display:"flex", flexDirection:"column", fontSize:14 }}>

      <header style={{ background:T.surface, borderBottom:`1px solid ${T.border}`, padding:"0 20px", display:"flex", alignItems:"center", justifyContent:"space-between", height:50, flexShrink:0 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <span style={{ fontSize:13, fontWeight:700, letterSpacing:"-0.2px" }}>MSK Flashcards</span>
          {streak.count > 0 && <span style={{ fontSize:11, color:"#f0883e", fontWeight:700 }}>🔥 {streak.count}</span>}
          {sessionCount > 0 && <span style={{ fontSize:11, color:T.muted }}>+{sessionCount} today</span>}
          {storageOk === false && <span style={{ fontSize:10, color:"#f85149", background:"#f8514918", border:"1px solid #f8514938", borderRadius:10, padding:"1px 8px" }}>⚠ progress wont save</span>}
          {storageOk === true && <span style={{ fontSize:10, color:"#3fb950", background:"#3fb95018", border:"1px solid #3fb95038", borderRadius:10, padding:"1px 8px" }}>✓ synced</span>}
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
          <button onClick={toggleShuffle}
            title="Shuffle mode"
            style={{
              background: shuffle ? "#3b7dd820" : "transparent",
              border: `1px solid ${shuffle ? "#3b7dd8" : T.border}`,
              borderRadius: 6,
              padding: "4px 10px",
              fontSize: 12,
              color: shuffle ? "#3b7dd8" : T.muted,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 5,
              fontWeight: shuffle ? 700 : 400,
              transition: "all 0.15s",
            }}>
            ⇄ {shuffle ? "Shuffle ON" : "Shuffle"}
          </button>
          <div style={{ display:"flex", gap:2 }}>
            {["study","stats","browse"].map(v => (
              <button key={v} onClick={() => setView(v)}
                style={{ background:view===v?"#21262d":"transparent", color:view===v?T.text:T.muted, border:"none", borderRadius:6, padding:"4px 11px", fontSize:12, fontWeight:500, cursor:"pointer" }}>
                {v.charAt(0).toUpperCase()+v.slice(1)}
              </button>
            ))}
          </div>
          </div>
          <span style={{ background:totalDue>0?"#f8514918":"#3fb95018", color:totalDue>0?T.red:T.green, border:`1px solid ${totalDue>0?"#f8514938":"#3fb95038"}`, borderRadius:20, padding:"2px 10px", fontSize:11, fontWeight:700 }}>
            {totalDue} due
          </span>
        </div>
      </header>

      <div style={{ background:T.surface, borderBottom:`1px solid ${T.border}`, padding:"7px 20px", display:"flex", gap:6, alignItems:"center", flexShrink:0 }}>
        {Object.entries(DECK_META).map(([key, meta]) => {
          const count = cards.filter(c => c.deck===key).length;
          const due   = cards.filter(c => c.deck===key && progress[c.id] && progress[c.id].nextReview<=Date.now()).length;
          const active = activeDecks.has(key);
          return (
            <button key={key} onClick={() => toggleDeck(key)}
              style={{ padding:"5px 14px", borderRadius:20, border:`1px solid ${active?meta.color:T.border}`, background:active?meta.dimColor:"transparent", color:active?meta.color:T.muted, fontSize:12, fontWeight:active?700:400, cursor:"pointer", transition:"all 0.15s", display:"flex", alignItems:"center", gap:6 }}>
              {meta.label} <span style={{ fontSize:10, opacity:0.6 }}>{count}</span>
              {due>0 && <span style={{ background:"#f8514925", color:T.red, borderRadius:10, padding:"0 6px", fontSize:10, fontWeight:700 }}>{due}</span>}
            </button>
          );
        })}
        {hasFilters && (
          <button onClick={clearFilters}
            style={{ marginLeft:"auto", padding:"4px 12px", borderRadius:20, border:`1px solid ${T.border}`, background:"transparent", color:T.muted, fontSize:11, cursor:"pointer", transition:"all 0.15s" }}
            onMouseEnter={e => { e.target.style.color=T.red; e.target.style.borderColor=T.red; }}
            onMouseLeave={e => { e.target.style.color=T.muted; e.target.style.borderColor=T.border; }}>
            ✕ Clear
          </button>
        )}
      </div>

      <div style={{ background:"#111620", borderBottom:`1px solid ${T.border}`, padding:"6px 20px", display:"flex", gap:5, overflowX:"auto", flexShrink:0, scrollbarWidth:"none" }}>
        {allDomains.map(d => {
          const due = deckCards.filter(c => c.domain===d && progress[c.id] && progress[c.id].nextReview<=Date.now()).length;
          const active = activeDomains.has(d);
          return (
            <button key={d} onClick={() => toggleDomain(d)}
              style={{ padding:"3px 12px", borderRadius:20, border:`1px solid ${active?dm.color:T.border}`, background:active?dm.dimColor:"transparent", color:active?dm.color:T.muted, fontSize:11, fontWeight:active?700:400, cursor:"pointer", whiteSpace:"nowrap", transition:"all 0.12s", flexShrink:0 }}>
              {d}{due>0?` (${due})`:""}
            </button>
          );
        })}
      </div>

      {activeDomains.size > 0 && allSubtopics.length > 0 && (
        <div style={{ background:T.bg, borderBottom:`1px solid ${T.border}`, padding:"5px 20px", display:"flex", gap:5, overflowX:"auto", flexShrink:0, scrollbarWidth:"none" }}>
          {allSubtopics.map(st => {
            const active = activeSubtopics.has(st);
            return (
              <button key={st} onClick={() => toggleSubtopic(st)}
                style={{ padding:"2px 10px", borderRadius:20, border:`1px solid ${active?dm.color+"80":T.border}`, background:active?dm.dimColor:"transparent", color:active?dm.color:T.muted, fontSize:11, fontWeight:active?600:400, cursor:"pointer", whiteSpace:"nowrap", transition:"all 0.12s", flexShrink:0 }}>
                {st}
              </button>
            );
          })}
        </div>
      )}

      <main style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", padding:"18px 16px", maxWidth:700, margin:"0 auto", width:"100%", boxSizing:"border-box" }}>

        {view==="study" && (
          <>
            <div style={{ width:"100%", display:"flex", justifyContent:"space-between", marginBottom:5 }}>
              <span style={{ fontSize:11, color:T.muted }}>{dueCards.length} remaining</span>
              <span style={{ fontSize:11, color:T.muted }}>{pct}%</span>
            </div>
            <div style={{ width:"100%", height:2, background:T.border, borderRadius:1, marginBottom:16, overflow:"hidden" }}>
              <div style={{ height:"100%", width:`${pct}%`, background:dm.color, borderRadius:1, transition:"width 0.4s ease" }} />
            </div>
            {current ? (
              <>
                <div onClick={() => !flipped && setFlipped(true)}
                  style={{ width:"100%", background:T.surface, border:`1px solid ${T.border}`, borderRadius:12, padding:"22px 20px", minHeight:180, cursor:flipped?"default":"pointer", userSelect:"none", display:"flex", flexDirection:"column", position:"relative", opacity:exiting?0:1, transform:exiting?"translateY(-5px)":"none", transition:"opacity 0.2s, transform 0.2s", marginBottom:12, boxSizing:"border-box" }}>
                  <span style={{ position:"absolute", top:12, right:14, background:dm.dimColor, color:dm.color, border:`1px solid ${dm.borderColor}`, borderRadius:10, padding:"1px 8px", fontSize:10, fontWeight:600 }}>
                    {current.subtopic}
                  </span>
                  <div style={{ fontSize:10, fontWeight:600, color:T.muted, textTransform:"uppercase", letterSpacing:"0.8px", marginBottom:11 }}>
                    {flipped?"Answer":"Question"}
                  </div>
                  <div style={{ fontSize:15, lineHeight:1.65, color:T.text, paddingRight:flipped?0:80 }}>
                    {current.front}
                  </div>
                  {flipped && (
                    <>
                      <div style={{ height:1, background:T.border, margin:"16px 0" }} />
                      <div style={{ fontSize:13, lineHeight:1.85, color:"#c9d1d9", whiteSpace:"pre-line" }}>
                        {current.back}
                      </div>
                      {current.link && (
                        <a href={current.link} target="_blank" rel="noopener noreferrer"
                          style={{ display:"inline-flex", alignItems:"center", gap:5, marginTop:14,
                            padding:"5px 14px", borderRadius:20,
                            border:"1px solid #2d6a9f", background:"#0d253f",
                            color:"#5ba3d9", fontSize:11, fontWeight:600,
                            textDecoration:"none" }}>
                          📷 View on Kenhub
                        </a>
                      )}
                    </>
                  )}
                  {!flipped && <div style={{ marginTop:"auto", paddingTop:14, fontSize:11, color:T.muted, textAlign:"center" }}>tap to reveal</div>}
                </div>
                {flipped && (
                  <div style={{ display:"flex", gap:8, width:"100%" }}>
                    {GRADES.map(g => (
                      <button key={g.key} onClick={() => gradeCard(g.key)}
                        style={{ flex:1, background:g.color+"15", color:g.color, border:`1px solid ${g.color}35`, borderRadius:10, padding:"11px 4px", fontSize:13, fontWeight:700, cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", gap:3, transition:"background 0.1s" }}
                        onMouseEnter={e => e.currentTarget.style.background=g.color+"28"}
                        onMouseLeave={e => e.currentTarget.style.background=g.color+"15"}>
                        {g.label}
                        <span style={{ fontSize:10, fontWeight:400, opacity:0.65 }}>{g.hint}</span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div style={{ textAlign:"center", padding:"48px 20px" }}>
                <div style={{ fontSize:28, marginBottom:10 }}>✓</div>
                <div style={{ fontSize:16, fontWeight:700, color:T.green, marginBottom:6 }}>
                  All caught up{activeDomains.size > 0 ? [...activeDomains][0] : 'All'!=="All"?` — ${activeDomains.size > 0 ? [...activeDomains][0] : 'All'}`:""}
                </div>
                <div style={{ fontSize:12, color:T.muted, lineHeight:1.7 }}>
                  {nextDueMs
                    ? `Next review: ${new Date(nextDueMs).toLocaleDateString("en-AU",{weekday:"short",day:"numeric",month:"short"})} · ${new Date(nextDueMs).toLocaleTimeString("en-AU",{hour:"2-digit",minute:"2-digit"})}`
                    : "No upcoming cards in this filter."}
                </div>
                {streak.count>0 && <div style={{ marginTop:14, fontSize:12, color:"#f0883e", fontWeight:600 }}>🔥 {streak.count} day streak</div>}
              </div>
            )}
          </>
        )}

        {view==="stats" && (
          <div style={{ width:"100%" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
              <div>
                <div style={{ fontSize:14, fontWeight:700 }}>Progress</div>
                <div style={{ fontSize:11, color:T.muted, marginTop:2 }}>{cards.length} cards · {streak.count>0?`🔥 ${streak.count} day streak`:"No streak yet"}</div>
              </div>
              <button onClick={() => {
                if (window.confirm("Reset all progress?")) {
                  const reset = {}; cards.forEach(c => reset[c.id]=freshProgress());
                  saveProgress(reset);
                  storageSet("streak",{count:0,lastStudied:""}); setStreak({count:0,lastStudied:""});
                }
              }} style={{ background:"transparent", border:`1px solid ${T.red}40`, color:T.red, borderRadius:7, padding:"4px 12px", fontSize:11, cursor:"pointer" }}>
                Reset
              </button>
            </div>
            {Object.keys(DECK_META).map(deck => {
              const meta = DECK_META[deck];
              const domainList = [...new Set(cards.filter(c=>c.deck===deck).map(c=>c.domain))];
              return (
                <div key={deck} style={{ marginBottom:22 }}>
                  <div style={{ fontSize:11, fontWeight:700, color:meta.color, textTransform:"uppercase", letterSpacing:"0.8px", marginBottom:8 }}>{meta.label}</div>
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(148px, 1fr))", gap:8 }}>
                    {domainList.map(domain => {
                      const dc = cards.filter(c=>c.deck===deck&&c.domain===domain);
                      const due = dc.filter(c=>progress[c.id]&&progress[c.id].nextReview<=Date.now()).length;
                      const mature = dc.filter(c=>progress[c.id]&&progress[c.id].interval>=21).length;
                      const p = dc.length>0?Math.round((mature/dc.length)*100):0;
                      return (
                        <div key={domain} style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:10, padding:12 }}>
                          <div style={{ fontSize:11, fontWeight:700, color:meta.color, marginBottom:7, lineHeight:1.3 }}>{domain}</div>
                          <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:T.muted, marginBottom:3 }}>
                            <span>Due</span><span style={{ color:due>0?T.red:T.green, fontWeight:600 }}>{due}</span>
                          </div>
                          <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:T.muted, marginBottom:7 }}>
                            <span>Mature</span><span style={{ color:T.text, fontWeight:600 }}>{mature}/{dc.length}</span>
                          </div>
                          <div style={{ height:3, background:"#0d1117", borderRadius:2, overflow:"hidden" }}>
                            <div style={{ height:"100%", width:`${p}%`, background:meta.color, borderRadius:2, transition:"width 0.4s" }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {view==="browse" && (
          <div style={{ width:"100%" }}>
            <div style={{ fontSize:11, color:T.muted, marginBottom:10 }}>{filteredCards.length} cards</div>
            {filteredCards.map(c => {
              const prog = progress[c.id];
              const isDue = prog && prog.nextReview<=Date.now();
              return (
                <div key={c.id} style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:9, padding:"10px 14px", marginBottom:5 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:10 }}>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:10, color:dm.color, fontWeight:600, marginBottom:3 }}>{c.subtopic}</div>
                      <div style={{ fontSize:12, color:T.text, lineHeight:1.5 }}>{c.front}</div>
                    </div>
                    <span style={{ fontSize:10, color:isDue?T.red:T.muted, fontWeight:isDue?700:400, whiteSpace:"nowrap", flexShrink:0, marginTop:2 }}>
                      {isDue?"due":`${prog?.interval||1}d`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </main>
    </div>
  );
}
// HIP BATCH - appended
