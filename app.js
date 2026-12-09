"use strict";
/* Samajh Report — Understand Your Health Report
   Rule-based parser + plain-language explanations.
   Information only. This is not a diagnosis. */

const TESTS = [
  // key, name, abbr, aliases, unit, low, high, explainEn, explainHi, conversion {unit, factor}
  {key:"hemoglobin",name:"Hemoglobin",abbr:"Hb",aliases:["hemoglobin","haemoglobin","hb"],unit:"g/dL",low:12,high:17.5,
   en:"The protein in red blood cells that carries oxygen around your body.",
   hi:"Laal khoon ki koshikaon mein hota protein jo pure shareer mein oxygen pahunchata hai.",
   conv:{unit:"g/L",factor:10}},
  {key:"rbc",name:"Red Blood Cell Count",abbr:"RBC",aliases:["red blood cell","rbc count","rbc"],unit:"million/µL",low:4.2,high:5.9,
   en:"How many oxygen-carrying red cells are in your blood.",hi:"Aapke khoon mein oxygen le jaane wali laal koshikayein kitni hain."},
  {key:"wbc",name:"White Blood Cell Count",abbr:"WBC / TLC",aliases:["white blood cell","total leukocyte","tlc","wbc"],unit:"×10⁹/L",low:4,high:11,
   en:"Cells that fight infection. They often rise when the body is fighting something.",
   hi:"Sankraman se ladne wali koshikayein. Shareer kisi cheez se lad raha ho to ye aksar badh jaati hain."},
  {key:"platelets",name:"Platelet Count",abbr:"PLT",aliases:["platelet count","platelets","platelet","plt"],unit:"×10⁹/L",low:150,high:450,
   en:"Tiny cell pieces that help your blood clot and stop bleeding.",
   hi:"Chhote-chhote hisse jo khoon ko jamne aur behna rokne mein madad karte hain."},
  {key:"hematocrit",name:"Hematocrit",abbr:"HCT / PCV",aliases:["hematocrit","haematocrit","packed cell volume","hct","pcv"],unit:"%",low:36,high:50,
   en:"The share of your blood that is made of red cells.",hi:"Aapke khoon ka kitna hissa laal koshikaon se bana hai."},
  {key:"mcv",name:"Mean Corpuscular Volume",abbr:"MCV",aliases:["mean corpuscular volume","mcv"],unit:"fL",low:80,high:100,
   en:"The average size of your red blood cells.",hi:"Aapki laal koshikaon ka ausat aakaar."},
  {key:"mch",name:"Mean Corpuscular Hemoglobin",abbr:"MCH",aliases:["mean corpuscular hemoglobin","mch"],unit:"pg",low:27,high:33,
   en:"The average amount of hemoglobin in each red cell.",hi:"Har laal koshika mein hemoglobin ki ausat matra."},
  {key:"neutrophils",name:"Neutrophils",abbr:"NEUT",aliases:["neutrophils","neutrophil"],unit:"%",low:40,high:75,
   en:"The most common white cell; first responders against bacterial infection.",
   hi:"Sabse aam safed koshika; bacterial sankraman ke khilaf sabse pehle pahunchti hai."},
  {key:"lymphocytes",name:"Lymphocytes",abbr:"LYMPH",aliases:["lymphocytes","lymphocyte"],unit:"%",low:20,high:45,
   en:"White cells that help fight viruses and remember past infections.",
   hi:"Safed koshikayein jo virus se ladti hain aur purane sankraman yaad rakhti hain."},
  {key:"esr",name:"Erythrocyte Sedimentation Rate",abbr:"ESR",aliases:["erythrocyte sedimentation","esr"],unit:"mm/hr",low:0,high:20,
   en:"How fast red cells settle in a tube; a general sign of inflammation in the body.",
   hi:"Laal koshikayein kitni tezi se neeche baithti hain; shareer mein soojan ka ek aam sanket."},
  {key:"crp",name:"C-Reactive Protein",abbr:"CRP",aliases:["c-reactive protein","c reactive protein","crp"],unit:"mg/L",low:0,high:10,
   en:"A protein that rises when there is inflammation somewhere in the body.",
   hi:"Ek protein jo shareer mein kahin soojan hone par badh jaata hai."},
  {key:"glucose_fasting",name:"Fasting Blood Sugar",abbr:"FBS",aliases:["fasting blood sugar","fasting glucose","glucose fasting","fbs","fasting sugar"],unit:"mg/dL",low:70,high:99,
   en:"Blood sugar measured after not eating for about 8 hours.",
   hi:"Lagbhag 8 ghante khaana na khaane ke baad naapi gayi khoon ki cheeni.",
   conv:{unit:"mmol/L",factor:1/18}},
  {key:"glucose_pp",name:"Post-Meal Blood Sugar",abbr:"PPBS",aliases:["post prandial","postprandial","ppbs","glucose pp","2 hour glucose"],unit:"mg/dL",low:70,high:140,
   en:"Blood sugar measured about 2 hours after a meal.",hi:"Khaane ke lagbhag 2 ghante baad naapi gayi khoon ki cheeni.",
   conv:{unit:"mmol/L",factor:1/18}},
  {key:"hba1c",name:"Glycated Hemoglobin",abbr:"HbA1c",aliases:["hba1c","glycated hemoglobin","glycosylated hemoglobin","a1c"],unit:"%",low:4,high:5.6,
   en:"Your average blood sugar over the past 2–3 months, as a percentage.",
   hi:"Pichhle 2–3 mahino ki ausat khoon ki cheeni, pratishat mein."},
  {key:"chol_total",name:"Total Cholesterol",abbr:"TC",aliases:["total cholesterol","cholesterol total","cholesterol"],unit:"mg/dL",low:null,high:200,
   en:"All the cholesterol in your blood added together. Lower is generally better.",
   hi:"Aapke khoon ka kul cholesterol. Aam taur par kam hona behtar hai.",
   conv:{unit:"mmol/L",factor:1/38.67}},
  {key:"ldl",name:"Low-Density Lipoprotein Cholesterol",abbr:"LDL",aliases:["ldl cholesterol","ldl-c","ldl"],unit:"mg/dL",low:null,high:100,
   en:"Often called 'bad' cholesterol; high levels can build up in artery walls over time.",
   hi:"Ise aksar 'kharab' cholesterol kehte hain; zyada hone par ye dhamniyon ki deewaron mein jam sakta hai.",
   conv:{unit:"mmol/L",factor:1/38.67}},
  {key:"hdl",name:"High-Density Lipoprotein Cholesterol",abbr:"HDL",aliases:["hdl cholesterol","hdl-c","hdl"],unit:"mg/dL",low:40,high:null,
   en:"Often called 'good' cholesterol; it helps carry cholesterol away from arteries.",
   hi:"Ise aksar 'achha' cholesterol kehte hain; ye cholesterol ko dhamniyon se door le jaane mein madad karta hai.",
   conv:{unit:"mmol/L",factor:1/38.67}},
  {key:"triglycerides",name:"Triglycerides",abbr:"TG",aliases:["triglycerides","triglyceride","tg"],unit:"mg/dL",low:null,high:150,
   en:"A type of fat in the blood that comes from food and extra calories.",
   hi:"Khoon mein ek tarah ki charbi jo khaane aur zyada calorie se aati hai.",
   conv:{unit:"mmol/L",factor:1/88.57}},
  {key:"tsh",name:"Thyroid Stimulating Hormone",abbr:"TSH",aliases:["thyroid stimulating hormone","tsh"],unit:"µIU/mL",low:0.4,high:4.5,
   en:"A signal from the brain telling the thyroid gland how hard to work.",
   hi:"Dimaag ka sanket jo thyroid granthi ko batata hai ki kitna kaam karna hai."},
  {key:"t3",name:"Triiodothyronine",abbr:"T3",aliases:["triiodothyronine","total t3","t3"],unit:"ng/dL",low:80,high:200,
   en:"One of the two main thyroid hormones that control body energy use.",
   hi:"Shareer ki urja ko niyantrit karne wale do mukhya thyroid hormone mein se ek."},
  {key:"t4",name:"Thyroxine",abbr:"T4",aliases:["thyroxine","total t4","t4"],unit:"µg/dL",low:5,high:12,
   en:"The other main thyroid hormone; the body converts it into the active form.",
   hi:"Doosra mukhya thyroid hormone; shareer ise sakriya roop mein badalta hai."},
  {key:"ft4",name:"Free Thyroxine",abbr:"Free T4 / FT4",aliases:["free t4","free thyroxine","ft4"],unit:"ng/dL",low:0.8,high:1.8,
   en:"The portion of thyroid hormone T4 that is free and available to use.",
   hi:"Thyroid hormone T4 ka woh hissa jo free hai aur istemal ke liye uplabdh hai."},
  {key:"alt",name:"Alanine Aminotransferase",abbr:"ALT / SGPT",aliases:["alanine aminotransferase","sgpt","alt"],unit:"U/L",low:7,high:56,
   en:"An enzyme mostly in the liver; it rises when liver cells are irritated or injured.",
   hi:"Zyadatar liver mein paya jaane wala enzyme; liver ki koshikayein pareshan hon to ye badh jaata hai."},
  {key:"ast",name:"Aspartate Aminotransferase",abbr:"AST / SGOT",aliases:["aspartate aminotransferase","sgot","ast"],unit:"U/L",low:10,high:40,
   en:"An enzyme in the liver, heart and muscles; rises when those tissues are stressed.",
   hi:"Liver, dil aur maanspeshiyon mein paya jaane wala enzyme; in hisson par dabav ho to badh jaata hai."},
  {key:"alp",name:"Alkaline Phosphatase",abbr:"ALP",aliases:["alkaline phosphatase","alp"],unit:"U/L",low:40,high:130,
   en:"An enzyme from the liver and bones.",hi:"Liver aur haddiyon se aane wala ek enzyme."},
  {key:"bilirubin",name:"Total Bilirubin",abbr:"BIL-T",aliases:["total bilirubin","bilirubin total","bilirubin"],unit:"mg/dL",low:0.1,high:1.2,
   en:"A yellow substance made when old red cells break down; the liver clears it out.",
   hi:"Purani laal koshikayein tootne par banna peela padarth; liver ise saaf karta hai.",
   conv:{unit:"µmol/L",factor:17.1}},
  {key:"albumin",name:"Albumin",abbr:"ALB",aliases:["albumin"],unit:"g/dL",low:3.5,high:5,
   en:"The main protein in blood, made by the liver; it carries substances around the body.",
   hi:"Khoon ka mukhya protein, liver banata hai; ye padarthon ko shareer mein le jaata hai.",
   conv:{unit:"g/L",factor:10}},
  {key:"total_protein",name:"Total Protein",abbr:"TP",aliases:["total protein"],unit:"g/dL",low:6,high:8.3,
   en:"All the proteins in your blood added together.",hi:"Aapke khoon ke saare protein milakar."},
  {key:"creatinine",name:"Creatinine",abbr:"CRE",aliases:["creatinine"],unit:"mg/dL",low:0.6,high:1.3,
   en:"A waste product from muscles that healthy kidneys filter out of the blood.",
   hi:"Maanspeshiyon ka kachra padarth jise swasth gurda (kidney) khoon se chhan kar bahar karta hai.",
   conv:{unit:"µmol/L",factor:88.4}},
  {key:"urea",name:"Blood Urea",abbr:"UREA",aliases:["blood urea","urea"],unit:"mg/dL",low:15,high:40,
   en:"A waste product from protein breakdown that the kidneys remove.",
   hi:"Protein tootne se banna kachra padarth jise gurda bahar karta hai."},
  {key:"bun",name:"Blood Urea Nitrogen",abbr:"BUN",aliases:["blood urea nitrogen","bun"],unit:"mg/dL",low:7,high:20,
   en:"The nitrogen part of urea; another way of looking at kidney waste clearance.",
   hi:"Urea ka nitrogen wala hissa; gurda kachra kitna saaf kar raha hai, ye dekhne ka doosra tareeka."},
  {key:"egfr",name:"Estimated Glomerular Filtration Rate",abbr:"eGFR",aliases:["egfr","glomerular filtration"],unit:"mL/min/1.73m²",low:60,high:null,
   en:"An estimate of how well the kidneys are filtering blood. Higher is generally better.",
   hi:"Gurda khoon ko kitni achhi tarah chhan raha hai, iska andaaza. Zyada hona aam taur par behtar hai."},
  {key:"uric_acid",name:"Uric Acid",abbr:"UA",aliases:["uric acid"],unit:"mg/dL",low:3.5,high:7.2,
   en:"A waste product from breaking down certain foods and cells; high levels can form crystals in joints.",
   hi:"Kuch khaane aur koshikaon ke tootne se banna kachra; zyada hone par jodon mein crystal ban sakte hain."},
  {key:"sodium",name:"Sodium",abbr:"Na",aliases:["sodium"],unit:"mmol/L",low:135,high:145,
   en:"A salt mineral that helps balance body fluids and nerve signals.",
   hi:"Ek namak khanij jo shareer ke taral aur nas sanketon ka santulan rakhta hai."},
  {key:"potassium",name:"Potassium",abbr:"K",aliases:["potassium"],unit:"mmol/L",low:3.5,high:5.1,
   en:"A mineral important for the heartbeat and muscles.",hi:"Dil ki dhadkan aur maanspeshiyon ke liye zaroori khanij."},
  {key:"calcium",name:"Calcium",abbr:"Ca",aliases:["calcium"],unit:"mg/dL",low:8.5,high:10.5,
   en:"A mineral for bones, nerves and muscles; most of it sits in your bones.",
   hi:"Haddiyon, nason aur maanspeshiyon ke liye khanij; iska zyadatar hissa haddiyon mein hota hai.",
   conv:{unit:"mmol/L",factor:0.25}},
  {key:"vitamin_d",name:"Vitamin D (25-OH)",abbr:"Vit D",aliases:["vitamin d","25-oh vitamin d","25 hydroxy vitamin d"],unit:"ng/mL",low:30,high:100,
   en:"Helps the body absorb calcium for bones; made in skin with sunlight and from food.",
   hi:"Haddiyon ke liye calcium sokhne mein madad karta hai; dhoop se twacha mein banta hai aur khaane se milta hai.",
   conv:{unit:"nmol/L",factor:2.5}},
  {key:"vitamin_b12",name:"Vitamin B12",abbr:"B12",aliases:["vitamin b12","vit b12","b12"],unit:"pg/mL",low:200,high:900,
   en:"Needed to make red blood cells and keep nerves healthy; mostly from animal foods.",
   hi:"Laal koshikayein banane aur nason ko swasth rakhne ke liye zaroori; zyadatar jaanvaron se mile khaane se milta hai.",
   conv:{unit:"pmol/L",factor:0.738}},
  {key:"ferritin",name:"Ferritin",abbr:"FER",aliases:["ferritin"],unit:"ng/mL",low:20,high:300,
   en:"Shows how much iron your body has stored away.",hi:"Batata hai ki shareer mein kitna loha (iron) jama hai."},
  {key:"iron",name:"Serum Iron",abbr:"Fe",aliases:["serum iron","iron"],unit:"µg/dL",low:60,high:170,
   en:"Iron travelling in the blood right now, used to make hemoglobin.",
   hi:"Is samay khoon mein ghum raha loha, jo hemoglobin banane mein lagta hai."}
];

