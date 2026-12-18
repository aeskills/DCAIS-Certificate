/**
 * DCAIS Certificate Portal — Activities & Assessment (Grades 6–9)
 * Supports bilingual form submission (English / Hindi) logged to dedicated
 * Google Sheet tabs ("DCAIS Certificate - English" & "DCAIS Certificate - Hindi")
 * via Google Apps Script, alongside official Google Form submission.
 */

// ============================================================================
// GOOGLE APPS SCRIPT WEB APP ENDPOINT (Google Sheet Backend)
// Deploy google-apps-script/Code.gs as a Web App and paste the /exec URL here.
//   - English submissions -> "DCAIS Certificate - English" tab
//   - Hindi submissions   -> "DCAIS Certificate - Hindi" tab
// ============================================================================
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzg2TZPg4vixrJsahQKc6gjwLUykUismh3hFP9xLrhbeFhYV5oeWnuW0M9blhAefyYk/exec";

// ============================================================================
// OFFICIAL GOOGLE FORM CONFIGURATIONS (ENGLISH & HINDI)
// Exact entry IDs and option values extracted directly from the live forms.
// Both forms contain 2 sections (pageHistory=0,1):
//   Page 0: Student Details + Required Note acknowledgement
//   Page 1: 5 Required Assessment MCQs + Activity 1 & Activity 2 Links
// ============================================================================
const FORM_CONFIGS = {
  en: {
    lang: "en",
    shortName: "English Form",
    displayName: "Official DCAIS English Form",
    confirmedText: "Submitted to Official DCAIS English Form",
    switchToLabel: "Switch to Hindi Form",
    viewUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfhOC7limItDFnqBzbTUYS26WUapBpN87ExOf_jlIU0rBpMiw/viewform",
    responseUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfhOC7limItDFnqBzbTUYS26WUapBpN87ExOf_jlIU0rBpMiw/formResponse",
    labels: {
      detailsTitle: "General Details",
      detailsSubtitle: "Fill your student details as you want them on your certificate",
      studentName: "Student Name",
      studentNamePlaceholder: "Enter your full name (for certificate)",
      school: "School Name with Branch",
      schoolPlaceholder: "e.g. Delhi Public School, Sector 45 Branch",
      schoolHelp: "Include your school name along with branch / city for your certificate",
      grade: "Grade",
      section: "Section",
      sectionOptional: "(Optional)",
      sectionPlaceholder: "e.g. A, B, C, or leave blank",
      notePrefix: "Note:",
      noteText: "All certificates of students will be sent to school representative by Jan 2027. Students can attempt these activities till 15th January 2027.",
      link1: "Paste Your Activity 1 (Comic Strip) Adobe Express Link",
      link2: "Paste Your Activity 2 (One Year, One Word) Adobe Express Link",
      assessmentTitle: "Assessment Questions",
      assessmentSubtitle: "Answer all 5 multiple-choice questions to complete your DCAIS submission"
    },
    entries: {
      studentName: "entry.1809187112",
      grade: "entry.799054541",
      gradeOther: "entry.799054541.other_option_response",
      section: "entry.1595842599",
      school: "entry.1148658274",
      note: "entry.1211721099",
      activity1: "entry.162063469",
      activity2: "entry.425848857"
    },
    // Preserves the exact checkbox option string expected by the live English Google Form
    noteValue: "All certificates of students will be sent to school representative by Jan 2027. Students can attempt these activities till Dec 31 2026.",
    grades: [
      { key: "g6", label: "6th", certClass: "Class 6", value: "6th", isOther: false },
      { key: "g7", label: "7th", certClass: "Class 7", value: "7th", isOther: false },
      { key: "g8", label: "8th", certClass: "Class 8", value: "8th", isOther: false },
      { key: "g9", label: "9th", certClass: "Class 9", value: "9 th", isOther: false },
      { key: "other", label: "Other", certClass: "", value: "__other_option__", isOther: true }
    ],
    questions: [
      {
        id: "q1",
        num: 1,
        entry: "entry.816513508",
        points: "2 Points",
        text: "Which of the following is NOT one of the 4Cs?",
        options: [
          "Creativity",
          "Collaboration",
          "Calculation",
          "Communication"
        ]
      },
      {
        id: "q2",
        num: 2,
        entry: "entry.2145669235",
        points: "2 Points",
        text: "How does creativity help in everyday life?",
        options: [
          "It makes school more difficult",
          "It helps in solve problems and think differently",
          "It works when you are doing art",
          "It has no use outside of artistic field"
        ]
      },
      {
        id: "q3",
        num: 3,
        entry: "entry.129366866",
        points: "2 Points",
        text: "What is the main use of Adobe Express in the classrooms?",
        options: [
          "Solving math problems",
          "Expressing concept using  visual content such as posters, videos, animations, etc.",
          "Learning coding languages",
          "Playing online games"
        ]
      },
      {
        id: "q4",
        num: 4,
        entry: "entry.2109584898",
        points: "2 Points",
        text: "Which of these is not a feature of Adobe Express?",
        options: [
          "Ready-to-use templates",
          "Creating infographics and videos",
          "Sharing projects for feedback",
          "Playing multiplayer games"
        ]
      },
      {
        id: "q5",
        num: 5,
        entry: "entry.747458571",
        points: "2 Points",
        text: "How does Adobe Express help us share and engage with ideas in the digital world?",
        options: [
          "By limiting our ability to communicate",
          "By improving how we communicate and present ideas",
          "By playing no important role in communication",
          "By making communication only about fun and games"
        ]
      }
    ]
  },

  hi: {
    lang: "hi",
    shortName: "Hindi Form",
    displayName: "Official DCAIS Hindi Form",
    confirmedText: "Submitted to Official DCAIS Hindi Form",
    switchToLabel: "Switch to English Form",
    viewUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeQR90IwWw2qXsAjYwDjP3Ct6Nik5k_TcymyNyyodgkb2gb5w/viewform",
    responseUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeQR90IwWw2qXsAjYwDjP3Ct6Nik5k_TcymyNyyodgkb2gb5w/formResponse",
    labels: {
      detailsTitle: "सामान्य विवरण",
      detailsSubtitle: "कृपया नीचे अपना विवरण भरें (प्रमाणपत्र में नाम और कक्षा अंग्रेज़ी में दर्शाए जाएँगे)",
      studentName: "छात्र/छात्रा का नाम",
      studentNamePlaceholder: "अपना पूरा नाम लिखें (प्रमाणपत्र के लिए)",
      school: "स्कूल का पूरा नाम (शाखा सहित)",
      schoolPlaceholder: "उदा. दिल्ली पब्लिक स्कूल, सेक्टर 45 शाखा",
      schoolHelp: "प्रमाणपत्र के लिए अपने स्कूल का पूरा नाम और शाखा लिखें",
      grade: "कक्षा",
      section: "वर्ग",
      sectionOptional: "(वैकल्पिक)",
      sectionPlaceholder: "उदा. A, B, C (या खाली छोड़ें)",
      notePrefix: "सूचना:",
      noteText: "सभी छात्रों के प्रमाणपत्र जनवरी 2027 तक स्कूल प्रतिनिधि को भेज दिए जाएँगे। छात्र 15 जनवरी 2027 तक ये गतिविधियाँ पूरी कर सकते हैं।",
      link1: "कॉमिक स्ट्रिप का लिंक सबमिट करें (Submit Comic Strip Link)",
      link2: "गतिविधि 2 का लिंक सबमिट करें (One Year, One Word Link)",
      assessmentTitle: "प्रश्नोत्तरी (Assessment Questions)",
      assessmentSubtitle: "अपना DCAIS फॉर्म सबमिट करने के लिए नीचे दिए गए सभी 5 प्रश्नों के उत्तर दें"
    },
    entries: {
      studentName: "entry.1457198037",
      grade: "entry.1112265230",
      gradeOther: null,
      section: "entry.1058033084",
      school: "entry.210940342",
      note: "entry.339713068",
      activity1: "entry.392113230",
      activity2: "entry.772528528"
    },
    // Preserves the exact checkbox option string expected by the live Hindi Google Form
    noteValue: "सभी छात्रों के प्रमाणपत्र जनवरी 2027 तक स्कूल प्रतिनिधि को भेज दिए जाएँगे। छात्र 31 दिसंबर 2026 तक ये गतिविधियाँ पूरी कर सकते हैं।",
    grades: [
      { key: "g6", label: "कक्षा 6", certClass: "Class 6", value: "कक्षा 6", isOther: false },
      { key: "g7", label: "कक्षा 7", certClass: "Class 7", value: "कक्षा 7", isOther: false },
      { key: "g8", label: "कक्षा 8", certClass: "Class 8", value: "कक्षा 8", isOther: false },
      { key: "g9", label: "कक्षा 9", certClass: "Class 9", value: "कक्षा 9", isOther: false },
      { key: "other", label: "अन्य:", certClass: "", value: "अन्य:", isOther: false }
    ],
    questions: [
      {
        id: "q1",
        num: 1,
        entry: "entry.2059977291",
        points: "2 Points",
        text: "'रचनात्मकता' (Creativity) का क्या मतलब है?",
        options: [
          "केवल सुंदर चित्र बनाना",
          "नए विचार सोचना और समस्याओं को हल करने के नए तरीके ढूँढना",
          "दूसरों की नकल करके वही चीज़ बनाना",
          "केवल कंप्यूटर गेम खेलना"
        ]
      },
      {
        id: "q2",
        num: 2,
        entry: "entry.1705756580",
        points: "2 Points",
        text: "रोज़मर्रा की ज़िंदगी में रचनात्मकता (Creativity) कैसे मदद करती है?",
        options: [
          "कला के क्षेत्र के बाहर इसका कोई उपयोग नहीं है",
          "यह समस्याओं को हल करने और अलग तरह से सोचने में मदद करती है",
          "यह केवल तभी काम करती है जब आप कला (Art) कर रहे हों",
          "इससे स्कूल का काम और ज़्यादा कठिन हो जाता है"
        ]
      },
      {
        id: "q3",
        num: 3,
        entry: "entry.1628521668",
        points: "2 Points",
        text: "कक्षाओं में Adobe Express का मुख्य उपयोग क्या है?",
        options: [
          "ऑनलाइन गेम खेलना",
          "पोस्टर, वीडियो, एनीमेशन आदि जैसी विज़ुअल सामग्री (Visual content) के ज़रिए विचारों को व्यक्त करना",
          "गणित के सवाल हल करना",
          "केवल गाने सुनना"
        ]
      },
      {
        id: "q4",
        num: 4,
        entry: "entry.843602794",
        points: "2 Points",
        text: "इनमें से कौन-सी Adobe Express की विशेषता (Feature) नहीं है?",
        options: [
          "मल्टीप्लेयर गेम खेलना (Playing multiplayer games)",
          "पहले से बने टेम्प्लेट्स (Ready-to-use templates)",
          "पोस्टर और ग्राफ़िक्स डिज़ाइन करना",
          "वीडियो और एनीमेशन बनाना"
        ]
      },
      {
        id: "q5",
        num: 5,
        entry: "entry.1169480115",
        points: "2 Points",
        text: "Adobe Express डिजिटल दुनिया में विचारों को साझा करने और उनसे जुड़ने में हमारी कैसे मदद करता है?",
        options: [
          "संवाद (Communication) को केवल मज़ाक और खेल तक सीमित करके",
          "हमारे विचारों को प्रस्तुत करने और दूसरों से संवाद करने के तरीके को बेहतर बनाकर",
          "हमारी संवाद करने की क्षमता को सीमित करके",
          "बिना कोई चित्र या डिज़ाइन जोड़े"
        ]
      }
    ]
  }
};

