
// =====================================
// ROBOT PLANET - THE AI ADVENTURE
// Created by Pravanjana
// =====================================

const $ = (id) => document.getElementById(id);

let points = 0;
let missionsDone = 0;
let soundEnabled = true;
let currentQuestion = 0;
let quizPoints = 0;
let answered = false;

// ---------- ROBOT SPEAKING ----------

function speak(text) {
  if (!soundEnabled || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = "en-US";
  voice.rate = 0.9;
  voice.pitch = 1.15;
  window.speechSynthesis.speak(voice);
}

function robotTalk(title, message) {
  $("robotTitle").textContent = title;
  $("robotMessage").textContent = message;
  speak(message);
}

$("soundToggle").addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  $("soundToggle").textContent = soundEnabled ? "🔊 Sound On" : "🔇 Sound Off";
  if (!soundEnabled && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
});

$("meetRobot").addEventListener("click", () => {
  robotTalk(
    "Nice to meet you, Explorer!",
    "Hello! I am Robo, your robot friend. Welcome to Robot Planet. Let's explore, learn and have fun together!"
  );
});

$("speakMessage").addEventListener("click", () => {
  speak($("robotMessage").textContent);
});

// ---------- SCORE SYSTEM ----------

function updateStats() {
  $("heroPoints").textContent = String(points).padStart(3, "0");
  $("heroMissions").textContent = String(missionsDone).padStart(2, "0");
  $("heroLevel").textContent = String(Math.floor(points / 100) + 1).padStart(2, "0");
}

function addPoints(amount) {
  points += amount;
  updateStats();
}

// ---------- PLANET EXPLORATION ----------

const planetStories = {
  "Volcano Planet": "Welcome to Volcano Planet! Did you know that robots can explore dangerous places and help scientists collect information?",
  "Galaxy City": "Welcome to Galaxy City! Space robots help scientists explore distant planets and study the universe.",
  "Eco Planet": "Welcome to Eco Planet! Robots can help monitor forests, clean oceans and protect our beautiful Earth.",
  "Future City": "Welcome to Future City! Imagine smart traffic lights, helpful robots and intelligent homes working together!"
};

document.querySelectorAll(".explore-btn").forEach(button => {
  button.addEventListener("click", () => {
    const place = button.dataset.place;
    robotTalk(place, planetStories[place]);
    addPoints(5);
  });
});

// ---------- MISSION CONTROL ----------

const detectiveQuestions = [
  {
    q: "What does AI stand for?",
    a: ["Artificial Intelligence", "Automatic Internet", "Amazing Ideas"],
    correct: 0
  },
  {
    q: "Which machine can follow programmed instructions?",
    a: ["Robot", "Tree", "Stone"],
    correct: 0
  },
  {
    q: "Which is an example of AI?",
    a: ["Voice assistant", "Pencil", "Notebook"],
    correct: 0
  }
];

function showMission(message, emoji = "🚀") {
  $("missionResult").innerHTML = `
    <span class="result-emoji">${emoji}</span>
    <h3>Mission Control</h3>
    <p>${message}</p>
  `;
}

function startDetective() {
  let index = 0;
  let correctAnswers = 0;

  function render() {
    if (index >= detectiveQuestions.length) {
      const earned = correctAnswers * 10;
      addPoints(earned);
      missionsDone++;
      updateStats();
      showMission(
        `Mission complete! You answered ${correctAnswers} out of 3 correctly and earned ${earned} points. Great work, Explorer!`,
        "🏆"
      );
      robotTalk("Mission Completed!", "Amazing work, Explorer! You completed the AI Detective mission.");
      return;
    }

    const item = detectiveQuestions[index];
    $("missionResult").innerHTML = `
      <span class="result-emoji">🔍</span>
      <h3>AI Detective: ${index + 1} / 3</h3>
      <p>${item.q}</p>
      <div class="mission-answers">
        ${item.a.map((answer, i) =>
          `<button class="answer-option detective-answer" data-index="${i}">${answer}</button>`
        ).join("")}
      </div>
    `;

    document.querySelectorAll(".detective-answer").forEach(button => {
      button.addEventListener("click", () => {
        const chosen = Number(button.dataset.index);
        if (chosen === item.correct) {
          correctAnswers++;
          button.classList.add("correct");
        } else {
          button.classList.add("wrong");
        }
        document.querySelectorAll(".detective-answer").forEach(b => b.disabled = true);
        index++;
        const next = document.createElement("button");
        next.className = "primary-btn";
        next.textContent = index === 3 ? "Finish Mission" : "Next Question";
        next.style.marginTop = "18px";
        next.addEventListener("click", render);
        $("missionResult").appendChild(next);
      });
    });
  }

  render();
}