const SAMPLES = {
  cbcLipid: {
    label: "Sample — CBC + Lipid profile",
    text: ["SAMPLE REPORT (not a real patient)","Hemoglobin 11.2 g/dL","RBC 4.0 million/µL","WBC 7.2 x10^9/L","Platelet Count 210 x10^9/L",
    "MCV 74 fL","Neutrophils 58 %","Lymphocytes 32 %","ESR 18 mm/hr",
    "Total Cholesterol 228 mg/dL","LDL Cholesterol 142 mg/dL","HDL Cholesterol 38 mg/dL","Triglycerides 186 mg/dL"].join("\n")
  },
  sugarThyroid: {
    label: "Sample — Sugar + Thyroid",
    text: ["SAMPLE REPORT (not a real patient)","Fasting Blood Sugar 118 mg/dL","Post Prandial Glucose 172 mg/dL","HbA1c 6.4 %",
    "TSH 6.8 µIU/mL","Total T3 92 ng/dL","Total T4 6.1 µg/dL","Free T4 1.0 ng/dL"].join("\n")
  },
  liverKidney: {
    label: "Sample — Liver, Kidney + Vitamins",
    text: ["SAMPLE REPORT (not a real patient)","ALT (SGPT) 68 U/L","AST (SGOT) 41 U/L","Alkaline Phosphatase 118 U/L",
    "Total Bilirubin 0.9 mg/dL","Albumin 4.2 g/dL","Creatinine 1.1 mg/dL","Blood Urea 32 mg/dL","eGFR 78 mL/min",
    "Uric Acid 7.6 mg/dL","Sodium 139 mmol/L","Potassium 4.4 mmol/L","Vitamin D 18 ng/mL","Vitamin B12 240 pg/mL","Ferritin 26 ng/mL"].join("\n")
  }
};

