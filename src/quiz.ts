// Logic-less import
// import './quiz.css'; 

interface Question {
  text: string;
  options: string[];
  correctIndex: number;
  grammarRule?: string;
}

// Extended questions
const questions: Question[] = [
  // Auxiliaire Avoir vs Être
  { text: "Traduisez : Hier, j'___ (manger) une pomme.", options: ["ai mangé", "suis mangé", "as mangé", "avait mangé"], correctIndex: 0, grammarRule: "Avec 'manger', on utilise l'auxiliaire 'avoir'." },
  { text: "Traduisez : Elle ___ (partir) à 8h.", options: ["a parti", "est partie", "est parti", "était parti"], correctIndex: 1, grammarRule: "Le verbe 'partir' utilise l'auxiliaire 'être' et s'accorde avec le sujet." },
  { text: "Traduisez : Nous ___ (finir) nos devoirs.", options: ["sommes finis", "avons fini", "avons finis", "avions fini"], correctIndex: 1, grammarRule: "'Finir' se conjugue avec 'avoir'. Pas d'accord avec le sujet." },
  { text: "Traduisez : Ils ___ (aller) au cinéma.", options: ["sont allés", "ont allé", "sont allé", "étaient allés"], correctIndex: 0, grammarRule: "'Aller' utilise 'être' et s'accorde (masculin pluriel 's')." },
  { text: "Traduisez : Tu ___ (voir) ce film ?", options: ["as vu", "es vu", "a vu", "avais vu"], correctIndex: 0, grammarRule: "'Voir' se conjugue avec 'avoir'." },

  // Accord du participe passé (Être)
  { text: "Accordez : Marie est ___ (tomber).", options: ["tombé", "tombée", "tombés", "tombées"], correctIndex: 1, grammarRule: "Accord avec le sujet féminin singulier 'Marie' -> 'ée'." },
  { text: "Accordez : Mes sœurs sont ___ (venir).", options: ["venu", "venue", "venues", "venus"], correctIndex: 2, grammarRule: "Accord avec le sujet féminin pluriel 'sœurs' -> 'ues'." },
  { text: "Accordez : Nous (féminin) sommes ___ (rester).", options: ["resté", "restée", "restées", "restés"], correctIndex: 2, grammarRule: "Accord avec le sujet 'Nous' (féminin) -> 'ées'." },
  { text: "Accordez : Marc est ___ (naître) en 1990.", options: ["né", "née", "nés", "nées"], correctIndex: 0, grammarRule: "Sujet masculin singulier -> 'né'." },
  { text: "Accordez : Les feuilles sont ___ (tomber).", options: ["tombé", "tombée", "tombées", "tombés"], correctIndex: 2, grammarRule: "Sujet féminin pluriel 'feuilles' -> 'ées'." },

  // Accord du participe passé (Avoir - COD avant)
  { text: "Accordez : La pomme que j'ai ___ (manger).", options: ["mangé", "mangée", "mangés", "mangées"], correctIndex: 1, grammarRule: "Le COD 'La pomme' est avant le verbe, donc accord (féminin singulier)." },
  { text: "Accordez : Les livres que tu as ___ (lire).", options: ["lu", "lue", "lus", "lues"], correctIndex: 2, grammarRule: "COD 'Les livres' (masc. pluriel) est avant -> 'lus'." },
  { text: "Accordez : Cette lettre, l'as-tu ___ (écrire) ?", options: ["écrit", "écrite", "écrits", "écrites"], correctIndex: 1, grammarRule: "COD 'l'' (cette lettre) est avant -> 'écrite'." },
  { text: "Accordez : Quelles fleurs as-tu ___ (choisir) ?", options: ["choisi", "choisie", "choisies", "choisis"], correctIndex: 2, grammarRule: "COD 'Quelles fleurs' est avant -> 'choisies'." },
  { text: "Accordez : La robe qu'elle a ___ (acheter).", options: ["acheté", "achetée", "achetés", "achetées"], correctIndex: 1, grammarRule: "COD 'que' (la robe) est avant -> 'achetée'." },

  // Participes Passés Irréguliers
  { text: "Conjuguez : J'ai ___ (prendre) mon sac.", options: ["prendu", "pris", "prisse", "prené"], correctIndex: 1, grammarRule: "Participe passé de 'prendre' est 'pris'." },
  { text: "Conjuguez : Elle a ___ (boire) de l'eau.", options: ["bu", "boire", "buve", "buvait"], correctIndex: 0, grammarRule: "Participe passé de 'boire' est 'bu'." },
  { text: "Conjuguez : Nous avons ___ (faire) un gâteau.", options: ["faise", "fait", "fais", "faisions"], correctIndex: 1, grammarRule: "Participe passé de 'faire' est 'fait'." },
  { text: "Conjuguez : Ils ont ___ (écrire) une lettre.", options: ["écrivé", "écrit", "écrites", "écrivis"], correctIndex: 1, grammarRule: "Participe passé de 'écrire' est 'écrit'." },
  { text: "Conjuguez : Tu as ___ (mettre) la table.", options: ["metté", "mis", "mises", "mettais"], correctIndex: 1, grammarRule: "Participe passé de 'mettre' est 'mis'." },

  // Négation & Réflexifs
  { text: "Négation : Je ___ (ne pas finir).", options: ["n'ai pas fini", "ne pas ai fini", "ai pas fini", "n'ai fini pas"], correctIndex: 0, grammarRule: "Négation encadre l'auxiliaire: 'ne' + aux + 'pas'." },
  { text: "Réflexif : Elle s'est ___ (laver).", options: ["lavé", "lavée", "laver", "lave"], correctIndex: 1, grammarRule: "Verbe pronominal: accord avec le sujet (généralement)." },
  { text: "Négation : Ils ne sont pas ___ (venir).", options: ["venus", "venu", "venues", "venaient"], correctIndex: 0, grammarRule: "Accord avec 'Ils' (masc. pluriel) -> 'venus'." },
  { text: "Réflexif : Nous nous sommes ___ (lever) tôt.", options: ["levé", "levés", "levée", "levions"], correctIndex: 1, grammarRule: "Accord avec 'Nous' (masc. pluriel) -> 'levés'." },
  { text: "Exception : Elles se sont ___ (parler).", options: ["parlé", "parlée", "parlées", "parlaient"], correctIndex: 0, grammarRule: "Exception: 'se parler' ne s'accorde pas (COD indirect)." },
];