function startMemory() {
  const symbols = ["🚀", "🤖", "⭐", "🪐", "🚀", "🤖", "⭐", "🪐"];
  const shuffled = symbols.sort(() => Math.random() - 0.5);
  let first = null;
  let lock = false;
  let matched = 0;

  $("missionResult").innerHTML = `
    <span class="result-emoji">🧩</span>
    <h3>Memory Master</h3>
    <p>Find all matching pairs. Select two cards at a time!</p>
    <div class="memory-grid">
      ${shuffled.map((symbol, i) =>
        `<button class="memory-card" data-symbol="${symbol}" data-index="${i}">❔</button>`
      ).join("")}
    </div>
    <p id="memoryStatus">Matched: 0 / 4</p>
  `;

  document.querySelectorAll(".memory-card").forEach(card => {
    card.addEventListener("click", () => {
      if (lock || card.disabled || card === first) return;

      card.textContent = card.dataset.symbol;
      card.disabled = true;

      if (!first) {
        first = card;
        return;
      }

      if (first.dataset.symbol === card.dataset.symbol) {
        matched++;
        first = null;
        $("memoryStatus").textContent = `Matched: ${matched} / 4`;

        if (matched === 4) {
          addPoints(40);
          missionsDone++;
          updateStats();
          $("memoryStatus").textContent = "You won! +40 points! 🏆";
          robotTalk("Memory Master!", "Wonderful! You matched every pair. You are a memory champion!");
        }
      } else {
        lock = true;
        const previous = first;
        first = null;
        setTimeout(() => {
          previous.textContent = "❔";
          previous.disabled = false;
          card.textContent = "❔";
          card.disabled = false;
          lock = false;
        }, 800);
      }
    });
  });
}

const speedQuestions = [
  ["Which planet do we live on?", ["Earth", "Mars", "Venus"], 0],
  ["How many legs does a spider have?", ["Six", "Eight", "Ten"], 1],
  ["What gives Earth light during the day?", ["Moon", "Sun", "Stars"], 1],
  ["Which animal is known as the king of the jungle?", ["Lion", "Rabbit", "Deer"], 0],
  ["What do plants need to grow?", ["Plastic", "Sunlight", "Metal"], 1]
];

function startSpeed() {
  let index = 0;
  let score = 0;

  function render() {
    if (index >= speedQuestions.length) {
      addPoints(score * 10);
      missionsDone++;
      updateStats();
      showMission(`Speed Challenge complete! You got ${score} out of 5 correct and earned ${score * 10} points!`, "⚡");
      robotTalk("Speed Champion!", "Fantastic! You finished the Speed Challenge. Keep learning!");
      return;
    }

    const [question, options, correct] = speedQuestions[index];
    $("missionResult").innerHTML = `
      <span class="result-emoji">⚡</span>
      <h3>Speed Challenge ${index + 1} / 5</h3>
      <p>${question}</p>
      <div class="mission-answers">
        ${options.map((option, i) =>
          `<button class="answer-option speed-answer" data-index="${i}">${option}</button>`
        ).join("")}
      </div>
    `;

    document.querySelectorAll(".speed-answer").forEach(button => {
      button.addEventListener("click", () => {
        const selected = Number(button.dataset.index);
        if (selected === correct) {
          score++;
          button.classList.add("correct");
        } else {
          button.classList.add("wrong");
        }
        document.querySelectorAll(".speed-answer").forEach(b => b.disabled = true);
        index++;
        const next = document.createElement("button");
        next.className = "primary-btn";
        next.style.marginTop = "18px";
        next.textContent = index === 5 ? "Finish Challenge" : "Next";
        next.addEventListener("click", render);
        $("missionResult").appendChild(next);
      });
    });
  }

  render();
}