function classify(test, value){
  if (test.low !== null && value < test.low) return "low";
  if (test.high !== null && value > test.high) return "high";
  return "normal";
}

function rangeText(test){
  if (test.low !== null && test.high !== null) return test.low + " – " + test.high + " " + test.unit;
  if (test.high !== null) return "below " + test.high + " " + test.unit;
  return "above " + test.low + " " + test.unit;
}

/* Parse pasted report text. One test per line is the common lab format.
   Longest alias wins so "Total Cholesterol" is not read as plain "Cholesterol",
   and "Free T4" is not read as "T4". */
function parseReport(text){
  const aliasList = [];
  for (const t of TESTS) for (const a of t.aliases) aliasList.push({alias:a, test:t});
  aliasList.sort((x,y)=>y.alias.length-x.alias.length);

  const found = new Map();
  const unmatched = [];
  for (const rawLine of String(text||"").split(/\r?\n/)){
    const line = rawLine.trim();
    if (!line) continue;
    const lower = line.toLowerCase();
    let hit = null;
    for (const {alias, test} of aliasList){
      const idx = lower.indexOf(alias);
      if (idx === -1) continue;
      // word-ish boundary before alias
      const before = idx === 0 ? " " : lower[idx-1];
      if (/[a-z0-9]/.test(before)) continue;
      const rest = line.slice(idx + alias.length);
      const m = rest.match(/-?\d[\d,]*\.?\d*/);
      if (!m) continue;
      hit = {test, value: parseFloat(m[0].replace(/,/g,""))};
      break;
    }
    if (hit){
      if (!found.has(hit.test.key)){
        let value = hit.value;
        // WBC/platelets are often printed per µL (e.g. 7200, 210000)
        if ((hit.test.key==="wbc") && value > 100) value = value/1000;
        if ((hit.test.key==="platelets") && value > 2000) value = value/1000;
        found.set(hit.test.key, {test:hit.test, value, status:classify(hit.test, value)});
      }
    } else if (/\d/.test(line) && !/sample/i.test(line)) {
      unmatched.push(line);
    }
  }
  return {results:[...found.values()], unmatched};
}