/* === PAUSED: PORTAL CERTIFICATE GENERATION CONSTANTS (Uncomment to resume) ===
const CERT_DESIGN_WIDTH = 1109;
const CERT_DESIGN_HEIGHT = 684;
=== END PAUSED === */
const ALLOWED_ADOBE_PREFIXES = [
  "https://new.express.adobe.com/",
  "https://express.adobe.com/",
  "https://go.adobe.com/",
  "https://adobe.ly/",
  "https://spark.adobe.com/"
];

// ============================================================================
// APPLICATION STATE
// ============================================================================
let currentLang = "en";
let selectedGradeKey = "";
const verifiedLinks = { activity1: "", activity2: "" };
const mcqAnswers = { en: {}, hi: {} };
let lastSubmittedSignature = "";
let toastTimer = null;
/* === PAUSED: CERTIFICATE STATE (Uncomment to resume) ===
let currentCertData = null;
let liveClockInterval = null;
=== END PAUSED === */

// ============================================================================
// DOM REFERENCES
// ============================================================================
const viewPortal = document.getElementById("view-portal");
const viewSubmitted = document.getElementById("view-submitted");
const navHomeBtn = document.getElementById("nav-home-btn");

// Confirmation View Elements
const submittedTitle = document.getElementById("submitted-title");
const submittedStudentName = document.getElementById("submitted-student-name");
const submittedFormPillText = document.getElementById("submitted-form-pill-text");
const btnSubmitAnother = document.getElementById("btn-submit-another");
const btnBackToForm = document.getElementById("btn-back-to-form");