document.querySelectorAll(".mission-start").forEach(button => {
  button.addEventListener("click", () => {
    const mission = button.dataset.mission;
    if (mission === "detective") startDetective();
    if (mission === "memory") startMemory();
    if (mission === "speed") startSpeed();
  });
});

// ---------- 20 QUESTION QUIZ ----------

const questions = [
  { q: "What is the full form of AI?", a: ["Artificial Intelligence", "Automatic Internet", "Advanced Input", "Artificial Information"], c: 0 },
  { q: "Which one is a programming language?", a: ["Python", "Keyboard", "Monitor", "Mouse"], c: 0 },
  { q: "Which planet is called the Red Planet?", a: ["Earth", "Mars", "Jupiter", "Saturn"], c: 1 },
  { q: "What is the brain of a computer called?", a: ["CPU", "Speaker", "Printer", "Cable"], c: 0 },
  { q: "Which device is used to type?", a: ["Monitor", "Keyboard", "Speaker", "Camera"], c: 1 },
  { q: "What does a robot follow to perform tasks?", a: ["Instructions", "Dreams", "Songs", "Weather"], c: 0 },
  { q: "Which one is used to browse websites?", a: ["Browser", "Calculator", "Paint", "Camera"], c: 0 },
  { q: "Which language is popular in AI development?", a: ["Python", "HTML only", "CSS only", "None"], c: 0 },
  { q: "What is the nearest star to Earth?", a: ["Sirius", "Sun", "Polaris", "Vega"], c: 1 },
  { q: "Which part helps a robot detect its surroundings?", a: ["Sensor", "Chair", "Paper", "Bottle"], c: 0 },
  { q: "What does ML stand for?", a: ["Machine Learning", "Mega Link", "Main Logic", "Memory Line"], c: 0 },
  { q: "Which one is an input device?", a: ["Keyboard", "Monitor", "Projector", "Speaker"], c: 0 },
  { q: "Which gas do plants absorb?", a: ["Oxygen", "Carbon dioxide", "Helium", "Hydrogen"], c: 1 },
  { q: "What is used to store computer files?", a: ["Storage drive", "Microphone", "Speaker", "Webcam"], c: 0 },
  { q: "Which technology helps computers understand human language?", a: ["Natural Language Processing", "Painting", "Printing", "Charging"], c: 0 },
  { q: "Which is a renewable energy source?", a: ["Coal", "Petrol", "Solar energy", "Diesel"], c: 2 },
  { q: "What does HTML help create?", a: ["Web page structure", "Electricity", "Computer chips", "Music"], c: 0 },
  { q: "Which one is a web browser?", a: ["Chrome", "Python", "Java", "Windows folder"], c: 0 },
  { q: "What is the main purpose of a sensor?", a: ["Detect changes", "Print paper", "Play music", "Store books"], c: 0 },
  { q: "Which field combines computers and intelligent systems?", a: ["Artificial Intelligence", "Gardening", "Cooking", "Painting"], c: 0 }
];