function converted(test, value){
  if (!test.conv) return null;
  const v = value * test.conv.factor;
  return (Math.round(v*100)/100) + " " + test.conv.unit;
}

const STR = {
  en:{low:"Below the usual range",normal:"Within the usual range",high:"Above the usual range",
      lowNote:"A little below the range most labs print. This alone does not mean something is wrong — your doctor reads it with your symptoms and history.",
      normalNote:"This sits inside the range most labs print for adults.",
      highNote:"A little above the range most labs print. This alone does not mean something is wrong — your doctor reads it with your symptoms and history.",
      usual:"Usual adult range",also:"Also written as",abbr:"Short form"},
  hi:{low:"Aam range se neeche",normal:"Aam range ke andar",high:"Aam range se upar",
      lowNote:"Zyadatar lab jo range chhapte hain, usse thoda neeche. Sirf isse ye nahi banta ki kuch galat hai — doctor ise aapke lakshan aur history ke saath padhta hai.",
      normalNote:"Ye vayaskon ke liye chhapi aam range ke andar hai.",
      highNote:"Zyadatar lab jo range chhapte hain, usse thoda upar. Sirf isse ye nahi banta ki kuch galat hai — doctor ise aapke lakshan aur history ke saath padhta hai.",
      usual:"Vayaskon ki aam range",also:"Doosri unit mein",abbr:"Chhota roop"}
};