let timerInterval: NodeJS.Timeout | null = null;
let currentQuestion: Question | null = null;

document.addEventListener('DOMContentLoaded', () => {
  loadQuestion();
  startPressureTimer();

  // Retry button listener
  const retryBtn = document.getElementById('retry-btn') as HTMLButtonElement;
  if (retryBtn) {
    retryBtn.addEventListener('click', () => {
      if (retryBtn.classList.contains('active')) {
        resetUI();
        loadQuestion();
        startPressureTimer();
      }
    });
  }
});

function startPressureTimer() {
  const timerBar = document.getElementById('pressure-timer-bar');
  const timerVal = document.getElementById('pressure-timer-val');

  if (!timerBar || !timerVal) return;

  let timeLeft = 15;
  const totalTime = 15;

  // Reset visuals
  timerBar.style.width = '100%';
  timerBar.style.backgroundColor = '#3B82F6'; // Royal Blue
  timerVal.textContent = timeLeft.toString();

  // Clear existing
  if (timerInterval) clearInterval(timerInterval);

  timerInterval = setInterval(() => {
    timeLeft--;
    timerVal.textContent = timeLeft.toString();

    const percent = (timeLeft / totalTime) * 100;
    timerBar.style.width = `${percent}%`;

    // Color transition logic (Blue -> Red)
    if (timeLeft <= 5) {
      timerBar.style.backgroundColor = '#EF4444'; // Red
      timerVal.style.color = '#EF4444';
    } else {
      timerBar.style.backgroundColor = '#3B82F6'; // Blue
      timerVal.style.color = '#1A2B48';
    }

    if (timeLeft <= 0) {
      if (timerInterval) clearInterval(timerInterval);
      handleTimeOut();
    }
  }, 1000);
}

function handleTimeOut() {
  // Treat as failure
  handleFailure(-1); // -1 indicates timeout or no selection
}