function renderQuestion() {
  answered = false;
  const item = questions[currentQuestion];

  $("questionCount").textContent = `QUESTION ${String(currentQuestion + 1).padStart(2, "0")} / 20`;
  $("quizScore").textContent = `⭐ ${quizPoints} POINTS`;
  $("quizProgress").style.width = `${((currentQuestion + 1) / questions.length) * 100}%`;
  $("questionText").textContent = item.q;
  $("quizFeedback").textContent = "Choose the correct answer!";
  $("nextQuestion").disabled = true;
  $("nextQuestion").classList.remove("hidden");
  $("restartQuiz").classList.add("hidden");

  $("answerOptions").innerHTML = item.a.map((answer, i) =>
    `<button class="answer-option quiz-answer" data-index="${i}">${answer}</button>`
  ).join("");

  document.querySelectorAll(".quiz-answer").forEach(button => {
    button.addEventListener("click", () => {
      if (answered) return;
      answered = true;
      const selected = Number(button.dataset.index);

      document.querySelectorAll(".quiz-answer").forEach((option, i) => {
        option.disabled = true;
        if (i === item.c) option.classList.add("correct");
      });

      if (selected === item.c) {
        quizPoints += 10;
        $("quizFeedback").textContent = "🎉 Correct answer! You earned 10 points!";
        speak("Correct answer! Well done!");
      } else {
        button.classList.add("wrong");
        $("quizFeedback").textContent = `Not quite! The correct answer is ${item.a[item.c]}.`;
      }

      $("quizScore").textContent = `⭐ ${quizPoints} POINTS`;
      $("nextQuestion").disabled = false;
    });
  });
}

$("nextQuestion").addEventListener("click", () => {
  if (!answered) return;

  currentQuestion++;

  if (currentQuestion >= questions.length) {
    finishQuiz();
  } else {
    renderQuestion();
  }
});

function finishQuiz() {
  addPoints(quizPoints);
  missionsDone++;
  updateStats();

  $("questionCount").textContent = "QUIZ COMPLETED";
  $("questionText").textContent = `You scored ${quizPoints} out of 200 points!`;
  $("answerOptions").innerHTML = `<div class="quiz-finish">🏆<br>AMAZING WORK, EXPLORER!</div>`;
  $("quizFeedback").textContent = quizPoints >= 150
    ? "You are a Robot Planet Champion!"
    : "Keep practising. You can do even better!";
  $("nextQuestion").classList.add("hidden");
  $("restartQuiz").classList.remove("hidden");
  $("quizProgress").style.width = "100%";
  robotTalk("Quiz Completed!", `You scored ${quizPoints} points. Thank you for playing, Explorer!`);
}

$("restartQuiz").addEventListener("click", () => {
  currentQuestion = 0;
  quizPoints = 0;
  renderQuestion();
});

renderQuestion();

// ---------- BUILD YOUR OWN ROBOT ----------

let selectedColor = "#36d9ff";

document.querySelectorAll(".color-dot").forEach(button => {
  button.addEventListener("click", () => {
    selectedColor = button.dataset.color;
    $("customRobot").style.setProperty("--robot-color", selectedColor);

    document.querySelectorAll(".color-dot").forEach(dot => dot.classList.remove("selected"));
    button.classList.add("selected");
  });
});

$("createRobot").addEventListener("click", () => {
  const name = $("robotName").value.trim() || "ROBO FRIEND";
  const power = $("robotPower").value;

  $("previewName").textContent = name.toUpperCase();
  $("builderFeedback").textContent = `${name} is ready with ${power}!`;
  addPoints(10);

  robotTalk(
    `Meet ${name}!`,
    `Hello! I am ${name}. My special power is ${power}. I am ready for adventure!`
  );
});

// ---------- ROBO CHAT ZONE ----------

