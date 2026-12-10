document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // 1. DASHBOARD NAVIGATION (Show/Hide Views)
  // ==========================================
  const dashboardView = document.getElementById("dashboard-view");
  const cards = document.querySelectorAll(".card");
  const featureViews = document.querySelectorAll(".feature-view");
  const backBtns = document.querySelectorAll(".back-btn");

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      const targetFeature = card.getAttribute("data-feature");
      dashboardView.classList.remove("active");
      const featureElem = document.getElementById(`feature-${targetFeature}`);
      if (featureElem) featureElem.classList.add("active");
    });
  });

  backBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      featureViews.forEach((view) => view.classList.remove("active"));
      dashboardView.classList.add("active");
    });
  });

  // ==========================================
  // 2. THEME SWITCH (Light / Dark)
  // ==========================================
  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  const savedTheme = localStorage.getItem("theme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);

  themeToggleBtn.addEventListener("click", () => {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    const newTheme = currentTheme === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
  });

  // ==========================================
  // 3. DATE & TIME & DYNAMIC BACKGROUND
  // ==========================================
  const timeElem = document.getElementById("clock-time");
  const dateElem = document.getElementById("clock-date");
  const bgContainer = document.getElementById("bg-container");

  function updateClockAndBg() {
    const now = new Date();

    // Update Clock
    timeElem.textContent = now.toLocaleTimeString();
    dateElem.textContent = now.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    // Dynamic Background by Hour
    const hour = now.getHours();
    bgContainer.className = ""; // clear previous
    if (hour >= 5 && hour < 12) bgContainer.classList.add("bg-morning");
    else if (hour >= 12 && hour < 17) bgContainer.classList.add("bg-afternoon");
    else if (hour >= 17 && hour < 21) bgContainer.classList.add("bg-evening");
    else bgContainer.classList.add("bg-night");
  }

  updateClockAndBg();
  setInterval(updateClockAndBg, 1000);

  // ==========================================
  // 4. WEATHER WIDGET (Fetch API)
  // ==========================================
  const weatherTemp = document.getElementById("weather-temp");
  const weatherDesc = document.getElementById("weather-desc");

  function fetchWeather() {
    // Open-Meteo API using default coordinates (London)
    fetch("[link removed]")
      .then((res) => res.json())
      .then((data) => {
        const temp = data.current_weather.temperature;
        weatherTemp.textContent = `${temp}°C`;
        weatherDesc.textContent = "London, UK";
      })
      .catch(() => {
        weatherTemp.textContent = "--°C";
        weatherDesc.textContent = "Weather Unavailable";
      });
  }
  fetchWeather();

  // ==========================================
  // 5. TODO LIST (Local Storage & Delegation)
  // ==========================================
  const todoInput = document.getElementById("todo-input");
  const todoAddBtn = document.getElementById("todo-add-btn");
  const todoList = document.getElementById("todo-list");

  let todos = JSON.parse(localStorage.getItem("todos")) || [];

  function saveAndRenderTodos() {
    localStorage.setItem("todos", JSON.stringify(todos));
    todoList.innerHTML = "";
    todos.forEach((todo, idx) => {
      const li = document.createElement("li");
      if (todo.completed) li.classList.add("completed");
      if (todo.important) li.classList.add("important");

      li.innerHTML = `
        <span>${todo.text}</span>
        <div class="actions">
          <button onclick="toggleTodoImportant(${idx})">⭐</button>
          <button onclick="toggleTodoComplete(${idx})">✓</button>
          <button onclick="deleteTodo(${idx})">🗑️</button>
        </div>
      `;
      todoList.appendChild(li);
    });
  }

  todoAddBtn.addEventListener("click", () => {
    const text = todoInput.value.trim();
    if (text) {
      todos.push({ text, completed: false, important: false });
      todoInput.value = "";
      saveAndRenderTodos();
    }
  });

  window.toggleTodoComplete = (idx) => {
    todos[idx].completed = !todos[idx].completed;
    saveAndRenderTodos();
  };

  window.toggleTodoImportant = (idx) => {
    todos[idx].important = !todos[idx].important;
    saveAndRenderTodos();
  };

  window.deleteTodo = (idx) => {
    todos.splice(idx, 1);
    saveAndRenderTodos();
  };

  saveAndRenderTodos();

  // ==========================================
  // 6. DAILY PLANNER (Time Slots & Storage)
  // ==========================================
  const plannerContainer = document.getElementById("planner-slots");
  let plannerData = JSON.parse(localStorage.getItem("plannerData")) || {};

  function renderPlanner() {
    plannerContainer.innerHTML = "";
    const currentHour = new Date().getHours();

    for (let hour = 8; hour <= 18; hour++) {
      const timeLabel = `${hour === 12 ? 12 : hour % 12}:00 ${hour >= 12 ? "PM" : "AM"}`;
      const slotDiv = document.createElement("div");
      slotDiv.className = `planner-slot ${hour === currentHour ? "current-hour" : ""}`;

      const val = plannerData[hour] || "";
      slotDiv.innerHTML = `
        <span class="planner-time">${timeLabel}</span>
        <input type="text" class="planner-input" data-hour="${hour}" value="${val}" placeholder="Add activity..." />
      `;
      plannerContainer.appendChild(slotDiv);
    }

    document.querySelectorAll(".planner-input").forEach((input) => {
      input.addEventListener("change", (e) => {
        const h = e.target.getAttribute("data-hour");
        plannerData[h] = e.target.value;
        localStorage.setItem("plannerData", JSON.stringify(plannerData));
      });
    });
  }
  renderPlanner();

  // ==========================================
  // 7. DAILY GOALS (Progress Calculation)
  // ==========================================
  const goalInput = document.getElementById("goal-input");
  const goalAddBtn = document.getElementById("goal-add-btn");
  const goalsList = document.getElementById("goals-list");
  const goalsProgressText = document.getElementById("goals-progress-text");
  const goalsProgressFill = document.getElementById("goals-progress-fill");

  let goals = JSON.parse(localStorage.getItem("goals")) || [];

  function saveAndRenderGoals() {
    localStorage.setItem("goals", JSON.stringify(goals));
    goalsList.innerHTML = "";

    let completedCount = 0;
    goals.forEach((goal, idx) => {
      if (goal.completed) completedCount++;
      const li = document.createElement("li");
      if (goal.completed) li.classList.add("completed");

      li.innerHTML = `
        <span>${goal.text}</span>
        <div class="actions">
          <button onclick="toggleGoalComplete(${idx})">✓</button>
          <button onclick="deleteGoal(${idx})">🗑️</button>
        </div>
      `;
      goalsList.appendChild(li);
    });

    // Update Progress
    const total = goals.length;
    goalsProgressText.textContent = `${completedCount} of ${total} completed`;
    const percent = total > 0 ? (completedCount / total) * 100 : 0;
    goalsProgressFill.style.width = `${percent}%`;
  }

  goalAddBtn.addEventListener("click", () => {
    const text = goalInput.value.trim();
    if (text) {
      goals.push({ text, completed: false });
      goalInput.value = "";
      saveAndRenderGoals();
    }
  });

  window.toggleGoalComplete = (idx) => {
    goals[idx].completed = !goals[idx].completed;
    saveAndRenderGoals();
  };

  window.deleteGoal = (idx) => {
    goals.splice(idx, 1);
    saveAndRenderGoals();
  };

  saveAndRenderGoals();

  // ==========================================
  // 8. POMODORO TIMER (setInterval)
  // ==========================================
  let timerInterval = null;
  let remainingTime = 25 * 60; // 25 minutes
  const timerDisplay = document.getElementById("timer-display");
  const timerStartBtn = document.getElementById("timer-start-btn");
  const timerPauseBtn = document.getElementById("timer-pause-btn");
  const timerResetBtn = document.getElementById("timer-reset-btn");

  function updateTimerDisplay() {
    const minutes = Math.floor(remainingTime / 60);
    const seconds = remainingTime % 60;
    timerDisplay.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  timerStartBtn.addEventListener("click", () => {
    if (timerInterval) return; // Prevent duplicate intervals
    timerInterval = setInterval(() => {
      if (remainingTime > 0) {
        remainingTime--;
        updateTimerDisplay();
      } else {
        clearInterval(timerInterval);
        timerInterval = null;
        alert("Pomodoro session completed!");
      }
    }, 1000);
  });

  timerPauseBtn.addEventListener("click", () => {
    clearInterval(timerInterval);
    timerInterval = null;
  });

  timerResetBtn.addEventListener("click", () => {
    clearInterval(timerInterval);
    timerInterval = null;
    remainingTime = 25 * 60;
    updateTimerDisplay();
  });

  updateTimerDisplay();

  // ==========================================
  // 9. MOTIVATION QUOTE (Fetch API)
  // ==========================================
  const quoteText = document.getElementById("quote-text");
  const quoteAuthor = document.getElementById("quote-author");
  const newQuoteBtn = document.getElementById("new-quote-btn");

  function fetchQuote() {
    quoteText.textContent = "Loading quote...";
    quoteAuthor.textContent = "";

    fetch("[link removed]")
      .then((res) => res.json())
      .then((data) => {
        quoteText.textContent = `"${data.quote}"`;
        quoteAuthor.textContent = `- ${data.author}`;
      })
      .catch(() => {
        quoteText.textContent = '"Focus on being productive instead of busy."';
        quoteAuthor.textContent = "- Tim Ferriss (Fallback)";
      });
  }

  newQuoteBtn.addEventListener("click", fetchQuote);
  fetchQuote();
});