function loadQuestion() {
  const questionContainer = document.getElementById('question-text');
  const optionsContainer = document.getElementById('options-container');
  currentQuestion = questions[Math.floor(Math.random() * questions.length)];

  if (!questionContainer || !optionsContainer || !currentQuestion) return;

  questionContainer.textContent = currentQuestion.text;
  optionsContainer.innerHTML = ''; // Clear previous

  const letters = ['A', 'B', 'C', 'D'];

  // Ensure we have 4 options if defined (some legacy q's might have 3, but let's assume standard)
  // If strict 2x2 grid is needed, existing questions with 3 options might look odd.
  // I added 4th option to 'questions' array where missing above?
  // Actually in previous edit I added 4th option to most.

  currentQuestion.options.forEach((option, index) => {
    const btn = document.createElement('div');
    btn.className = 'option-btn';
    btn.innerHTML = `<span class="key-hint">${letters[index]}</span> ${option}`;

    btn.addEventListener('click', () => handleAnswer(index));
    optionsContainer.appendChild(btn);
  });
}

function handleAnswer(selectedIndex: number) {
  if (!currentQuestion) return;

  // Stop timer
  if (timerInterval) clearInterval(timerInterval);

  if (selectedIndex === currentQuestion.correctIndex) {
    // Correct!
    chrome.runtime.sendMessage({ type: 'QUIZ_PASSED' }, (response) => {
      if (response && response.success) {
        const params = new URLSearchParams(window.location.search);
        const redirectUrl = params.get('redirect');
        if (redirectUrl) {
          window.location.href = redirectUrl;
        } else {
          window.close();
        }
      }
    });
  } else {
    // Wrong!
    handleFailure(selectedIndex);
  }
}

function handleFailure(selectedIndex: number) {
  if (!currentQuestion) return;

  // Penalty
  chrome.runtime.sendMessage({ type: 'QUIZ_FAILED' });

  // Visual Shake on Card
  const card = document.getElementById('quiz-card');
  if (card) {
    card.classList.add('shake');
    setTimeout(() => card.classList.remove('shake'), 500); // Remove class after anim
  }

  showFeedback(selectedIndex, currentQuestion);
}

function showFeedback(selectedIndex: number, question: Question) {
  const feedbackSection = document.getElementById('feedback-section');
  const diffYour = document.getElementById('diff-your-answer');
  const diffCorrect = document.getElementById('diff-correct-answer');
  const grammarSnippet = document.getElementById('grammar-snippet');
  const retryBtn = document.getElementById('retry-btn') as HTMLButtonElement;
  const cooldownVal = document.getElementById('cooldown-val');
  const optionsContainer = document.getElementById('options-container');

  if (feedbackSection && diffYour && diffCorrect && grammarSnippet && retryBtn && cooldownVal && optionsContainer) {
    // Disable options
    optionsContainer.style.pointerEvents = 'none';
    optionsContainer.style.opacity = '0.5';

    // Show diff
    const userAns = selectedIndex >= 0 ? question.options[selectedIndex] : "(Temps Écoulé)";
    diffYour.textContent = userAns;
    diffCorrect.textContent = question.options[question.correctIndex];

    // Show grammar rule
    if (question.grammarRule) {
      grammarSnippet.innerHTML = `<strong>Règle :</strong> ${question.grammarRule}`;
    } else {
      grammarSnippet.innerHTML = "Réponse incorrecte.";
    }

    // Reveal section
    feedbackSection.style.display = 'block';

    // Start Cooldown
    let timeLeft = 60;
    retryBtn.disabled = true;
    retryBtn.classList.remove('active');
    cooldownVal.textContent = timeLeft.toString();

    const interval = setInterval(() => {
      timeLeft--;
      cooldownVal.textContent = timeLeft.toString();
      if (timeLeft <= 0) {
        clearInterval(interval);
        retryBtn.disabled = false;
        retryBtn.classList.add('active');
        retryBtn.textContent = "Tenter à nouveau";
      }
    }, 1000);
  }
}

function resetUI() {
  const feedbackSection = document.getElementById('feedback-section');
  const optionsContainer = document.getElementById('options-container');
  const retryBtn = document.getElementById('retry-btn') as HTMLButtonElement;

  if (feedbackSection) feedbackSection.style.display = 'none';
  if (optionsContainer) {
    optionsContainer.style.pointerEvents = 'auto';
    optionsContainer.style.opacity = '1';
  }

  // Reset button for next time
  if (retryBtn) {
    retryBtn.innerHTML = `Attendez <span id="cooldown-val">60</span>s`;
    retryBtn.disabled = true;
    retryBtn.classList.remove('active');
  }
}