function getBotReply(message) {
  const text = message.toLowerCase();

  if (text.includes("hello") || text.includes("hi") || text.includes("hey")) {
    return "Hello, Explorer! 👋 I am Robo. What would you like to discover today?";
  }

  if (text.includes("your name") || text.includes("who are you")) {
    return "I am Robo R-01, your friendly robot guide from Robot Planet!";
  }

  if (text.includes("ai") || text.includes("artificial intelligence")) {
    return "AI means Artificial Intelligence. It helps computers perform tasks that normally need human-like intelligence, such as understanding language and recognizing images.";
  }

  if (text.includes("robot")) {
    return "A robot is a machine that can perform tasks using instructions, sensors and programmed systems. Some robots can even learn from data!";
  }

  if (text.includes("space") || text.includes("planet")) {
    return "Space is full of amazing planets, stars and galaxies. Scientists use special robots and spacecraft to explore places far away!";
  }

  if (text.includes("joke") || text.includes("funny")) {
    return "Why did the robot go on holiday? Because it needed to recharge its batteries! 😂";
  }

  if (text.includes("python")) {
    return "Python is a beginner-friendly programming language. It is widely used in AI, data science, automation and web development.";
  }

  if (text.includes("thank")) {
    return "You are welcome, Explorer! Keep learning and keep shining! ⭐";
  }

  if (text.includes("creator") || text.includes("pravanjana")) {
    return "This Robot Planet adventure was created by Pravanjana. A creative explorer who loves technology!";
  }

  if (text.includes("bye")) {
    return "Goodbye, Explorer! Your next adventure is waiting. See you again! 🚀";
  }

  if (text.includes("help")) {
    return "I can tell you about AI, robots, Python, space, science and fun facts. Try asking me one of these!";
  }

  return "That is an interesting question! I am still learning. Try asking me about AI, robots, Python, space or science. 🤖";
}

function addChatMessage(message, type) {
  const bubble = document.createElement("div");
  bubble.className = `chat-bubble ${type}-bubble`;
  bubble.textContent = message;
  $("chatMessages").appendChild(bubble);
  $("chatMessages").scrollTop = $("chatMessages").scrollHeight;
}

function sendChat(message) {
  const cleanMessage = message.trim();
  if (!cleanMessage) return;

  addChatMessage(cleanMessage, "user");
  const reply = getBotReply(cleanMessage);

  setTimeout(() => {
    addChatMessage(reply, "bot");
    speak(reply);
  }, 450);
}

$("chatForm").addEventListener("submit", event => {
  event.preventDefault();
  const message = $("chatInput").value;
  $("chatInput").value = "";
  sendChat(message);
});

document.querySelectorAll(".quick-questions button").forEach(button => {
  button.addEventListener("click", () => sendChat(button.dataset.question));
});

// ---------- VOICE INPUT ----------

$("voiceInput").addEventListener("click", () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    addChatMessage("Voice input is not supported in this browser. Please type your message instead.", "bot");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.onresult = event => {
    const spokenText = event.results[0][0].transcript;
    $("chatInput").value = spokenText;
    sendChat(spokenText);
    $("chatInput").value = "";
  };
  recognition.onerror = () => {
    addChatMessage("I could not hear that clearly. Please try again or type your message.", "bot");
  };
  recognition.start();
});

// ---------- STARTUP MESSAGE ----------

window.addEventListener("load", () => {
  setTimeout(() => {
    robotTalk(
      "Welcome to Robot Planet!",
      "Hello Pravanjana! I am Robo. Your adventure starts now. Explore planets, complete missions and build your own robot. Let's go!"
    );
  }, 1000);
});

// =====================================
// EXTRA FEATURE: ROBOT TEACHER EXPLANATION
// =====================================