// Language toggle elements
const btnLangEn = document.getElementById("btn-lang-en");
const btnLangHi = document.getElementById("btn-lang-hi");
const btnQuickSwitchLang = document.getElementById("btn-quick-switch-lang");
const activeFormBadge = document.getElementById("active-form-badge");
const activeFormDesc = document.getElementById("active-form-desc");
const detailsLangPill = document.getElementById("details-lang-pill");
const mcqLangPill = document.getElementById("mcq-lang-pill");

// General details elements
const studentDetailsTitle = document.getElementById("student-details-title");
const studentDetailsSubtitle = document.getElementById("student-details-subtitle");
const labelStudentName = document.getElementById("label-student-name");
const labelSchool = document.getElementById("label-school");
const schoolHelpEl = document.getElementById("school-help");
const labelGrade = document.getElementById("label-grade");
const labelSection = document.getElementById("label-section");
const labelSectionOpt = document.getElementById("label-section-opt");
const notePrefixEl = document.getElementById("note-prefix");
const noteTextEl = document.getElementById("note-text");

const inputName = document.getElementById("student-name");
const inputSchool = document.getElementById("student-school");
const inputSection = document.getElementById("student-section");
const inputNoteAck = document.getElementById("note-ack");
const gradeChipsList = document.getElementById("grade-chips-list");
const gradeOtherWrap = document.getElementById("grade-other-wrap");
const gradeOtherInput = document.getElementById("grade-other-input");

// Activity links elements
const labelLink1 = document.getElementById("label-link-activity1");
const labelLink2 = document.getElementById("label-link-activity2");
const inputLink1 = document.getElementById("link-activity1");
const inputLink2 = document.getElementById("link-activity2");
const btnSaveActivity1 = document.getElementById("btn-save-activity1");
const btnSaveActivity2 = document.getElementById("btn-save-activity2");
const statusActivity1 = document.getElementById("status-activity1");
const statusActivity2 = document.getElementById("status-activity2");
const boxActivity1 = document.getElementById("box-activity1");
const boxActivity2 = document.getElementById("box-activity2");
const errorActivity1 = document.getElementById("error-activity1");
const errorActivity2 = document.getElementById("error-activity2");

// Assessment MCQ elements
const assessmentTitle = document.getElementById("assessment-title");
const assessmentSubtitle = document.getElementById("assessment-subtitle");
const mcqProgressPill = document.getElementById("mcq-progress-pill");
const mcqQuestionsList = document.getElementById("mcq-questions-list");

// Final CTA elements
const btnSubmitForm = document.getElementById("btn-submit-form");

/* === PAUSED: CERTIFICATE PREVIEW & EXPORT DOM REFERENCES (Uncomment to resume) ===
const viewPreview = document.getElementById("view-preview");
const btnGetCertificate = document.getElementById("btn-get-certificate");
const btnEdit = document.getElementById("btn-edit");
const previewTitle = document.getElementById("preview-title");
const submissionConfirmedText = document.getElementById("submission-confirmed-text");
const previewGradePill = document.getElementById("preview-grade-pill");
const previewFormLangPill = document.getElementById("preview-form-lang-pill");
const certStage = document.getElementById("cert-stage");
const certScaler = document.getElementById("cert-scaler");
const certElement = document.getElementById("dcais-certificate");
const certNameField = document.getElementById("cert-name-field");
const certSchoolField = document.getElementById("cert-school-field");
const certDateTimeField = document.getElementById("cert-datetime-field");
const btnDownloadPdf = document.getElementById("btn-download-pdf");
const btnDownloadPng = document.getElementById("btn-download-png");
const certDownloadStatus = document.getElementById("cert-download-status");
const measureCanvas = document.createElement("canvas");
const measureCtx = measureCanvas.getContext("2d");
=== END PAUSED === */

// Lightbox, YouTube Tooltip & Toast
const imageLightbox = document.getElementById("image-lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCaption = document.getElementById("lightbox-caption");
const lightboxClose = document.getElementById("lightbox-close");
const ytNavTooltip = document.getElementById("yt-nav-tooltip");
const ytTooltipClose = document.getElementById("yt-tooltip-close");
const portalToast = document.getElementById("portal-toast");
let ytTooltipTimer = null;

// ============================================================================
// GOOGLE ANALYTICS 4 (GA4) SAFE EVENT HELPER (No PII sent)
// ============================================================================
function trackEvent(eventName, params = {}) {
  if (typeof window.gtag === "function") {
    try {
      window.gtag("event", eventName, params);
    } catch {}
  }
}

// ============================================================================
// TOAST HELPER
// ============================================================================
function showToast(message, durationMs = 3400) {
  if (!portalToast) return;
  portalToast.textContent = message;
  portalToast.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    portalToast.hidden = true;
  }, durationMs);
}

// ============================================================================
// LANGUAGE TOGGLE & DYNAMIC FORM RENDERING
// ============================================================================
function setLanguage(lang, announce = true) {
  if (!FORM_CONFIGS[lang]) return;
  currentLang = lang;
  const cfg = FORM_CONFIGS[lang];

  // Toggle buttons state
  btnLangEn.classList.toggle("is-active", lang === "en");
  btnLangEn.setAttribute("aria-pressed", String(lang === "en"));
  btnLangHi.classList.toggle("is-active", lang === "hi");
  btnLangHi.setAttribute("aria-pressed", String(lang === "hi"));

  // Notice bar & badges
  activeFormBadge.textContent = lang === "en" ? "English Form Active" : "Hindi Form Active";
  activeFormDesc.innerHTML =
    lang === "en"
      ? "Your submission will be recorded in the <strong>Official DCAIS English Form</strong>."
      : "Your submission will be recorded in the <strong>Official DCAIS Hindi Form</strong>.";
  btnQuickSwitchLang.textContent = cfg.switchToLabel;

  detailsLangPill.textContent = cfg.shortName;
  detailsLangPill.className = lang === "en" ? "series-tag series-tag--1" : "series-tag series-tag--2";
  mcqLangPill.textContent = cfg.shortName;

  // General Details labels, placeholders & official Note text
  studentDetailsTitle.textContent = cfg.labels.detailsTitle;
  studentDetailsSubtitle.textContent = cfg.labels.detailsSubtitle;
  labelStudentName.textContent = cfg.labels.studentName;
  inputName.placeholder = cfg.labels.studentNamePlaceholder;
  labelSchool.textContent = cfg.labels.school;
  inputSchool.placeholder = cfg.labels.schoolPlaceholder;
  schoolHelpEl.textContent = cfg.labels.schoolHelp;
  labelGrade.textContent = cfg.labels.grade;
  labelSection.textContent = cfg.labels.section;
  if (labelSectionOpt) labelSectionOpt.textContent = cfg.labels.sectionOptional;
  inputSection.placeholder = cfg.labels.sectionPlaceholder;
  notePrefixEl.textContent = cfg.labels.notePrefix;
  noteTextEl.textContent = cfg.labels.noteText;

  // Activity link labels
  labelLink1.textContent = cfg.labels.link1;
  labelLink2.textContent = cfg.labels.link2;

  // Assessment card header
  assessmentTitle.innerHTML = `${cfg.labels.assessmentTitle} <span class="req" aria-hidden="true">*</span>`;
  assessmentSubtitle.textContent = cfg.labels.assessmentSubtitle;

  // Re-render grade chips & MCQs for the selected form language
  renderGradeChips();
  renderMcqQuestions();

  if (announce) {
    trackEvent("language_switch", { form_language: lang });
    showToast(
      lang === "en"
        ? "Switched to English submission form."
        : "Switched to Hindi submission form."
    );
  }
}

