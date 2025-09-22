let questions = [];
let quizQuestions = [];
let userAnswers = [];
let currentQuestion = 0;
let score = 0;

async function startQuiz() {
    const count = parseInt(document.getElementById("questionCount").value);
    const res = await fetch("chem.json");
    questions = await res.json();
    quizQuestions = shuffle(questions).slice(0, count);
    currentQuestion = 0;
    score = 0;
    userAnswers = [];
    document.getElementById("setup").style.display = "none";
    document.getElementById("quiz").style.display = "block";
    showQuestion();
}

function showQuestion() {
    const q = quizQuestions[currentQuestion];
    document.getElementById("questionText").textContent = q.question;
    document.getElementById("questionCategory").textContent = `Category: ${q.category}`;
    document.getElementById("choices").innerHTML = "";
    document.getElementById("progress").textContent = `Question ${currentQuestion + 1} of ${quizQuestions.length}`;
    q.choices.forEach(choice => {
        const li = document.createElement("li");
        li.innerHTML = `<label><input type="radio" name="choice" value="${choice}"> ${choice}</label>`;
        document.getElementById("choices").appendChild(li);
    });
}

function nextQuestion() {
    const selected = document.querySelector("input[name='choice']:checked");
    if (!selected) return alert("Please select an answer!");

    const current = quizQuestions[currentQuestion];
    userAnswers.push({
        question: current.question,
        selected: selected.value,
        correct: current.answer,
        category: current.category
    });

    if (selected.value === current.answer) score++;
    currentQuestion++;

    if (currentQuestion < quizQuestions.length) {
        showQuestion();
    } else {
        endQuiz();
    }
}

function endQuiz() {
    document.getElementById("quiz").style.display = "none";
    document.getElementById("result").style.display = "block";
    document.getElementById("scoreDisplay").textContent = `${score}/${quizQuestions.length}`;

    const review = document.getElementById("review");
    review.innerHTML = "<h3>Answer Review:</h3>";
    userAnswers.forEach((entry, index) => {
        const isCorrect = entry.selected === entry.correct;
        review.innerHTML += `
      <div style="margin-bottom:10px;">
        <strong>Q${index + 1} (${entry.category}):</strong> ${entry.question}<br>
        <span style="color:${isCorrect ? 'lightgreen' : 'salmon'};">
          Your answer: ${entry.selected} ${isCorrect ? '✓' : `✗ (Correct: ${entry.correct})`}
        </span>
      </div>
    `;
    });
}

function saveScore() {
    const name = document.getElementById("playerName").value.trim() || "Anonymous";
    const leaderboard = JSON.parse(localStorage.getItem("leaderboard") || "[]");
    leaderboard.push({ name, score });
    leaderboard.sort((a, b) => b.score - a.score);
    localStorage.setItem("leaderboard", JSON.stringify(leaderboard));
    showLeaderboard();
}

function showLeaderboard() {
    document.getElementById("result").style.display = "none";
    document.getElementById("leaderboard").style.display = "block";
    const leaderboard = JSON.parse(localStorage.getItem("leaderboard") || "[]");
    const list = document.getElementById("leaderboardList");
    list.innerHTML = "";
    leaderboard.forEach((entry, index) => {
        const li = document.createElement("li");
        li.textContent = `${index + 1}. ${entry.name} — ${entry.score}`;
        list.appendChild(li);
    });
}

function clearLeaderboard() {
    localStorage.removeItem("leaderboard");
    showLeaderboard();
}

function resetGame() {
    currentQuestion = 0;
    score = 0;
    userAnswers = [];
    document.getElementById("leaderboard").style.display = "none";
    document.getElementById("setup").style.display = "block";
    document.getElementById("review").innerHTML = "";
}

function shuffle(array) {
    return array.sort(() => Math.random() - 0.5);
}