function doctorQuestions(results, lang){
  const flagged = results.filter(r=>r.status!=="normal");
  const qs = [];
  for (const r of flagged){
    if (lang==="hi"){
      qs.push("Meri " + r.test.name + " report mein " + r.value + " " + r.test.unit + " hai, jo aam range se " +
        (r.status==="low"?"neeche":"upar") + " hai. Iske peeche kya kaaran ho sakta hai, aur kya test dobara karna chahiye?");
    } else {
      qs.push("My " + r.test.name + " is " + r.value + " " + r.test.unit + ", " +
        (r.status==="low"?"below":"above") + " the usual range. What could cause this, and should we repeat the test?");
    }
  }
  if (lang==="hi"){
    qs.push("Kya meri koi dawaai in results ko badal sakti hai?");
    qs.push("Khaane-peene ya roz ki aadat mein kuch badalna chahiye kya?");
    qs.push("Agla test kab karna hai, aur kin lakshanon par turant aana chahiye?");
  } else {
    qs.push("Could any medicine I take be changing these results?");
    qs.push("Should I change anything in my food or daily routine?");
    qs.push("When should I repeat these tests, and which symptoms mean I should come back sooner?");
  }
  return qs;
}

if (typeof module !== "undefined" && module.exports){
  module.exports = {TESTS, SAMPLES, parseReport, classify, rangeText, converted, doctorQuestions};
}