function renderGradeChips() {
  const cfg = FORM_CONFIGS[currentLang];
  gradeChipsList.innerHTML = "";

  cfg.grades.forEach((g) => {
    const label = document.createElement("label");
    label.className = "chip";
    const isSelected = selectedGradeKey === g.key;
    if (isSelected) label.classList.add("is-checked");

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "student-grade";
    radio.value = g.key;
    radio.checked = isSelected;

    const span = document.createElement("span");
    span.textContent = g.label;

    radio.addEventListener("change", () => {
      selectedGradeKey = g.key;
      gradeChipsList.querySelectorAll(".chip").forEach((c) => c.classList.remove("is-checked"));
      label.classList.add("is-checked");
      updateGradeOtherVisibility();
      clearFieldError("grade");
    });

    label.appendChild(radio);
    label.appendChild(span);
    gradeChipsList.appendChild(label);
  });

  updateGradeOtherVisibility();
}

function updateGradeOtherVisibility() {
  const cfg = FORM_CONFIGS[currentLang];
  const activeOption = cfg.grades.find((g) => g.key === selectedGradeKey);
  const showOther = Boolean(activeOption && activeOption.isOther);
  gradeOtherWrap.hidden = !showOther;
  if (showOther && document.activeElement !== gradeOtherInput) {
    gradeOtherInput.focus();
  }
}

function renderMcqQuestions() {
  const cfg = FORM_CONFIGS[currentLang];
  const langAnswers = mcqAnswers[currentLang];
  mcqQuestionsList.innerHTML = "";

  cfg.questions.forEach((q) => {
    const item = document.createElement("fieldset");
    item.className = "mcq-item";
    item.id = `mcq-item-${q.id}`;
    item.dataset.qid = q.id;
    if (langAnswers[q.id]) {
      item.classList.add("is-answered");
    }

    const head = document.createElement("div");
    head.className = "mcq-q-head";
    head.innerHTML = `
      <div class="mcq-q-left">
        <span class="mcq-q-num" aria-hidden="true">${q.num}</span>
        <legend class="mcq-q-text">${escapeHtml(q.text)}</legend>
      </div>
      <span class="mcq-points-pill">${q.points}</span>
    `;

    const grid = document.createElement("div");
    grid.className = "mcq-options-grid";

    q.options.forEach((optVal, idx) => {
      const optLabel = document.createElement("label");
      optLabel.className = "mcq-option";
      const isChecked = langAnswers[q.id] === optVal;
      if (isChecked) optLabel.classList.add("is-selected");

      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = `mcq-${currentLang}-${q.id}`;
      radio.id = `mcq-${currentLang}-${q.id}-${idx}`;
      radio.value = optVal;
      radio.checked = isChecked;

      const textSpan = document.createElement("span");
      textSpan.textContent = optVal;

      radio.addEventListener("change", () => {
        langAnswers[q.id] = optVal;
        grid.querySelectorAll(".mcq-option").forEach((el) => el.classList.remove("is-selected"));
        optLabel.classList.add("is-selected");
        item.classList.add("is-answered");
        item.classList.remove("is-invalid");
        updateMcqProgress();
      });

      optLabel.appendChild(radio);
      optLabel.appendChild(textSpan);
      grid.appendChild(optLabel);
    });

    const err = document.createElement("p");
    err.className = "mcq-error";
    err.id = `mcq-error-${q.id}`;
    err.setAttribute("role", "alert");
    err.textContent = "Please select an answer for this question.";

    item.appendChild(head);
    item.appendChild(grid);
    item.appendChild(err);
    mcqQuestionsList.appendChild(item);
  });

  updateMcqProgress();
}

function updateMcqProgress() {
  const cfg = FORM_CONFIGS[currentLang];
  const langAnswers = mcqAnswers[currentLang];
  const total = cfg.questions.length;
  const answered = cfg.questions.filter((q) => Boolean(langAnswers[q.id])).length;

  mcqProgressPill.textContent = answered === total ? `${answered} / ${total} Answered ✓` : `${answered} / ${total} Answered`;
  mcqProgressPill.classList.toggle("is-complete", answered === total);
}

