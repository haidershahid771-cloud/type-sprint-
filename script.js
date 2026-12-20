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

    // Module 3 elements (results dashboard)

    const resultsSection = document.getElementById("resultsSection");
    const resultStatus = document.getElementById("resultStatus");
    const resWpm = document.getElementById("resWpm");
    const resAccuracy = document.getElementById("resAccuracy");
    const resTime = document.getElementById("resTime");
    const resCorrect = document.getElementById("resCorrect");
    const resIncorrect = document.getElementById("resIncorrect");
    const resTotal = document.getElementById("resTotal");
    const speedCard = document.getElementById("speedCard");
    const speedLevel = document.getElementById("speedLevel");
    const accuracyCard = document.getElementById("accuracyCard");
    const accuracyLevel = document.getElementById("accuracyLevel");
    const summaryText = document.getElementById("summaryText");
    const summaryTip = document.getElementById("summaryTip");
    const tryAgainBtn = document.getElementById("tryAgainBtn");

    // Check HTML Elements

    if (
        !sentenceElement || !typingArea ||
        !startBtn || !resetBtn || !newTextBtn ||
        !timerDisplay || !wpmDisplay ||
        !accuracyDisplay || !errorsDisplay ||
        !progressBar || !result || !resultsSection || !tryAgainBtn ||
        !resWpm || !resAccuracy || !resTime || !resCorrect ||
        !resIncorrect || !resTotal || !summaryText || !summaryTip ||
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
        resultsSection.hidden = true;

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
            ? calculateAccuracy(totalKeystrokes - mistakes, totalKeystrokes)
            : 100;

        // Words Per Minute = (correct characters / 5) / minutes

        const wpm = calculateWpm(counts.correct, elapsed);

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

        showResults(reason, elapsed);

    }

    // ===== MODULE 3: WPM Calculator =====

    // Words Per Minute = (correct characters / 5) / minutes

    function calculateWpm(correctChars, seconds) {

        if (seconds < 1) {
            return 0;
        }

        return Math.round((correctChars / 5) / (seconds / 60));

    }

    // ===== MODULE 3: Accuracy Calculator =====

    // Accuracy % = correct characters / total characters typed * 100

    function calculateAccuracy(correctChars, totalChars) {

        if (totalChars === 0) {
            return 0;
        }

        return (correctChars / totalChars) * 100;

    }

    // ===== MODULE 3: Performance Levels =====

    function getSpeedLevel(wpm) {

        if (wpm >= 80) return { label: "Excellent", css: "level-high" };
        if (wpm >= 60) return { label: "Very Good", css: "level-high" };
        if (wpm >= 40) return { label: "Good", css: "level-mid" };
        if (wpm >= 20) return { label: "Average", css: "level-mid" };

        return { label: "Beginner", css: "level-low" };

    }

    function getAccuracyLevel(accuracy) {

        if (accuracy >= 97) return { label: "Excellent", css: "level-high" };
        if (accuracy >= 90) return { label: "Good", css: "level-high" };
        if (accuracy >= 80) return { label: "Fair", css: "level-mid" };

        return { label: "Needs Work", css: "level-low" };

    }

    // ===== MODULE 3: Results Dashboard & Performance Summary =====

    function showResults(reason, elapsed) {

        // Correct and incorrect characters are counted per keystroke,
        // so a mistake you fixed still counts as an error.

        const total = totalKeystrokes;
        const incorrect = mistakes;
        const correct = total - incorrect;

        const wpm = calculateWpm(compareText(typingArea.value).correct, elapsed);
        const accuracy = calculateAccuracy(correct, total);

        resultStatus.innerText = reason === "time"
            ? "Time's up! Here is how you did."
            : "You finished the whole text. Here is how you did.";

        resWpm.innerText = wpm;
        resAccuracy.innerText = accuracy.toFixed(1) + "%";
        resTime.innerText = elapsed.toFixed(1) + "s";
        resCorrect.innerText = correct;
        resIncorrect.innerText = incorrect;
        resTotal.innerText = total;

        if (total === 0) {

            // Nothing was typed

            speedLevel.innerText = "-";
            accuracyLevel.innerText = "-";
            speedCard.className = "level-card";
            accuracyCard.className = "level-card";

            summaryText.innerText =
                "You did not type anything before the test ended.";
            summaryTip.innerText =
                "Tip: click Start Test, then begin typing right away.";

        } else {

            const speed = getSpeedLevel(wpm);
            const acc = getAccuracyLevel(accuracy);

            speedLevel.innerText = speed.label;
            speedCard.className = "level-card " + speed.css;
            accuracyLevel.innerText = acc.label;
            accuracyCard.className = "level-card " + acc.css;

            summaryText.innerText =
                "You typed " + wpm + " words per minute with " +
                accuracy.toFixed(1) + "% accuracy in " + elapsed.toFixed(1) +
                " seconds. Of the " + total + " characters you typed, " +
                correct + " were correct and " + incorrect +
                " were incorrect.";

            // Tip based on the weaker area

            if (accuracy < 90) {

                summaryTip.innerText =
                    "Tip: slow down a little and focus on accuracy first. " +
                    "Speed comes naturally once your mistakes drop.";

            } else if (wpm < 40) {

                summaryTip.innerText =
                    "Tip: your accuracy is strong. Keep practising " +
                    "regularly to build speed.";

            } else {

                summaryTip.innerText =
                    "Tip: great balance of speed and accuracy. Try a " +
                    "paragraph or a shorter time limit for a bigger challenge.";

            }

        }

        resultsSection.hidden = false;
        resultsSection.scrollIntoView({ behavior: "smooth", block: "nearest" });

    }

    // Try Again Button

    tryAgainBtn.addEventListener("click", function () {

        resetTest();
        window.scrollTo({ top: 0, behavior: "smooth" });

    });

    // Reset Button

    resetBtn.addEventListener("click", resetTest);

    // Start Up

    loadText();

});
