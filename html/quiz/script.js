class QuizApp {
  constructor() {
    this.currentQuestionIndex = 0;
    this.wrongAnswerCount = 0;
    this.isQuizActive = false;

    this.defaultConfig = {
      version: "2025-06-15",
      questions: [
        {
          id: 1,
          question:
            "An diesem Ort, wo alles beginnt,\nein Hauch von Frische die Nase durchdringt.\nEin Produkt: ROT und RUND, ist gefragt.\nMit der richtigen ZAHL ihr auch den nächsten Hinweis habt.\nDie Nummer ist wichtig bei losen Artikeln,\num dessen tatsächlichen Preis zu ermitteln.",
          type: "number",
          validAnswers: [2],
          successMessage: "Richtig! Weiter geht's zur nächsten Frage.",
          errorMessage:
            "Leider nicht richtig, aber vielleicht nah dran, schaut ihr euch wirklich die GEMÜSESORTEN an.",
        },
        {
          id: 2,
          question:
            "Frisch beginnt es und weiter bleibt's frisch,\nsonst kommt die WURST nicht auf den Tisch.\n'First in – first out' so wird es gemacht,\nda hat man sich auch was dabei gedacht.\nDas heißt neu gelieferte Produkte kommen nach hinten, damit die, die früher ablaufen auch als erstes verschwinden.\nBeim Produkt ganz RECHTS OBEN, ist nun die Frage,\ndie ANZAHL der noch haltbaren TAGE?",
          type: "number",
          validAnswers: [41],
          successMessage: "Richtig! Weiter geht's zur nächsten Frage.",
          errorMessage:
            "Das ist wohl nicht ganz richtig, auch kleine Fehler sind wichtig.",
        },
        {
          id: 3,
          question:
            "Auf eines setz ich jede Wette,\nwichtig für Frische ist auch die Kühlkette.\nEine Abteilung bestückt mit Milch, Joghurt und Co.\nZusammengefasst: Molkereiprodukte - kurz 'MOPRO'.\nJa, die TEMPERATUR muss hier regelmäßig kontrolliert werden,\ndamit diese Produkte auch nicht verderben.\nAlso übernehmt bitte für uns diese Kontrolle.\nNatürlich spielt dies für den nächsten Hinweis eine Rolle.",
          type: "range",
          range: { min: 2.0, max: 4.0 },
          successMessage: "Richtig! Weiter geht's zur nächsten Frage.",
          errorMessage:
            "Eine bestimmte Größe müsste haben die Zahl, denn so wäre sie nicht grad ideal",
        },
        {
          id: 4,
          question:
            "Innerhalb der Abteilung im Trockensortiment\nsteht ein Produkt, das ihr vielleicht bereits kennt.\nGRÜN in ihrem GLAS halten sie einige Zeit,\nim Regal ganz unten stehen sie für euch bereit.\nDie Nummer AUF dem Artikel ist für ganz Europa bekannt,\ndiese wird in Kurzform auch 'EAN' genannt.\nDie ERSTEN ZWEI Ziffern, um die geht es nun,\nnatürlich wisst ihr, was ihr müsst damit tun.",
          type: "number",
          validAnswers: [90, 91],
          successMessage: "Richtig! Weiter geht's zur nächsten Frage.",
          errorMessage:
            "Da seid ihr wohl zum falschen Regal gegangen, zurück zum Hinweis und nochmal anfangen.",
        },
        {
          id: 5,
          question:
            "Weil wir uns die ganze Zeit mit Zahlen befassen,\nkönnen wir auch diese nicht auslassen.\nSie ist für Kunden speziell interessant\nund vor allem fürs BÖRSERL ist sie relevant.\nSie steckt ganz OBEN LINKS im Regal,\ndass es dort friert, ist ihr auch egal.",
          type: "number",
          validAnswers: [4.99],
          successMessage: "Richtig! Weiter geht's zur nächsten Frage.",
          errorMessage:
            "Ups, was ist denn hier passiert?\nda habt ihr euch wohl geirrt!",
        },
        {
          id: 6,
          question:
            "Zuletzt geht es zu einem konkreten Platz,\nwo liegt verborgen des Rätsels Schatz?\nBei den Süßigkeiten findet ihr ihn dort,\nan diesem ÜBER den BLICKEN liegenden Ort.",
          type: "multiple",
          choices: ["Gefunden", "Nicht gefunden"],
          correctAnswer: 0,
          successMessage: "Sehr gut! Was befindet sich wohl in der Truhe?",
          errorMessage:
            "Hebt eure Köpfe und schaut nach oben,\ndenn dort ist die Truhe gut aufgehoben."
        },
      ],
      congratulationsMessage:
        "Um das Schloss zu knacken war aufpassen wichtig.\nDenkt ein bisschen nach, dann macht ihr es richtig.\nDie Anzahl der SPAR Standorte in der Steiermark und dem Südburgendland\nhaben wir bereits zweimal genannt.",
      adminPassword: "admin123",
    };

    this.init();
  }

  init() {
    this.loadConfig();
    this.bindEvents();
    this.setupBeforeUnload();
    this.showStartScreen();
  }

  loadConfig() {
    const savedConfig = localStorage.getItem("quizConfig");
    if (savedConfig) {
      try {
        const loadedConfig = JSON.parse(savedConfig);
        // Check version compatibility
        if (!loadedConfig.version || loadedConfig.version !== this.defaultConfig.version) {
            alert(`Die gespeicherte Konfiguration ist veraltet (Version: ${loadedConfig.version || 'unbekannt'}, benötigt: ${this.defaultConfig.version}). Die Konfiguration wird zurückgesetzt.`);
            this.deleteConfig();
            this.config = { ...this.defaultConfig };
        } else {
            this.config = loadedConfig;
        }
      } catch (e) {
        console.error("Error loading config:", e);
        this.config = { ...this.defaultConfig };
      }
    } else {
      this.config = { ...this.defaultConfig };
    }

    // Always reset quiz state on page load
    this.resetQuizState();
  }

  saveConfig() {
    localStorage.setItem("quizConfig", JSON.stringify(this.config));
  }

  deleteConfig() {
    localStorage.removeItem("quizConfig");
  }

  resetQuizState() {
    this.currentQuestionIndex = 0;
    this.wrongAnswerCount = 0;
    this.isQuizActive = false;
  }

  bindEvents() {
    // Start screen
    document
      .getElementById("startQuizBtn")
      .addEventListener("click", () => this.startQuiz());
    document
      .getElementById("adminBtn")
      .addEventListener("click", () => this.showPasswordModal());

    // Quiz screen
    document
      .getElementById("submitBtn")
      .addEventListener("click", () => this.submitAnswer());
    document
      .getElementById("tryAgainBtn")
      .addEventListener("click", () => this.tryAgain());
    // Remove nextBtn event listener - handled dynamically

    // Admin screen
    document
      .getElementById("backToQuizBtn")
      .addEventListener("click", () => this.showStartScreen());
    document
      .getElementById("saveConfigBtn")
      .addEventListener("click", () => this.saveAdminConfig());
    document
      .getElementById("resetConfigBtn")
      .addEventListener("click", () => this.resetConfig());

    // Password modal
    document
      .getElementById("passwordSubmit")
      .addEventListener("click", () => this.checkPassword());
    document
      .getElementById("passwordCancel")
      .addEventListener("click", () => this.hidePasswordModal());
    document
      .getElementById("passwordInput")
      .addEventListener("keypress", (e) => {
        if (e.key === "Enter") this.checkPassword();
      });

    // Answer input
    document.getElementById("answerInput").addEventListener("keypress", (e) => {
      if (e.key === "Enter") this.submitAnswer();
    });
  }

  resetConfig() {
    if (
      confirm(
        "Sind Sie sicher, dass Sie die Konfiguration auf die Standardwerte zurücksetzen möchten? Alle Änderungen gehen verloren."
      )
    ) {
      this.config = { ...this.defaultConfig };
      this.deleteConfig();
      this.loadAdminInterface();
      alert("Konfiguration wurde zurückgesetzt!");
      this.resetQuizState();
    }
  }

  setupBeforeUnload() {
    window.addEventListener("beforeunload", (e) => {
      if (this.isQuizActive) {
        e.preventDefault();
      }
    });
  }

  showScreen(screenId) {
    document
      .querySelectorAll(".screen")
      .forEach((screen) => screen.classList.add("hidden"));
    document.getElementById(screenId).classList.remove("hidden");
  }

  showStartScreen() {
    this.showScreen("startScreen");
    this.isQuizActive = false;
  }

  startQuiz() {
    this.isQuizActive = true;
    this.showScreen("quizScreen");
    this.displayQuestion();
    this.updateUI();
  }

  submitAnswer() {
    const question = this.config.questions[this.currentQuestionIndex];
    let answer;

    if (question.type === "multiple") {
      const selectedOption = document.querySelector('input[name="answer"]:checked');
      if (!selectedOption) {
        this.showFeedback("Bitte wählen Sie eine Antwort aus.", "error");
        return;
      }
      answer = parseInt(selectedOption.value);
    } else {
      const input = document.getElementById("answerInput");
      if (!input) {
        this.showFeedback("Eingabefeld nicht gefunden.", "error");
        return;
      }
      answer = input.value.trim();
    }

    if (question.type !== "multiple" && !answer) {
      this.showFeedback("Bitte geben Sie eine Antwort ein.", "error");
      return;
    }

    const isCorrect = this.validateAnswer(answer, question);

    if (isCorrect) {
      this.showFeedback(question.successMessage, "success");
      this.hideButtons();
      if (question.type === "multiple") {
        document.querySelectorAll('input[name="answer"]').forEach(input => input.disabled = true);
      } else {
        document.getElementById("answerInput").disabled = true;
      }

      if (this.currentQuestionIndex < this.config.questions.length - 1) {
        document.getElementById("nextBtn").classList.remove("hidden");
      } else {
        // Quiz completed - show completion immediately
        document.getElementById("nextBtn").innerHTML = "Schatztruhe öffnen";
        document.getElementById("nextBtn").classList.remove("hidden");
        document.getElementById("nextBtn").onclick = () => this.completeQuiz();
      }
    } else {
      this.wrongAnswerCount++;
      this.updateUI();
      this.showFeedback(question.errorMessage, "error");
      this.hideButtons();
      if (question.type === "multiple") {
        document.querySelectorAll('input[name="answer"]').forEach(input => input.disabled = true);
      } else {
        document.getElementById("answerInput").disabled = true;
      }
      document.getElementById("tryAgainBtn").classList.remove("hidden");
    }
  }

  tryAgain() {
    const question = this.config.questions[this.currentQuestionIndex];

    if (question.type === "multiple") {
      document.querySelectorAll('input[name="answer"]').forEach(input => {
        input.checked = false;
        input.disabled = false;
      });
    } else {
      const input = document.getElementById("answerInput");
      input.value = "";
      input.disabled = false;
    }

    // Reset all button states
    this.hideButtons();
    document.getElementById("submitBtn").classList.remove("hidden");

    // Hide feedback
    document.getElementById("feedback").classList.add("hidden");

    // Reset next button text and onclick in case it was the last question
    const nextBtn = document.getElementById("nextBtn");
    nextBtn.innerHTML = "Nächste Frage";
    nextBtn.onclick = () => this.nextQuestion();
  }

  displayQuestion() {
    const question = this.config.questions[this.currentQuestionIndex];
    document.getElementById("questionText").textContent = question.question;
    document.getElementById("currentQuestion").textContent =
      this.currentQuestionIndex + 1;
    document.getElementById("totalQuestions").textContent =
      this.config.questions.length;

    // Setup input field
    const inputContainer = document.querySelector(".input-container");

    if (question.type === "multiple") {
      // Create multiple choice options
      inputContainer.innerHTML = `
        <div id="multipleChoice">
          ${question.choices.map((choice, index) => `
           <label class="choice-option">
              <input type="radio" name="answer" value="${index}">
              <span>${choice}</span>
            </label>
          `).join('')}
        </div>
      `;
    } else {
      inputContainer.innerHTML = '<input type="text" id="answerInput" placeholder="Ihre Antwort eingeben...">';

      const input = document.getElementById("answerInput");
      input.value = "";
      input.disabled = false;

      if (question.type === "number" || question.type === "range") {
        input.type = "text";
        input.setAttribute("inputmode", "decimal");
      } else {
        input.type = "text";
        input.setAttribute("inputmode", "text");
      }
    }

    // Reset UI state completely
    this.hideButtons();
    document.getElementById("submitBtn").classList.remove("hidden");
    document.getElementById("feedback").classList.add("hidden");

    // Ensure next button is in default state
    const nextBtn = document.getElementById("nextBtn");
    nextBtn.innerHTML = "Nächste Frage";
    nextBtn.onclick = () => this.nextQuestion();

    window.scrollTo(0, 0);
  }

  validateAnswer(answer, question) {
    switch (question.type) {
      case "multiple":
        return answer === question.correctAnswer;
      case "string":
        const stringResult = question.validAnswers.some(
          (valid) => valid.toLowerCase() === answer.toLowerCase()
        );
        return stringResult;
      case "number":
        const numAnswer = parseFloat(answer.replace(",", "."));
        if (isNaN(numAnswer)) return false;

        const numberResult = question.validAnswers.some((valid) => {
          return Math.abs(valid - numAnswer) < 0.001;
        });
        return numberResult;

      case "range":
        const rangeAnswer = parseFloat(answer.replace(",", "."));
        if (isNaN(rangeAnswer)) return false;
        const rangeResult =
          rangeAnswer >= question.range.min &&
          rangeAnswer <= question.range.max;
        return rangeResult;
      default:
        console.log("Unknown question type");
        return false;
    }
  }

  nextQuestion() {
    this.currentQuestionIndex++;
    this.displayQuestion();
    this.updateUI();
  }

  completeQuiz() {
    this.isQuizActive = false;
    this.showScreen("finalScreen");

    document.getElementById("finalMessage").innerHTML =
      this.config.congratulationsMessage.replace(/\n/g, "<br>");
    document.getElementById("finalWrongCount").textContent =
      this.wrongAnswerCount;

    this.resetQuizState();
  }

  restartQuiz() {
    this.currentQuestionIndex = 0;
    this.wrongAnswerCount = 0;
    this.resetQuizState();
    this.showStartScreen();
  }

  updateUI() {
    document.getElementById("wrongCount").textContent = this.wrongAnswerCount;
  }

  hideButtons() {
    document.getElementById("submitBtn").classList.add("hidden");
    document.getElementById("tryAgainBtn").classList.add("hidden");
    document.getElementById("nextBtn").classList.add("hidden");
  }

  showFeedback(message, type) {
    const feedback = document.getElementById("feedback");
    feedback.innerHTML = message.replace(/\n/g, "<br>");
    feedback.className = `feedback ${type}`;
    feedback.classList.remove("hidden");
  }

  // Admin functionality
  showPasswordModal() {
    document.getElementById("passwordModal").classList.remove("hidden");
    document.getElementById("passwordInput").focus();
  }

  hidePasswordModal() {
    document.getElementById("passwordModal").classList.add("hidden");
    document.getElementById("passwordInput").value = "";
  }

  checkPassword() {
    const password = document.getElementById("passwordInput").value;
    if (password === this.config.adminPassword) {
      this.hidePasswordModal();
      this.showAdminScreen();
    } else {
      alert("Falsches Passwort!");
      document.getElementById("passwordInput").value = "";
    }
  }

  showAdminScreen() {
    this.showScreen("adminScreen");
    this.loadAdminInterface();
  }

  loadAdminInterface() {
    // Load congratulations message
    document.getElementById("congratsMessage").value =
      this.config.congratulationsMessage;

    // Load questions
    const container = document.getElementById("questionsContainer");
    container.innerHTML = "";

    this.config.questions.forEach((question, index) => {
      const questionDiv = this.createQuestionEditor(question, index);
      container.appendChild(questionDiv);

      // Load answers AFTER the element is added to DOM
      this.loadAnswers(index, question);
    });
  }

  createQuestionEditor(question, index) {
    const div = document.createElement("div");
    div.className = "question-editor";

    div.innerHTML = `
            <h4>Frage ${index + 1}</h4>
            <div class="form-group">
                <label>Fragetext:</label>
                <textarea id="question-${index}" rows="4">${
      question.question
    }</textarea>
            </div>
            <div class="form-group">
                <label>Typ:</label>
                <select id="type-${index}">
                    <option value="string" ${
                      question.type === "string" ? "selected" : ""
                    }>Text</option>
                    <option value="number" ${
                      question.type === "number" ? "selected" : ""
                    }>Zahl</option>
                    <option value="range" ${
                      question.type === "range" ? "selected" : ""
                    }>Bereich</option>
                    <option value="multiple" ${
                      question.type === "multiple" ? "selected" : ""
                    }>Multiple Choice</option>
                </select>
            </div>
            <div class="form-group answers-group" id="answers-${index}">
                <label>${question.type === 'multiple' ? 'Antwortmöglichkeiten:' : 'Gültige Antworten:'}</label>
                <div class="answers-list" id="answers-list-${index}"></div>
                <button type="button" class="btn add-answer-btn" onclick="quiz.addAnswer(${index})">Antwort hinzufügen</button>
                ${question.type === 'multiple' ? `
                <div class="form-group" style="margin-top: 15px;">
                    <label>Richtige Antwort (Index, beginnt bei 0):</label>
                    <input type="number" id="correct-answer-${index}" value="${question.correctAnswer || 0}" min="0">
                </div>
                ` : ''}
            </div>
            <div class="form-group range-group" id="range-${index}" style="display: ${
      question.type === "range" ? "block" : "none"
    }">
                <label>Bereich:</label>
                <input type="number" step="0.01" placeholder="Min" id="range-min-${index}" value="${
      question.range ? question.range.min : ""
    }">
                <input type="number" step="0.01" placeholder="Max" id="range-max-${index}" value="${
      question.range ? question.range.max : ""
    }">
            </div>
            <div class="form-group">
                <label>Erfolg-Nachricht:</label>
                <textarea id="success-${index}" rows="2">${
      question.successMessage
    }</textarea>
            </div>
            <div class="form-group">
                <label>Fehler-Nachricht:</label>
                <textarea id="error-${index}" rows="2">${
      question.errorMessage
    }</textarea>
            </div>
        `;

    // Add event listener for type change
    setTimeout(() => {
      const typeSelect = div.querySelector(`#type-${index}`);
      if (typeSelect) {
            typeSelect.addEventListener("change", () => {
            const answersGroup = div.querySelector(`#answers-${index}`);
            const rangeGroup = div.querySelector(`#range-${index}`);
            const label = answersGroup.querySelector('label');
            
            // Remove existing correct answer input if it exists
            const existingCorrectAnswer = answersGroup.querySelector(`#correct-answer-${index}`);
            if (existingCorrectAnswer) {
                existingCorrectAnswer.parentElement.remove();
            }

            if (typeSelect.value === "range") {
                answersGroup.style.display = "none";
                rangeGroup.style.display = "block";
            } else if (typeSelect.value === "multiple") {
                answersGroup.style.display = "block";
                rangeGroup.style.display = "none";
                label.textContent = "Antwortmöglichkeiten:";
                
                // Add correct answer input
                const correctAnswerHTML = `
                <div class="form-group" style="margin-top: 15px;">
                    <label>Richtige Antwort (Index, beginnt bei 0):</label>
                    <input type="number" id="correct-answer-${index}" value="0" min="0">
                </div>
                `;
                answersGroup.insertAdjacentHTML('beforeend', correctAnswerHTML);
            } else {
                answersGroup.style.display = "block";
                rangeGroup.style.display = "none";
                label.textContent = "Gültige Antworten:";
            }
            });
      }
    }, 0);

    return div;
  }

  loadAnswers(questionIndex, question) {
    const container = document.getElementById(`answers-list-${questionIndex}`);

    // Check if container exists before proceeding
    if (!container) {
      console.error(`Container answers-list-${questionIndex} not found`);
      return;
    }

    container.innerHTML = "";

    const answers = question.type === 'multiple' ? question.choices : question.validAnswers;
    if (answers && answers.length > 0) {
      answers.forEach((answer, answerIndex) => {
        this.createAnswerInput(questionIndex, answerIndex, answer);
      });
    } else {
      // Add at least one empty answer input for new questions
      this.createAnswerInput(questionIndex, 0, "");
    }
  }

  createAnswerInput(questionIndex, answerIndex, value = "") {
    const container = document.getElementById(`answers-list-${questionIndex}`);

    if (!container) {
      console.error(`Container answers-list-${questionIndex} not found`);
      return;
    }

    const div = document.createElement("div");
    div.className = "answer-item";
    div.setAttribute("data-answer-index", answerIndex);

    div.innerHTML = `
            <input type="text" value="${value}" placeholder="Gültige Antwort">
            <button type="button" class="btn btn-secondary" onclick="quiz.removeAnswer(${questionIndex}, this)">Entfernen</button>
        `;

    container.appendChild(div);
  }

  addAnswer(questionIndex) {
    const container = document.getElementById(`answers-list-${questionIndex}`);
    if (!container) {
      console.error(`Container answers-list-${questionIndex} not found`);
      return;
    }

    const answerIndex = container.children.length;
    this.createAnswerInput(questionIndex, answerIndex);
  }

  removeAnswer(questionIndex, buttonElement) {
    const container = document.getElementById(`answers-list-${questionIndex}`);
    if (!container) {
      console.error(`Container answers-list-${questionIndex} not found`);
      return;
    }

    const answerItem = buttonElement.parentElement;
    if (container.children.length > 1) {
      container.removeChild(answerItem);
    } else {
      // Don't remove the last answer, just clear it
      const input = answerItem.querySelector("input");
      input.value = "";
    }
  }

  saveAdminConfig() {
    try {
      // Save congratulations message
      this.config.congratulationsMessage =
        document.getElementById("congratsMessage").value;

      // Save questions
      this.config.questions.forEach((question, index) => {
        question.question = document.getElementById(`question-${index}`).value;
        question.type = document.getElementById(`type-${index}`).value;
        question.successMessage = document.getElementById(
          `success-${index}`
        ).value;
        question.errorMessage = document.getElementById(`error-${index}`).value;

        if (question.type === "range") {
          const minValue = document.getElementById(`range-min-${index}`).value;
          const maxValue = document.getElementById(`range-max-${index}`).value;

          question.range = {
            min: parseFloat(minValue) || 0,
            max: parseFloat(maxValue) || 0,
          };
          delete question.validAnswers;
          delete question.choices;
          delete question.correctAnswer;
        } else if (question.type === "multiple") {
          const answerInputs = document.querySelectorAll(
            `#answers-list-${index} input`
          );
          question.choices = Array.from(answerInputs)
            .map((input) => input.value.trim())
           .filter(value => value !== "");
          
          const correctAnswerInput = document.getElementById(`correct-answer-${index}`);
          question.correctAnswer = parseInt(correctAnswerInput.value) || 0;
          
          delete question.validAnswers;
          delete question.range;
        } else {
          const answerInputs = document.querySelectorAll(
            `#answers-list-${index} input`
          );
          question.validAnswers = Array.from(answerInputs)
            .map((input) => {
              const value = input.value.trim();
              if (!value) return null;

              return question.type === "number"
                ? parseFloat(value.replace(",", "."))
                : value;
            })
            .filter(
              (value) =>
                value !== null &&
                value !== "" &&
                (question.type !== "number" || !isNaN(value))
            );

          delete question.range;
          delete question.choices;
          delete question.correctAnswer;
        }
      });

      this.saveConfig();
      alert("Konfiguration gespeichert!");

      // Reset any ongoing quiz
      this.resetQuizState();
    } catch (error) {
      console.error("Error saving config:", error);
      alert("Fehler beim Speichern der Konfiguration!");
    }
  }
}

// Initialize the quiz when the page loads
let quiz;
document.addEventListener("DOMContentLoaded", () => {
  quiz = new QuizApp();
});