/* ---------- Browser UI ---------- */
if (typeof document !== "undefined"){
  let lang = "en";
  let lastResults = [];

  const $ = id => document.getElementById(id);
  const input = $("reportInput"), resultsEl = $("results"), summaryEl = $("summaryCard"),
        questionsEl = $("questions"), statusEl = $("statusLine"), aiOut = $("aiOutput");

  const UI = {
    en:{analyse:"Explain my report",clear:"Clear",paste:"Paste your lab report text here — one test per line works best. Example: Hemoglobin 11.2 g/dL",
        found:n=>n+" test(s) understood.",none:"No known tests found yet. Paste lines like “HbA1c 6.4 %” or pick a sample report.",
        unmatched:"Lines we could not read (show these to your doctor as-is):",
        summary:"Your summary",inRange:"in range",flagged:"to discuss",questions:"Questions to ask your doctor",
        copy:"Copy questions",copied:"Copied.",print:"Print summary",
        aiBtn:"Explain with Gemini (optional)",aiNoKey:"Add your own Gemini API key above first — it stays in this page only and is never saved. Without a key, the explanations above are rule-based.",
        aiWorking:"Asking Gemini…",aiFail:"Gemini could not answer (check the key or connection). The rule-based explanations above still stand.",
        aiLabel:"AI explanation (Gemini) — check it against the cards above and your doctor's advice.",
        ruleLabel:"Explanations below are rule-based, written by us — no AI was used."},
    hi:{analyse:"Meri report samjhao",clear:"Saaf karo",paste:"Apni lab report ka text yahan chipkayein — ek line mein ek test sabse achha chalta hai. Udaaharan: Hemoglobin 11.2 g/dL",
        found:n=>n+" test samajh aaye.",none:"Abhi koi pehchana test nahi mila. “HbA1c 6.4 %” jaisi line chipkayein ya sample report chunein.",
        unmatched:"Jo line hum padh nahi paaye (ye doctor ko aise hi dikhayein):",
        summary:"Aapka saar",inRange:"range mein",flagged:"doctor se poochhne layak",questions:"Doctor se poochhne wale sawaal",
        copy:"Sawaal copy karo",copied:"Copy ho gaya.",print:"Saar print karo",
        aiBtn:"Gemini se samjhao (vaikalpik)",aiNoKey:"Pehle upar apni Gemini API key daalein — ye sirf is page mein rehti hai, kabhi save nahi hoti. Key ke bina upar wali vyakhya niyam-aadharit (rule-based) hai.",
        aiWorking:"Gemini se poochh rahe hain…",aiFail:"Gemini jawab nahi de paaya (key ya connection jaanchein). Upar wali niyam-aadharit vyakhya waise hi sahi hai.",
        aiLabel:"AI vyakhya (Gemini) — ise upar wale card aur doctor ki salaah se milakar dekhein.",
        ruleLabel:"Neeche wali vyakhya niyam-aadharit hai, humne likhi hai — koi AI istemal nahi hua."}
  };

  function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

  function render(){
    const t = UI[lang], s = STR[lang];
    $("analyseBtn").textContent = t.analyse;
    $("clearBtn").textContent = t.clear;
    input.placeholder = t.paste;
    $("aiBtn").textContent = t.aiBtn;
    $("ruleLabel").textContent = t.ruleLabel;
    document.querySelectorAll("[data-en]").forEach(el=>{ el.textContent = lang==="hi" ? el.dataset.hi : el.dataset.en; });

    if (typeof window !== "undefined" && window.updateRangeScene) window.updateRangeScene(lastResults, lang);
    if (!lastResults.length){
      resultsEl.innerHTML = ""; summaryEl.innerHTML = ""; questionsEl.innerHTML = "";
      statusEl.textContent = input.value.trim() ? t.none : "";
      return;
    }
    statusEl.textContent = t.found(lastResults.length);

    resultsEl.innerHTML = lastResults.map(r=>{
      const conv = converted(r.test, r.value);
      const note = r.status==="low" ? s.lowNote : r.status==="high" ? s.highNote : s.normalNote;
      return `<article class="card status-${r.status}">
        <header><h3>${esc(r.test.name)}</h3><span class="badge">${esc(s[r.status])}</span></header>
        <p class="value">${esc(r.value)} <span>${esc(r.test.unit)}</span>${conv?` <small>(${esc(s.also)} ${esc(conv)})</small>`:""}</p>
        <p class="range">${esc(s.usual)}: ${esc(rangeText(r.test))} · ${esc(s.abbr)}: ${esc(r.test.abbr)}</p>
        <p>${esc(lang==="hi"?r.test.hi:r.test.en)}</p>
        <p class="note">${esc(note)}</p>
      </article>`;
    }).join("");

    const inR = lastResults.filter(r=>r.status==="normal").length;
    const fl = lastResults.length - inR;
    summaryEl.innerHTML = `<h2>${esc(t.summary)}</h2>
      <p class="big">${inR} ${esc(t.inRange)} · ${fl} ${esc(t.flagged)}</p>
      <ul>${lastResults.map(r=>`<li>${esc(r.test.name)} (${esc(r.test.abbr)}): <strong>${esc(r.value)} ${esc(r.test.unit)}</strong> — ${esc(s[r.status].toLowerCase())}</li>`).join("")}</ul>
      <p class="disclaimer">${esc(lang==="hi"
        ? "Ye sirf jaankari hai, ilaaj ya diagnosis nahi. Range lab, umar aur ling ke hisaab se badalti hai. Apni report doctor ko zaroor dikhayein."
        : "Information only — not a diagnosis. Ranges vary by lab, age and sex. Always show your report to your doctor.")}</p>`;

    const qs = doctorQuestions(lastResults, lang);
    questionsEl.innerHTML = `<h2>${esc(t.questions)}</h2><ol>${qs.map(q=>`<li>${esc(q)}</li>`).join("")}</ol>
      <div class="row"><button id="copyBtn" type="button">${esc(t.copy)}</button>
      <button id="printBtn" type="button">${esc(t.print)}</button></div>`;
    $("copyBtn").addEventListener("click", async ()=>{
      try{ await navigator.clipboard.writeText(qs.join("\n")); statusEl.textContent = t.copied; }
      catch(e){ statusEl.textContent = qs.join(" "); }
    });
    $("printBtn").addEventListener("click", ()=>window.print());
  }

  function analyse(){
    const {results, unmatched} = parseReport(input.value);
    lastResults = results;
    render();
    if (unmatched.length && results.length){
      statusEl.textContent += " " + UI[lang].unmatched + " " + unmatched.join(" | ");
    }
    aiOut.innerHTML = "";
  }

  $("analyseBtn").addEventListener("click", analyse);
  $("clearBtn").addEventListener("click", ()=>{ input.value=""; lastResults=[]; aiOut.innerHTML=""; render(); input.focus(); });
  document.querySelectorAll("[data-sample]").forEach(btn=>{
    btn.addEventListener("click", ()=>{ input.value = SAMPLES[btn.dataset.sample].text; analyse(); });
  });
  $("langToggle").addEventListener("click", ()=>{
    lang = lang==="en" ? "hi" : "en";
    document.documentElement.lang = lang==="hi" ? "hi" : "en";
    $("langToggle").textContent = lang==="en" ? "हिन्दी" : "English";
    render();
  });

  $("aiBtn").addEventListener("click", async ()=>{
    const key = $("geminiKey").value.trim();
    if (!key){ aiOut.innerHTML = `<p class="note">${esc(UI[lang].aiNoKey)}</p>`; return; }
    if (!lastResults.length){ analyse(); if (!lastResults.length) return; }
    aiOut.innerHTML = `<p class="note">${esc(UI[lang].aiWorking)}</p>`;
    const summary = lastResults.map(r=>`${r.test.name} ${r.value} ${r.test.unit} (${r.status}, usual ${rangeText(r.test)})`).join("; ");
    const prompt = "Explain these lab results in very simple " + (lang==="hi"?"Hindi":"English") +
      " for a patient. Information only, no diagnosis, no treatment advice, calm wording, tell them to discuss with their doctor. Results: " + summary;
    try{
      const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + encodeURIComponent(key), {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({contents:[{parts:[{text:prompt}]}]})
      });
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.map(p=>p.text).join("\n");
      if (!text) throw new Error("empty");
      aiOut.innerHTML = `<p class="ai-label">${esc(UI[lang].aiLabel)}</p><div class="ai-text">${esc(text).replace(/\n/g,"<br>")}</div>`;
    }catch(e){
      aiOut.innerHTML = `<p class="note">${esc(UI[lang].aiFail)}</p>`;
    }
  });

  // Preload a labelled sample so the 3D range landscape and cards show real
  // (sample) data on the first screen; the user can clear or paste their own.
  input.value = SAMPLES.cbcLipid.text;
  analyse();
}

/* ---------- 3D range landscape (Three.js) ----------
   Meaningful 3D only: every bar is one parsed test from the current report.
   Bar height = where the value sits relative to that test's usual range;
   the translucent band behind each bar IS the usual range. Green = within
   range, amber = outside. No decorative objects. */