// ============================================================================
// VALIDATION HELPERS
// ============================================================================
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isValidAdobeExpressUrl(urlString) {
  const trimmed = String(urlString || "").trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  const lower = trimmed.toLowerCase();
  const matchedPrefix = ALLOWED_ADOBE_PREFIXES.find((p) => lower.startsWith(p));
  if (!matchedPrefix) return false;
  const remainder = trimmed.slice(matchedPrefix.length).trim();
  if (!remainder) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function setFieldError(fieldName, message) {
  const container = document.querySelector(`[data-field="${fieldName}"]`);
  const errEl = document.getElementById(`${fieldName}-error`);
  if (container) container.classList.add("is-invalid");
  if (errEl) errEl.textContent = message;
}

function clearFieldError(fieldName) {
  const container = document.querySelector(`[data-field="${fieldName}"]`);
  const errEl = document.getElementById(`${fieldName}-error`);
  if (container) container.classList.remove("is-invalid");
  if (errEl) errEl.textContent = "";
}

function validateGeneralField(fieldName) {
  const cfg = FORM_CONFIGS[currentLang];
  switch (fieldName) {
    case "studentName": {
      const val = inputName.value.trim();
      if (!val) {
        setFieldError("studentName", "Please enter the student's full name.");
        return false;
      }
      clearFieldError("studentName");
      return true;
    }
    case "school": {
      const val = inputSchool.value.trim();
      if (!val) {
        setFieldError("school", "Please enter your school name with branch.");
        return false;
      }
      clearFieldError("school");
      return true;
    }
    case "grade": {
      const opt = cfg.grades.find((g) => g.key === selectedGradeKey);
      if (!opt) {
        setFieldError("grade", "Please select your grade.");
        return false;
      }
      if (opt.isOther && !gradeOtherInput.value.trim()) {
        setFieldError("grade", "Please type your grade in the 'Other' box.");
        return false;
      }
      clearFieldError("grade");
      return true;
    }
    case "section": {
      clearFieldError("section");
      return true;
    }
    case "note": {
      if (!inputNoteAck.checked) {
        setFieldError("note", "Please check the acknowledgement box to continue.");
        return false;
      }
      clearFieldError("note");
      return true;
    }
    default:
      return true;
  }
}

function validateActivityLink(key, showToastFeedback = false) {
  const isFirst = key === "activity1";
  const inputEl = isFirst ? inputLink1 : inputLink2;
  const boxEl = isFirst ? boxActivity1 : boxActivity2;
  const errEl = isFirst ? errorActivity1 : errorActivity2;
  const statusEl = isFirst ? statusActivity1 : statusActivity2;
  const labelName = isFirst ? "Activity 1 (Comic Strip)" : "Activity 2 (One Year, One Word)";

  const val = inputEl.value.trim();
  inputEl.value = val;

  if (!val) {
    verifiedLinks[key] = "";
    statusEl.hidden = true;
    boxEl.classList.remove("is-valid");
    boxEl.classList.add("is-invalid");
    errEl.textContent = `Please paste your ${labelName} Adobe Express shareable link.`;
    return false;
  }

  if (!isValidAdobeExpressUrl(val)) {
    verifiedLinks[key] = "";
    statusEl.hidden = true;
    boxEl.classList.remove("is-valid");
    boxEl.classList.add("is-invalid");
    errEl.textContent = "Please paste a valid Adobe Express share link (starts with https://new.express.adobe.com/ or https://express.adobe.com/ or https://go.adobe.com/).";
    return false;
  }

  verifiedLinks[key] = val;
  boxEl.classList.remove("is-invalid");
  boxEl.classList.add("is-valid");
  errEl.textContent = "";
  statusEl.hidden = false;

  if (showToastFeedback) {
    trackEvent("activity_link_verified", {
      activity_id: key,
      form_language: currentLang
    });
    showToast(`✓ ${labelName} link verified and saved!`);
  }
  return true;
}

// ============================================================================
// GOOGLE SHEET BACKEND LOGGING (APPS SCRIPT WEB APP)
// Routes English -> "DCAIS Certificate - English" tab
// Routes Hindi   -> "DCAIS Certificate - Hindi" tab
// ============================================================================
function sendSubmissionToGoogleSheet(payload) {
  const endpoint = (GOOGLE_SCRIPT_URL || "").trim();
  if (!endpoint) return false;

  const sheetPayload = {
    action: "submit",
    lang: payload.lang,
    name: payload.name,
    grade: payload.gradeSheetValue,
    section: payload.section || "N/A",
    school: payload.school,
    noteAcknowledged: true,
    activity1Link: payload.activity1Link,
    activity2Link: payload.activity2Link,
    answers: {
      q1: payload.answers.q1 || "",
      q2: payload.answers.q2 || "",
      q3: payload.answers.q3 || "",
      q4: payload.answers.q4 || "",
      q5: payload.answers.q5 || ""
    }
  };

  try {
    // text/plain + no-cors avoids CORS preflight issues with Google Apps Script
    fetch(endpoint, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(sheetPayload),
      keepalive: true
    }).catch((err) => {
      console.warn("Google Sheet sync warning:", err);
    });
  } catch (err) {
    console.warn("Google Sheet sync error:", err);
  }

  return true;
}

// ============================================================================
// GOOGLE FORM DIRECT SUBMISSION (ENGLISH OR HINDI)
// ============================================================================
function submitToGoogleForm(payload) {
  const cfg = FORM_CONFIGS[payload.lang];

  const params = new URLSearchParams();
  // Required multi-section Google Form metadata (Page 0 + Page 1)
  params.append("fvv", "1");
  params.append("pageHistory", "0,1");

  // Page 0: General Details & Note
  params.append(cfg.entries.studentName, payload.name);
  params.append(cfg.entries.grade, payload.gradeFormValue);
  if (payload.gradeIsOther && cfg.entries.gradeOther) {
    params.append(cfg.entries.gradeOther, payload.gradeOtherText);
  }
  // Send "N/A" if Section is left blank so required Google Form field still accepts submission
  params.append(cfg.entries.section, payload.section || "N/A");
  params.append(cfg.entries.school, payload.school);
  params.append(cfg.entries.note, cfg.noteValue);

  // Page 1: 5 Assessment MCQs + Activity 1 & Activity 2 Links
  cfg.questions.forEach((q) => {
    params.append(q.entry, payload.answers[q.id]);
  });
  params.append(cfg.entries.activity1, payload.activity1Link);
  params.append(cfg.entries.activity2, payload.activity2Link);

  try {
    fetch(cfg.responseUrl, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
      },
      body: params.toString(),
      keepalive: true
    }).catch((err) => {
      console.warn("Google Form submission warning:", err);
    });
  } catch (err) {
    console.warn("Google Form submission error:", err);
  }

  return true;
}