const extraReasons = {
  "What does AI stand for?":
    "AI means Artificial Intelligence. It helps computers perform intelligent tasks.",
  "Which machine can follow programmed instructions?":
    "A robot follows programmed instructions to perform tasks.",
  "Which is an example of AI?":
    "A voice assistant uses AI to understand and respond to human speech.",
  "Which planet do we live on?":
    "Earth is the planet where humans, animals and plants live.",
  "How many legs does a spider have?":
    "A spider has eight legs.",
  "What gives Earth light during the day?":
    "The Sun is our main natural source of light during the day.",
  "Which animal is known as the king of the jungle?":
    "The lion is commonly known as the king of the jungle.",
  "What do plants need to grow?":
    "Sunlight helps plants make their food through photosynthesis.",
  "What is the full form of AI?":
    "AI stands for Artificial Intelligence.",
  "Which one is a programming language?":
    "Python is a programming language used to write computer programs.",
  "Which planet is called the Red Planet?":
    "Mars looks reddish because of iron-rich dust on its surface.",
  "What is the brain of a computer called?":
    "The CPU processes instructions and controls computer operations.",
  "Which device is used to type?":
    "A keyboard is used to enter letters, numbers and commands.",
  "What does a robot follow to perform tasks?":
    "Robots follow instructions given through their programs.",
  "Which one is used to browse websites?":
    "A browser helps us open and view websites.",
  "Which language is popular in AI development?":
    "Python is widely used in AI because it has many useful libraries.",
  "What is the nearest star to Earth?":
    "The Sun is the nearest star to Earth.",
  "Which part helps a robot detect its surroundings?":
    "Sensors help robots detect objects and changes around them.",
  "What does ML stand for?":
    "ML means Machine Learning, a part of Artificial Intelligence.",
  "Which one is an input device?":
    "A keyboard sends information into a computer.",
  "Which gas do plants absorb?":
    "Plants absorb carbon dioxide during photosynthesis.",
  "What is used to store computer files?":
    "A storage drive saves files and data.",
  "Which technology helps computers understand human language?":
    "Natural Language Processing helps computers understand human language.",
  "Which is a renewable energy source?":
    "Solar energy comes from sunlight and is naturally renewable.",
  "What does HTML help create?":
    "HTML provides the structure and content of web pages.",
  "Which one is a web browser?":
    "Chrome is a browser used to access websites.",
  "What is the main purpose of a sensor?":
    "A sensor detects changes in the surroundings."
};

document.addEventListener("click", function(event) {
  const button = event.target.closest(
    ".detective-answer, .speed-answer, .quiz-answer"
  );

  if (!button) return;

  setTimeout(() => {
    let item;
    let selected;
    let correctAnswer;
    let isCorrect;

    if (button.classList.contains("detective-answer")) {
      const q = $("missionResult").querySelector("p").textContent;
      item = detectiveQuestions.find(x => x.q === q);
      if (!item) return;

      selected = item.a[Number(button.dataset.index)];
      correctAnswer = item.a[item.correct];
      isCorrect = selected === correctAnswer;

    } else if (button.classList.contains("speed-answer")) {
      const q = $("missionResult").querySelector("p").textContent;
      item = speedQuestions.find(x => x[0] === q);
      if (!item) return;

      selected = item[1][Number(button.dataset.index)];
      correctAnswer = item[1][item[2]];
      isCorrect = selected === correctAnswer;

    } else {
      item = questions[currentQuestion];
      selected = item.a[Number(button.dataset.index)];
      correctAnswer = item.a[item.c];
      isCorrect = selected === correctAnswer;
    }

    const reason = extraReasons[item.q] || extraReasons[item[0]] ||
      "This is the correct answer for the question.";

    let voiceMessage;
    let tamilMessage;

    if (isCorrect) {
      voiceMessage =
        `Excellent! Your answer is correct. ${reason}`;
      tamilMessage =
        `🎉 சரியான பதில்! ${correctAnswer}. விளக்கம்: ${reason}`;
    } else {
      voiceMessage =
        `Oops! That is incorrect. The correct answer is ${correctAnswer}. ${reason}`;
      tamilMessage =
        `❌ தவறான பதில். சரியான பதில்: ${correctAnswer}. விளக்கம்: ${reason}`;
    }

    robotTalk(
      isCorrect ? "Correct Answer! 🌟" : "Let's Learn! 🤖",
      voiceMessage
    );

    if (button.classList.contains("quiz-answer")) {
      $("quizFeedback").textContent += " | " + tamilMessage;
    } else {
      const explanation = document.createElement("p");
      explanation.textContent = tamilMessage;
      explanation.style.color = "#52e4a3";
      explanation.style.marginTop = "15px";
      $("missionResult").appendChild(explanation);
    }

  }, 50);
});
