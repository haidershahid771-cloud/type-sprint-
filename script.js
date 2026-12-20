document.addEventListener("DOMContentLoaded", function () {

    // Get HTML Elements

    const sentenceElement = document.getElementById("sentence");
    const typingArea = document.getElementById("typingArea");

    const startBtn = document.getElementById("startBtn");
    const resetBtn = document.getElementById("resetBtn");
    const newTextBtn = document.getElementById("newTextBtn");

    const typeButtons = document.querySelectorAll(".type-btn");
    const timeButtons = document.querySelectorAll(".time-btn");

    const timerDisplay = document.getElementById("timer");
    const wpmDisplay = document.getElementById("wpm");
    const accuracyDisplay = document.getElementById("accuracy");
    const errorsDisplay = document.getElementById("errors");

    const progressBar = document.getElementById("progressBar");
    const result = document.getElementById("result");

    // Check HTML Elements

    if (
        !sentenceElement || !typingArea ||
        !startBtn || !resetBtn || !newTextBtn ||
        !timerDisplay || !wpmDisplay ||
        !accuracyDisplay || !errorsDisplay ||
        !progressBar || !result ||
        typeButtons.length === 0 || timeButtons.length === 0
    ) {
        console.error("Error: HTML elements not found!");
        return;
    }

    // ===== Random Text Generator: Sentence Bank =====

    const sentenceBank = [
        "The quick brown fox jumps over the lazy dog.",
        "Practice makes progress, so keep typing a little every day.",
        "A steady rhythm helps you type faster than rushing ever could.",
        "Good typists keep their eyes on the screen and their fingers on the home row.",
        "Small improvements add up, and soon your speed will surprise you.",
        "Technology changes quickly, but clear communication never goes out of style.",
        "She sells sea shells by the sea shore.",
        "The sun is bright and the sky is blue.",
        "Reading a good book in the evening is the best way to relax.",
        "Every expert was once a beginner who refused to give up.",
        "Accuracy matters more than speed when you are learning a new skill.",
        "A journey of a thousand miles begins with a single step.",
        "Clean code is easy to read, easy to test, and easy to change.",
        "Rain fell softly on the roof while the city slowly fell asleep.",
        "Curiosity is the engine of achievement, so keep asking questions.",
        "The library was quiet except for the sound of turning pages."
    ];

    // How many sentences make a paragraph for each time limit

    const paragraphSize = {
        30: 4,
        60: 6,
        120: 9
    };

    // Variables

    let textType = "sentence";
    let duration = 60;
    let text = "";

    let timer = null;
    let startTime = 0;
    let started = false;
    let finished = false;

    let previousLength = 0;
    let totalKeystrokes = 0;
    let mistakes = 0;

    // Random Text Generator

    function generateText() {

        if (textType === "sentence") {

            // Pick a random sentence that is different from the last one

            let next = text;

            while (next === text) {
                next = sentenceBank[
                    Math.floor(Math.random() * sentenceBank.length)
                ];
            }

            return next;

        }

        // Paragraph: shuffle the bank and join several sentences

        const shuffled = sentenceBank.slice();

        for (let i = shuffled.length - 1; i > 0; i--) {

            const j = Math.floor(Math.random() * (i + 1));

            const temp = shuffled[i];
            shuffled[i] = shuffled[j];
            shuffled[j] = temp;

        }

        return shuffled.slice(0, paragraphSize[duration]).join(" ");

    }

    // Character Comparison System

    function compareText(typedText) {

        let correct = 0;
        let incorrect = 0;

        for (let i = 0; i < typedText.length; i++) {

            if (i < text.length && typedText[i] === text[i]) {
                correct++;
            } else {
                incorrect++;
            }

        }

        return { correct: correct, incorrect: incorrect };

    }

    // Real-time Typing Feedback (green = correct, red = wrong)

    function renderText(typedText) {

        sentenceElement.innerHTML = "";

        for (let i = 0; i < text.length; i++) {

            const span = document.createElement("span");
            span.textContent = text[i];

            if (i < typedText.length) {

                span.className = typedText[i] === text[i]
                    ? "char-correct"
                    : "char-wrong";

            } else if (i === typedText.length && started) {

                span.className = "char-current";

            }

            sentenceElement.appendChild(span);

        }

    }

    // Lock options while a test is running

    function setControlsLocked(locked) {

        typeButtons.forEach(function (btn) {
            btn.disabled = locked;
        });

        timeButtons.forEach(function (btn) {
            btn.disabled = locked;
        });

        newTextBtn.disabled = locked;

    }

    // Show a new text

    function loadText() {

        text = generateText();
        typingArea.maxLength = text.length;
        resetTest();

    }

    // Reset Test (keeps the same text)

    function resetTest() {

        clearInterval(timer);

        startTime = 0;
        started = false;
        finished = false;

        previousLength = 0;
        totalKeystrokes = 0;
        mistakes = 0;

        typingArea.value = "";
        typingArea.disabled = true;

        timerDisplay.innerText = duration;
        timerDisplay.classList.remove("time-low");
        wpmDisplay.innerText = "0";
        accuracyDisplay.innerText = "100%";
        errorsDisplay.innerText = "0";

        progressBar.style.width = "0%";
        result.innerText = "";

        startBtn.innerText = "Start Test";
        startBtn.disabled = false;

        setControlsLocked(false);
        renderText("");

    }

    // Text Type Buttons (Sentence / Paragraph)

    typeButtons.forEach(function (btn) {

        btn.addEventListener("click", function () {

            if (started) {
                return;
            }

            textType = btn.dataset.type;

            typeButtons.forEach(function (b) {
                b.classList.toggle("active", b === btn);
            });

            loadText();

        });

    });

    // Time Limit Buttons (30 / 60 / 120 seconds)

    timeButtons.forEach(function (btn) {

        btn.addEventListener("click", function () {

            if (started) {
                return;
            }

            duration = Number(btn.dataset.time);

            timeButtons.forEach(function (b) {
                b.classList.toggle("active", b === btn);
            });

            loadText();

        });

    });

    // New Text Button

    newTextBtn.addEventListener("click", function () {

        if (started) {
            return;
        }

        loadText();

    });

    // Start Test Button (starts the countdown timer)

    startBtn.addEventListener("click", function () {

        if (started || finished) {
            return;
        }

        started = true;
        startTime = Date.now();

        typingArea.disabled = false;
        typingArea.focus();

        startBtn.innerText = "Test Running";
        startBtn.disabled = true;

        setControlsLocked(true);
        renderText("");

        // Countdown Timer

        timer = setInterval(function () {

            const elapsed = (Date.now() - startTime) / 1000;
            const remaining = Math.max(Math.ceil(duration - elapsed), 0);

            timerDisplay.innerText = remaining;
            timerDisplay.classList.toggle("time-low", remaining <= 10);

            updateStats(elapsed);

            // Time is up

            if (elapsed >= duration) {
                endTest("time");
            }

        }, 200);

    });

    // Block pasting so results stay honest

    typingArea.addEventListener("paste", function (event) {
        event.preventDefault();
    });

    // Typing Input Event

    typingArea.addEventListener("input", function () {

        if (!started || finished) {
            return;
        }

        const typedText = typingArea.value;

        // Count new keystrokes and mistakes (backspace is not counted)

        for (let i = previousLength; i < typedText.length; i++) {

            totalKeystrokes++;

            if (typedText[i] !== text[i]) {
                mistakes++;
            }

        }

        previousLength = typedText.length;

        updateStats((Date.now() - startTime) / 1000);
        renderText(typedText);

        // Text completed before time ran out

        if (typedText === text) {
            endTest("completed");
        }

    });

    // Calculate WPM, Accuracy, Errors and Progress

    function updateStats(elapsed) {

        const typedText = typingArea.value;
        const counts = compareText(typedText);

        // Accuracy includes mistakes you already fixed

        const accuracy = totalKeystrokes > 0
            ? ((totalKeystrokes - mistakes) / totalKeystrokes) * 100
            : 100;

        // Words Per Minute = (correct characters / 5) / minutes

        const wpm = elapsed >= 1
            ? Math.round((counts.correct / 5) / (elapsed / 60))
            : 0;

        const progress = Math.min(
            (counts.correct / text.length) * 100,
            100
        );

        wpmDisplay.innerText = wpm;
        accuracyDisplay.innerText = accuracy.toFixed(1) + "%";
        errorsDisplay.innerText = mistakes;
        progressBar.style.width = progress + "%";

    }

    // End Test (time is up or text completed)

    function endTest(reason) {

        clearInterval(timer);

        const realElapsed = (Date.now() - startTime) / 1000;
        const elapsed = reason === "time"
            ? duration
            : Math.max(realElapsed, 1);

        finished = true;
        started = false;

        typingArea.disabled = true;

        updateStats(elapsed);

        timerDisplay.innerText = reason === "time"
            ? "0"
            : Math.max(Math.ceil(duration - elapsed), 0);
        timerDisplay.classList.remove("time-low");

        if (reason === "time") {

            result.innerText =
                "Time's up! You typed " + wpmDisplay.innerText +
                " WPM with " + accuracyDisplay.innerText + " accuracy.";

        } else {

            result.innerText =
                "Well done! You finished in " + elapsed.toFixed(1) +
                " seconds at " + wpmDisplay.innerText +
                " WPM with " + accuracyDisplay.innerText + " accuracy.";

        }

        startBtn.innerText = "Test Finished";

        setControlsLocked(false);
        renderText(typingArea.value);

        // Module 3: save this result and check for a new best

        const previousBest = getBestWpm();
        const finalWpm = Number(wpmDisplay.innerText);

        saveResult({
            date: new Date().toISOString(),
            type: textType,
            limit: duration,
            wpm: finalWpm,
            accuracy: parseFloat(accuracyDisplay.innerText),
            errors: mistakes,
            time: Number(elapsed.toFixed(1))
        });

        if (finalWpm > previousBest) {
            result.innerText += " New personal best!";
        }

        renderHistory();

    }

    // Reset Button

    resetBtn.addEventListener("click", resetTest);

    // ===== MODULE 3: Progress Tracking (saved in this browser) =====

    const bestWpmDisplay = document.getElementById("bestWpm");
    const avgWpmDisplay = document.getElementById("avgWpm");
    const avgAccuracyDisplay = document.getElementById("avgAccuracy");
    const attemptsDisplay = document.getElementById("attempts");
    const historyBody = document.getElementById("historyBody");
    const historyWrap = document.getElementById("historyWrap");
    const historyEmpty = document.getElementById("historyEmpty");
    const clearHistoryBtn = document.getElementById("clearHistoryBtn");

    const STORAGE_KEY = "typesprint_history_v2";
    const MAX_SAVED = 50;
    const MAX_SHOWN = 10;

    let memoryHistory = [];
    let clearArmed = false;
    let clearTimer = null;

    function loadHistory() {

        try {

            const data = JSON.parse(localStorage.getItem(STORAGE_KEY));

            return Array.isArray(data) ? data : memoryHistory;

        } catch (error) {

            return memoryHistory;

        }

    }

    function saveResult(entry) {

        const history = loadHistory().concat([entry]).slice(-MAX_SAVED);

        memoryHistory = history;

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
        } catch (error) {
            console.error("Could not save history:", error);
        }

    }

    function getBestWpm() {

        return loadHistory().reduce(function (best, item) {
            return Math.max(best, item.wpm);
        }, 0);

    }

    function addCell(row, content, className) {

        const cell = document.createElement("td");
        cell.textContent = content;

        if (className) {
            cell.className = className;
        }

        row.appendChild(cell);

    }

    function renderHistory() {

        const history = loadHistory();
        const hasData = history.length > 0;

        historyBody.innerHTML = "";
        historyWrap.hidden = !hasData;
        historyEmpty.hidden = hasData;
        clearHistoryBtn.disabled = !hasData;

        if (!hasData) {

            bestWpmDisplay.innerText = "0";
            avgWpmDisplay.innerText = "0";
            avgAccuracyDisplay.innerText = "0%";
            attemptsDisplay.innerText = "0";

            return;

        }

        const best = getBestWpm();

        const totalWpm = history.reduce(function (sum, item) {
            return sum + item.wpm;
        }, 0);

        const totalAccuracy = history.reduce(function (sum, item) {
            return sum + item.accuracy;
        }, 0);

        bestWpmDisplay.innerText = best;
        avgWpmDisplay.innerText = Math.round(totalWpm / history.length);
        avgAccuracyDisplay.innerText =
            (totalAccuracy / history.length).toFixed(1) + "%";
        attemptsDisplay.innerText = history.length;

        // Newest first

        history.slice(-MAX_SHOWN).reverse().forEach(function (item) {

            const row = document.createElement("tr");
            const date = new Date(item.date);

            addCell(row, date.toLocaleDateString() + " " +
                date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
            addCell(row, item.type.charAt(0).toUpperCase() + item.type.slice(1));
            addCell(row, item.limit + "s");
            addCell(row, item.wpm, item.wpm === best ? "best" : "");
            addCell(row, item.accuracy.toFixed(1) + "%");
            addCell(row, item.errors);

            historyBody.appendChild(row);

        });

    }

    // Clear History Button (click twice to confirm)

    function disarmClear() {

        clearArmed = false;
        clearTimeout(clearTimer);
        clearHistoryBtn.innerText = "Clear History";

    }

    clearHistoryBtn.addEventListener("click", function () {

        if (!clearArmed) {

            clearArmed = true;
            clearHistoryBtn.innerText = "Click again to confirm";
            clearTimer = setTimeout(disarmClear, 4000);

            return;

        }

        disarmClear();
        memoryHistory = [];

        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (error) {
            console.error("Could not clear history:", error);
        }

        renderHistory();

    });

    // Start Up

    loadText();
    renderHistory();

});