// ============================================================================
// MAIN SUBMIT & GET CERTIFICATE HANDLER
// ============================================================================
function handleSubmitAndGetCertificate() {
  const cfg = FORM_CONFIGS[currentLang];

  // 1. Trim text inputs
  inputName.value = inputName.value.trim();
  inputSchool.value = inputSchool.value.trim();
  inputSection.value = inputSection.value.trim();
  gradeOtherInput.value = gradeOtherInput.value.trim();

  // 2. Validate General Details (Section is optional)
  const detailFields = ["studentName", "school", "grade", "note"];
  let firstBadField = null;
  detailFields.forEach((f) => {
    if (!validateGeneralField(f) && !firstBadField) {
      firstBadField = f;
    }
  });

  if (firstBadField) {
    const focusMap = {
      studentName: inputName,
      school: inputSchool,
      grade: gradeChipsList,
      section: inputSection,
      note: inputNoteAck
    };
    const el = focusMap[firstBadField];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      if (typeof el.focus === "function") el.focus({ preventScroll: true });
    }
    showToast("Please complete all required General Details before submitting.");
    return;
  }

  // 3. Validate Both Activity Links
  if (!validateActivityLink("activity1", false)) {
    inputLink1.scrollIntoView({ behavior: "smooth", block: "center" });
    inputLink1.focus({ preventScroll: true });
    showToast("Please paste a valid Adobe Express link for Activity 1 (Comic Strip).");
    return;
  }

  if (!validateActivityLink("activity2", false)) {
    inputLink2.scrollIntoView({ behavior: "smooth", block: "center" });
    inputLink2.focus({ preventScroll: true });
    showToast("Please paste a valid Adobe Express link for Activity 2 (One Year, One Word).");
    return;
  }

  // 4. Validate all 5 Assessment Questions
  const langAnswers = mcqAnswers[currentLang];
  let firstUnanswered = null;
  cfg.questions.forEach((q) => {
    const itemEl = document.getElementById(`mcq-item-${q.id}`);
    if (!langAnswers[q.id]) {
      if (itemEl) itemEl.classList.add("is-invalid");
      if (!firstUnanswered) firstUnanswered = itemEl;
    } else if (itemEl) {
      itemEl.classList.remove("is-invalid");
    }
  });

  if (firstUnanswered) {
    firstUnanswered.scrollIntoView({ behavior: "smooth", block: "center" });
    showToast("Please answer all 5 Assessment Questions to submit and earn your certificate.");
    return;
  }

  // 5. Build submission payload & submit to Google Sheet Backend + Official Google Form
  const gradeOpt = cfg.grades.find((g) => g.key === selectedGradeKey);
  let certClassLabel = gradeOpt.certClass || "";
  if (gradeOpt.isOther && gradeOtherInput.value.trim()) {
    const rawOther = gradeOtherInput.value.trim();
    certClassLabel = /^class\b/i.test(rawOther) ? rawOther : `Class ${rawOther}`;
  }

  const gradeSheetValue = gradeOpt.isOther
    ? gradeOtherInput.value.trim()
    : gradeOpt.label;

  const payload = {
    lang: currentLang,
    name: inputName.value,
    school: inputSchool.value,
    section: inputSection.value,
    gradeKey: selectedGradeKey,
    gradeSheetValue,
    certClassLabel,
    gradeFormValue: gradeOpt.value,
    gradeIsOther: gradeOpt.isOther,
    gradeOtherText: gradeOtherInput.value.trim(),
    activity1Link: verifiedLinks.activity1,
    activity2Link: verifiedLinks.activity2,
    answers: { ...langAnswers }
  };

  // Prevent duplicate submissions if user clicks Submit again without changing any details
  const submissionSignature = JSON.stringify(payload);
  if (submissionSignature !== lastSubmittedSignature) {
    lastSubmittedSignature = submissionSignature;
    sendSubmissionToGoogleSheet(payload);
    submitToGoogleForm(payload);
    trackEvent("dcais_form_submit", {
      form_language: payload.lang,
      grade: payload.certClassLabel || payload.gradeKey || "unspecified",
      has_section: Boolean(payload.section)
    });
  }

  // 6. Show Submission Confirmation screen (Certificates delivered in January 2027)
  submittedStudentName.textContent = payload.name;
  submittedFormPillText.textContent = cfg.confirmedText;
  switchView("submitted");
  showToast(`✓ Submitted to ${cfg.shortName}! You will get your certificate in January 2027.`);

  /* === PAUSED: INSTANT CERTIFICATE PREVIEW (Uncomment to resume) ===
  currentCertData = payload;
  renderCertificatePreview(payload);
  startLiveClock();
  switchView("preview");
  showToast(`✓ Submitted to ${cfg.shortName}! Your DCAIS certificate is ready.`);
  === END PAUSED === */
}

function resetPortalForm() {
  inputName.value = "";
  inputSchool.value = "";
  inputSection.value = "";
  gradeOtherInput.value = "";
  inputNoteAck.checked = false;
  selectedGradeKey = "";
  inputLink1.value = "";
  inputLink2.value = "";
  verifiedLinks.activity1 = "";
  verifiedLinks.activity2 = "";
  mcqAnswers.en = {};
  mcqAnswers.hi = {};
  lastSubmittedSignature = "";

  [boxActivity1, boxActivity2].forEach((b) => b.classList.remove("is-valid", "is-invalid"));
  [statusActivity1, statusActivity2].forEach((s) => { s.hidden = true; });
  [errorActivity1, errorActivity2].forEach((e) => { e.textContent = ""; });
  ["studentName", "school", "grade", "section", "note"].forEach(clearFieldError);

  renderGradeChips();
  renderMcqQuestions();
}