if (typeof document !== "undefined"){
  (function(){
    const canvas = document.getElementById("rangeScene");
    const caption = document.getElementById("sceneCaption");
    const fallback = document.getElementById("sceneFallback");
    if (!canvas) return;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const TXT = {
      en:{heading:"Your report at a glance",band:"Usual range band",ok:"Within range",
          flag:"Outside range — discuss with your doctor",
          cap:(n,f)=>"Each bar is one test from the report below. The pale band is the usual range — a bar ending inside its band is in range; ending below or above it is worth discussing. Showing " + n + " test(s), " + f + " outside the usual range.",
          empty:"Paste a report or pick a sample — each test will appear here as a bar against its usual range band.",
          noGl:"The 3D view could not load, but every result is explained in the cards below."},
      hi:{heading:"Aapki report ek nazar mein",band:"Aam range wala hissa",ok:"Range ke andar",
          flag:"Range se bahar — doctor se poochhein",
          cap:(n,f)=>"Har bar neeche wali report ka ek test hai. Halka hissa aam range hai — bar uske andar khatm ho to range mein hai; neeche ya upar khatm ho to doctor se poochhna chahiye. " + n + " test dikh rahe hain, " + f + " aam range se bahar.",
          empty:"Report chipkayein ya sample chunein — har test yahan apni aam range ke saamne bar ke roop mein dikhega.",
          noGl:"3D drishya load nahi ho paaya, lekin har result neeche card mein samjhaya gaya hai."}
    };

    if (typeof THREE === "undefined"){
      canvas.hidden = true; fallback.hidden = false;
      window.updateRangeScene = function(results, lang){
        const t = TXT[lang] || TXT.en;
        document.getElementById("sceneHeading").textContent = t.heading;
        fallback.textContent = t.noGl;
        caption.textContent = results.length ? t.cap(results.length, results.filter(r=>r.status!=="normal").length) : t.empty;
      };
      const inp = document.getElementById("reportInput");
      if (inp && inp.value.trim()) document.getElementById("analyseBtn").click();
      return;
    }

    const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xf3ead8, 18, 34);
    const camera = new THREE.PerspectiveCamera(40, 2, 0.1, 100);
    scene.add(new THREE.HemisphereLight(0xfff6e6, 0x9db8a4, 0.9));
    const sun = new THREE.DirectionalLight(0xffe9c4, 0.85);
    sun.position.set(5, 9, 7); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left=-12; sun.shadow.camera.right=12; sun.shadow.camera.top=12; sun.shadow.camera.bottom=-6;
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0xbfe0d2, 0.3); fill.position.set(-6,4,5); scene.add(fill);

    const BAND_H = 2.6;              // world height of the usual-range band
    const FLOOR_P = -0.75;           // normalised position of the ground
    const yOf = p => (p - FLOOR_P) * BAND_H;
    let group = null, bars = [], visible = true, animStart = 0, camDist = 14, camY = 4.6, lookY = 2.0;

    function positionOf(r){
      const {low, high} = r.test;
      let p;
      if (low !== null && high !== null) p = (r.value - low) / (high - low);
      else if (high !== null) p = r.value / high;              // band = 0..high
      else p = (r.value - low) / (low * 0.5);                  // band = low..1.5*low
      return Math.max(-0.65, Math.min(1.85, p));
    }

    function labelSprite(lines){
      const c = document.createElement("canvas"); c.width = 320; c.height = 128;
      const g = c.getContext("2d");
      g.fillStyle = "rgba(255,250,240,0.92)";
      const r=26; g.beginPath(); g.moveTo(28+r,10); g.arcTo(292,10,292,118,r); g.arcTo(292,118,28,118,r); g.arcTo(28,118,28,10,r); g.arcTo(28,10,292,10,r); g.closePath(); g.fill();
      g.strokeStyle="rgba(11,93,78,0.28)"; g.lineWidth=3; g.stroke();
      g.textAlign = "center"; g.fillStyle = "#17332c";
      g.font = "800 44px 'Segoe UI', system-ui, sans-serif";
      g.fillText(lines[0], 160, 50);
      g.font = "600 36px 'Segoe UI', system-ui, sans-serif"; g.fillStyle = "#5d6f66";
      g.fillText(lines[1], 160, 100);
      const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({map:tex, transparent:true, depthWrite:false}));
      sp.scale.set(1.08, 0.43, 1);
      return sp;
    }

    function build(results){
      if (group){
        group.traverse(o=>{
          if (o.geometry) o.geometry.dispose();
          if (o.material){ if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
        });
        scene.remove(group);
      }
      group = new THREE.Group(); bars = [];
      const n = results.length;
      const spacing = 1.15, width = Math.max(0, (n - 1) * spacing);

      const floor = new THREE.Mesh(new THREE.CircleGeometry(Math.max(7, width*0.72+3), 48),
        new THREE.MeshStandardMaterial({color:0xf7edd6, roughness:1}));
      floor.rotation.x = -Math.PI/2; floor.position.y = -0.02; floor.receiveShadow = true; group.add(floor);
      const grid = new THREE.GridHelper(Math.max(10, width + 4), Math.max(10, n + 3), 0x9db8a4, 0xd8dfc9);
      grid.position.y = 0; grid.material.transparent = true; grid.material.opacity = 0.4;
      group.add(grid);

      results.forEach((r, i)=>{
        const x = i * spacing - width / 2;
        const p = positionOf(r);
        const inRange = r.status === "normal";

        // Usual-range band (translucent) + its edges
        const band = new THREE.Mesh(
          new THREE.CylinderGeometry(0.4, 0.4, BAND_H, 28, 1, true),
          new THREE.MeshStandardMaterial({color:0x7fae94, transparent:true, opacity:0.22, roughness:0.35, emissive:0x2e6b57, emissiveIntensity:0.35, depthWrite:false, side:THREE.DoubleSide}));
        band.position.set(x, yOf(0) + BAND_H / 2, -0.12);
        group.add(band);
        [yOf(0), yOf(0)+BAND_H].forEach(ry=>{
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.022, 10, 40),
            new THREE.MeshStandardMaterial({color:0x0b5d4e, emissive:0x0b5d4e, emissiveIntensity:0.45, roughness:0.4}));
          ring.rotation.x = Math.PI/2; ring.position.set(x, ry, -0.12); group.add(ring);
        });

        // Value bar: top sits exactly at the value's position vs the band
        const h = Math.max(0.1, yOf(p));
        const bar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.21, 0.24, 1, 24),
          new THREE.MeshStandardMaterial({color: inRange ? 0x14755e : 0xc2603e, roughness:0.38, metalness:0.05, emissive: inRange ? 0x0b3d31 : 0x4a2113, emissiveIntensity:0.35}));
        bar.castShadow = true;
        bar.position.set(x, 0, 0.18);
        bar.userData.targetH = h;
        group.add(bar); bars.push(bar);

        const cap = new THREE.Mesh(
          new THREE.SphereGeometry(0.21, 24, 18),
          new THREE.MeshStandardMaterial({color: inRange ? 0x1b8a6b : 0xd1734f, roughness:0.3, emissive: inRange ? 0x0b5d4e : 0xc2603e, emissiveIntensity:0.4}));
        cap.castShadow = true;
        cap.position.set(x, h, 0.18); cap.userData.targetY = h;
        group.add(cap); bars.push(cap);

        const label = labelSprite([r.test.abbr.split(" / ")[0], r.value + " " + r.test.unit]);
        label.position.set(x, i % 2 ? 0.62 : 0.26, 1.05);
        group.add(label);
      });

      scene.add(group);
      const maxP = results.reduce((m,r)=>Math.max(m, positionOf(r)), 1);
      camDist = Math.max(8.5, width * 0.62 + 2.2) * (1 + Math.max(0, maxP - 1.15) * 0.55);
      lookY = 2.0 + Math.max(0, maxP - 1) * 0.9;
      camY = 3.9 + Math.max(0, n - 10) * 0.1;
      animStart = performance.now();
      applyBarScale(reduced ? 1 : 0);
      resize(); draw(0);
    }

    function applyBarScale(k){
      for (const b of bars){
        if (b.userData.targetH !== undefined){
          const h = Math.max(0.02, b.userData.targetH * k);
          b.scale.y = h; b.position.y = h / 2;
        } else if (b.userData.targetY !== undefined){
          b.position.y = Math.max(0.1, b.userData.targetY * k);
        }
      }
    }

    function resize(){
      // Buffer sized from the canvas element itself (never a wrapper).
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    }

    function draw(t){
      const sway = reduced ? 0 : Math.sin(t / 2600) * 0.9;
      camera.position.set(sway, camY, camDist);
      camera.lookAt(0, lookY, 0);
      renderer.render(scene, camera);
    }

    let raf = null;
    function loop(t){
      raf = null;
      if (!visible || document.hidden) return;
      const k = reduced ? 1 : Math.min(1, (t - animStart) / 750);
      applyBarScale(1 - Math.pow(1 - k, 3));
      draw(t);
      if (!reduced) raf = requestAnimationFrame(loop);   // gentle sway; paused off-screen
    }
    function kick(){ if (raf === null && visible && !document.hidden) raf = requestAnimationFrame(loop); }

    if ("IntersectionObserver" in window){
      new IntersectionObserver(es=>{ visible = es[0].isIntersecting; if (visible) kick(); },
        {threshold:0.05}).observe(canvas);
    }
    document.addEventListener("visibilitychange", kick);
    window.addEventListener("resize", ()=>{ resize(); draw(performance.now()); });

    window.updateRangeScene = function(results, lang){
      const t = TXT[lang] || TXT.en;
      document.getElementById("sceneHeading").textContent = t.heading;
      document.getElementById("legendBand").textContent = t.band;
      document.getElementById("legendOk").textContent = t.ok;
      document.getElementById("legendFlag").textContent = t.flag;
      caption.textContent = results.length
        ? t.cap(results.length, results.filter(r=>r.status!=="normal").length)
        : t.empty;
      canvas.setAttribute("aria-label", caption.textContent);
      build(results);
      kick();
    };
    // First paint: the UI block preloaded a sample before this scene existed.
    const inputEl = document.getElementById("reportInput");
    if (inputEl && inputEl.value.trim()) document.getElementById("analyseBtn").click();
  })();
}