function switchView(target) {
  const views = { portal: viewPortal, submitted: viewSubmitted };
  Object.entries(views).forEach(([key, el]) => {
    if (!el) return;
    if (key !== target) {
      el.classList.remove("is-active");
      el.hidden = true;
    }
  });

  const targetEl = views[target];
  if (targetEl) {
    targetEl.hidden = false;
    requestAnimationFrame(() => {
      targetEl.classList.add("is-active");
      if (target === "submitted" && submittedTitle) {
        submittedTitle.focus();
      }
    });
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ============================================================================
   PAUSED: CERTIFICATE RENDERING, TEXT FITTING, SCALING & PDF/PNG EXPORT
   Uncomment this entire block (along with #view-preview in index.html)
   whenever portal certificate generation is resumed.
   ============================================================================
function formatCurrentDate(date = new Date()) {
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

function hasDevanagari(text) {
  return /[\u0900-\u097F]/.test(String(text || ""));
}

function formatCertificateName(rawName) {
  const cleaned = String(rawName || "")
    .replace(/[\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "";
  if (hasDevanagari(cleaned)) return cleaned;

  const formatWord = (word) => {
    const letters = word.replace(/[^A-Za-z]/g, "");
    if (!letters) return word;
    if (letters.length === 1) return word.toUpperCase();
    const isAllUpper = letters === letters.toUpperCase();
    const isAllLower = letters === letters.toLowerCase();
    if (!isAllUpper && !isAllLower) return word;
    return word.toLowerCase().replace(/[a-z]/, (ch) => ch.toUpperCase());
  };

  return cleaned
    .split(" ")
    .map((tok) =>
      tok
        .split("-")
        .map((p) => p.split(".").map(formatWord).join("."))
        .join("-")
    )
    .join(" ");
}

function getTextWidth(text, fontStr) {
  measureCtx.font = fontStr;
  return measureCtx.measureText(text).width;
}

function fitStudentName(nameText) {
  const formatted = formatCertificateName(nameText);
  certNameField.textContent = formatted;
  const isHindiText = hasDevanagari(formatted);
  certNameField.classList.toggle("is-devanagari", isHindiText);

  let size = isHindiText ? 38 : 44;
  const minSize = 18;
  const maxWidth = 510;
  const fontFamily = isHindiText
    ? '700 ${size}px "Noto Sans Devanagari", "Poppins", sans-serif'
    : 'italic 700 ${size}px "Lora", Georgia, serif';

  while (size > minSize) {
    const fStr = fontFamily.replace("${size}", String(size));
    if (getTextWidth(formatted, fStr) <= maxWidth) break;
    size -= 1;
  }

  certNameField.style.fontSize = `${size}px`;
}

function fitSchoolAndClassLine(data) {
  const schoolClean = data.school.replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
  const sectionClean = data.section.trim();
  let classToken = data.certClassLabel || "";
  if (classToken && sectionClean) {
    classToken = `${classToken}-${sectionClean}`;
  }
  const fullLine = classToken ? `${schoolClean}, ${classToken}` : schoolClean;
  certSchoolField.textContent = fullLine;

  let size = 20.5;
  certSchoolField.style.fontSize = `${size}px`;
  certSchoolField.style.lineHeight = "26px";

  while (certSchoolField.scrollHeight > 36 && size > 12) {
    size -= 0.5;
    certSchoolField.style.fontSize = `${size}px`;
    certSchoolField.style.lineHeight = `${Math.round(size * 1.25)}px`;
  }
}

function renderCertificatePreview(data) {
  const cfg = FORM_CONFIGS[data.lang];
  submissionConfirmedText.textContent = cfg.confirmedText;
  previewFormLangPill.textContent = cfg.shortName;
  const sectionClean = data.section.trim();
  const classBadge = data.certClassLabel
    ? (sectionClean ? `${data.certClassLabel}-${sectionClean}` : data.certClassLabel)
    : "Classes 6–9";
  previewGradePill.textContent = classBadge;

  fitStudentName(data.name);
  if (document.fonts && document.fonts.load) {
    document.fonts
      .load('italic 700 44px "Lora"')
      .then(() => fitStudentName(data.name))
      .catch(() => {});
  }

  fitSchoolAndClassLine(data);
  certDateTimeField.textContent = formatCurrentDate();
  certDownloadStatus.textContent = "";
  updateCertificateScale();
}

function updateCertificateScale() {
  if (!certStage || !certScaler) return;
  const stageWidth = certStage.clientWidth - 48;
  const availableWidth = stageWidth > 120 ? stageWidth : certStage.clientWidth;
  if (!availableWidth) return;

  const scale = Math.min(1, availableWidth / CERT_DESIGN_WIDTH);
  certScaler.style.transform = `scale(${scale})`;
  certStage.style.height = `${CERT_DESIGN_HEIGHT * scale + 36}px`;
}

function startLiveClock() {
  stopLiveClock();
  certDateTimeField.textContent = formatCurrentDate();
  liveClockInterval = setInterval(() => {
    if (!viewPreview.hidden) {
      certDateTimeField.textContent = formatCurrentDate();
    }
  }, 60000);
}

function stopLiveClock() {
  if (liveClockInterval) {
    clearInterval(liveClockInterval);
    liveClockInterval = null;
  }
}

function sanitizeFileName(name) {
  const clean = String(name || "")
    .replace(/[^a-zA-Z0-9_\u0900-\u097F-]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
  return clean || "Student";
}

async function captureCertificateCanvas() {
  if (document.fonts) {
    try {
      await Promise.all([
        document.fonts.load('italic 700 44px "Lora"'),
        document.fonts.load('700 21px "Poppins"'),
        document.fonts.load('800 48px "Poppins"'),
        document.fonts.load('400 18.5px "Inter"'),
        document.fonts.load('700 38px "Noto Sans Devanagari"'),
        document.fonts.ready
      ]);
      if (currentCertData) {
        fitStudentName(currentCertData.name);
      }
    } catch {}
  }

  certDateTimeField.textContent = formatCurrentDate();

  return await window.html2canvas(certElement, {
    scale: 3,
    useCORS: true,
    logging: false,
    backgroundColor: "#ffffff",
    onclone: (clonedDoc) => {
      const scaler = clonedDoc.getElementById("cert-scaler");
      if (scaler) {
        scaler.style.transform = "none";
        scaler.style.width = `${CERT_DESIGN_WIDTH}px`;
        scaler.style.height = `${CERT_DESIGN_HEIGHT}px`;
      }
      const stage = clonedDoc.getElementById("cert-stage");
      if (stage) {
        stage.style.height = `${CERT_DESIGN_HEIGHT}px`;
        stage.style.overflow = "visible";
      }
      const cert = clonedDoc.getElementById("dcais-certificate");
      if (cert) {
        cert.style.transform = "none";
        cert.style.width = `${CERT_DESIGN_WIDTH}px`;
        cert.style.height = `${CERT_DESIGN_HEIGHT}px`;
      }
    }
  });
}

async function downloadCertificate(format, triggerBtn) {
  if (!currentCertData) return;
  if (typeof window.html2canvas !== "function" || (format === "pdf" && (!window.jspdf || !window.jspdf.jsPDF))) {
    certDownloadStatus.textContent = "Export libraries are still loading or offline. Please ensure internet access and try again.";
    return;
  }
  if (triggerBtn) triggerBtn.classList.add("is-loading");
  certDownloadStatus.textContent = `Generating your DCAIS ${format.toUpperCase()} certificate...`;

  try {
    const canvas = await captureCertificateCanvas();
    const safeName = sanitizeFileName(currentCertData.name);
    const fileName = `DCAIS_Certificate_${safeName}`;

    if (format === "png") {
      const link = document.createElement("a");
      link.download = `${fileName}.png`;
      link.href = canvas.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      certDownloadStatus.textContent = "PNG certificate downloaded successfully.";
    } else {
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: [297, 183.2]
      });
      const imgData = canvas.toDataURL("image/jpeg", 0.98);
      pdf.addImage(imgData, "JPEG", 0, 0, 297, 183.2);
      pdf.save(`${fileName}.pdf`);
      certDownloadStatus.textContent = "PDF certificate downloaded successfully.";
    }
  } catch (err) {
    console.error("Certificate export error:", err);
    certDownloadStatus.textContent = `Could not generate ${format.toUpperCase()}. Please try again.`;
  } finally {
    if (triggerBtn) triggerBtn.classList.remove("is-loading");
    setTimeout(() => {
      certDownloadStatus.textContent = "";
    }, 4500);
  }
}
=== END PAUSED CERTIFICATE GENERATION === */

// ============================================================================
// YOUTUBE NAVBAR 4-SECOND ALERT TOOLTIP
// ============================================================================
function hideYoutubeTooltip() {
  if (!ytNavTooltip) return;
  if (ytTooltipTimer) {
    clearTimeout(ytTooltipTimer);
    ytTooltipTimer = null;
  }
  ytNavTooltip.classList.remove("is-visible");
  setTimeout(() => {
    if (!ytNavTooltip.classList.contains("is-visible")) {
      ytNavTooltip.hidden = true;
    }
  }, 280);
}

function showYoutubeTooltip(durationMs = 4000) {
  if (!ytNavTooltip) return;
  if (ytTooltipTimer) clearTimeout(ytTooltipTimer);
  ytNavTooltip.hidden = false;
  requestAnimationFrame(() => {
    ytNavTooltip.classList.add("is-visible");
  });
  ytTooltipTimer = setTimeout(() => {
    hideYoutubeTooltip();
  }, durationMs);
}

// ============================================================================
// SAMPLE IMAGE LIGHTBOX
// ============================================================================
function openLightbox(src, caption) {
  lightboxImg.src = src;
  lightboxImg.alt = caption;
  lightboxCaption.textContent = caption;
  imageLightbox.hidden = false;
  imageLightbox.setAttribute("aria-hidden", "false");
  lightboxClose.focus();
}

function closeLightbox() {
  imageLightbox.hidden = true;
  imageLightbox.setAttribute("aria-hidden", "true");
}

// ============================================================================
// INITIALIZATION
// ============================================================================
function init() {
  if (document.fonts && document.fonts.load) {
    document.fonts.load('italic 700 44px "Lora"').catch(() => {});
  }

  // Initialize default English form
  setLanguage("en", false);

  // Language toggle events
  btnLangEn.addEventListener("click", () => {
    if (currentLang !== "en") setLanguage("en", true);
  });
  btnLangHi.addEventListener("click", () => {
    if (currentLang !== "hi") setLanguage("hi", true);
  });
  btnQuickSwitchLang.addEventListener("click", () => {
    setLanguage(currentLang === "en" ? "hi" : "en", true);
  });

  // Navbar home & confirmation view actions
  navHomeBtn.addEventListener("click", () => {
    switchView("portal");
  });
  btnBackToForm.addEventListener("click", () => {
    switchView("portal");
  });
  btnSubmitAnother.addEventListener("click", () => {
    resetPortalForm();
    switchView("portal");
  });

  // General Details live validation & readiness tracking
  inputName.addEventListener("blur", () => validateGeneralField("studentName"));
  inputSchool.addEventListener("blur", () => validateGeneralField("school"));
  inputSection.addEventListener("blur", () => validateGeneralField("section"));
  inputNoteAck.addEventListener("change", () => {
    validateGeneralField("note");
  });

  [
    [inputName, "studentName"],
    [inputSchool, "school"],
    [inputSection, "section"],
    [gradeOtherInput, "grade"]
  ].forEach(([el, key]) => {
    el.addEventListener("input", () => {
      clearFieldError(key);
    });
  });

  // Activity link verification buttons & live input listeners
  btnSaveActivity1.addEventListener("click", () => validateActivityLink("activity1", true));
  btnSaveActivity2.addEventListener("click", () => validateActivityLink("activity2", true));

  inputLink1.addEventListener("input", () => {
    boxActivity1.classList.remove("is-invalid");
    errorActivity1.textContent = "";
    const ok = isValidAdobeExpressUrl(inputLink1.value);
    verifiedLinks.activity1 = ok ? inputLink1.value.trim() : "";
    statusActivity1.hidden = !ok;
    boxActivity1.classList.toggle("is-valid", ok);
  });

  inputLink2.addEventListener("input", () => {
    boxActivity2.classList.remove("is-invalid");
    errorActivity2.textContent = "";
    const ok = isValidAdobeExpressUrl(inputLink2.value);
    verifiedLinks.activity2 = ok ? inputLink2.value.trim() : "";
    statusActivity2.hidden = !ok;
    boxActivity2.classList.toggle("is-valid", ok);
  });

  // Final Submit Form CTA
  btnSubmitForm.addEventListener("click", handleSubmitAndGetCertificate);

  /* === PAUSED: CERTIFICATE LISTENERS (Uncomment to resume) ===
  btnGetCertificate.addEventListener("click", handleSubmitAndGetCertificate);
  btnEdit.addEventListener("click", () => {
    stopLiveClock();
    switchView("portal");
  });
  btnDownloadPdf.addEventListener("click", () => downloadCertificate("pdf", btnDownloadPdf));
  btnDownloadPng.addEventListener("click", () => downloadCertificate("png", btnDownloadPng));
  window.addEventListener("resize", updateCertificateScale);
  === END PAUSED === */

  // Sample Image Lightbox triggers
  document.querySelectorAll("[data-zoom-src]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openLightbox(btn.dataset.zoomSrc, btn.dataset.zoomCaption || "Sample Preview");
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  imageLightbox.addEventListener("click", (e) => {
    if (e.target === imageLightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !imageLightbox.hidden) {
      closeLightbox();
    }
  });

  // Track clicks on Adobe Express activity template links & YouTube navbar button
  document.querySelectorAll("[data-activity-id] a[href*='express.adobe.com']").forEach((linkEl) => {
    linkEl.addEventListener("click", () => {
      const card = linkEl.closest("[data-activity-id]");
      const activityId = card ? card.dataset.activityId : "unknown";
      trackEvent("activity_template_click", {
        activity_id: activityId,
        form_language: currentLang
      });
    });
  });

  const navYoutubeBtn = document.getElementById("nav-youtube-btn");
  if (navYoutubeBtn) {
    navYoutubeBtn.addEventListener("click", () => {
      trackEvent("youtube_channel_click", { channel: "@createjoyhappiness" });
    });
  }

  // Show YouTube channel alert tooltip for 4 seconds on load
  if (ytTooltipClose) {
    ytTooltipClose.addEventListener("click", hideYoutubeTooltip);
  }
  setTimeout(() => {
    showYoutubeTooltip(4000);
  }, 350);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
