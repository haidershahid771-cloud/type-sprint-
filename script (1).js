
document.addEventListener("DOMContentLoaded", function () {

    // Get HTML Elements

    const sentenceElement = document.getElementById("sentence");
    const typingArea = document.getElementById("typingArea");

    const startBtn = document.getElementById("startBtn");
    const resetBtn = document.getElementById("resetBtn");

    const timerDisplay = document.getElementById("timer");
    const wpmDisplay = document.getElementById("wpm");
    const accuracyDisplay = document.getElementById("accuracy");
    const errorsDisplay = document.getElementById("errors");

    const progressBar = document.getElementById("progressBar");
    const result = document.getElementById("result");

    // Check HTML Elements

    if (
        !sentenceElement || !typingArea ||
        !startBtn || !resetBtn ||
        !timerDisplay || !wpmDisplay ||
        !accuracyDisplay || !errorsDisplay ||
        !progressBar || !result
    ) {
        console.error("Error: HTML elements not found!");
        return;
    }

    // Variables

    const sentence = sentenceElement.innerText.trim();

    let time = 0;
    let timer = null;
    let started = false;
    let finished = false;
    let startTime = 0;

    // Module 4: Practice History

    const historyBody = document.getElementById("historyBody");
    const historySummary = document.getElementById("historySummary");
    const clearHistoryBtn = document.getElementById("clearHistoryBtn");

    let history = [];

    try {
        history = JSON.parse(localStorage.getItem("typesprintHistory")) || [];
    } catch (e) {
        history = [];
    }

    function saveHistory() {
        try {
            localStorage.setItem("typesprintHistory", JSON.stringify(history));
        } catch (e) {
            console.warn("History could not be saved.");
        }
    }

    function showHistory() {

        historyBody.innerHTML = "";

        history.forEach(function (item) {
            const row = historyBody.insertRow();
            [item.date, item.time, item.wpm, item.accuracy].forEach(function (value) {
                row.insertCell().textContent = value;
            });
        });

        historySummary.textContent = history.length
            ? "Best speed in your last " + history.length + " attempt(s): " +
              Math.max(...history.map(item => item.wpm)) + " WPM"
            : "Complete a practice to see your results here.";

    }

    clearHistoryBtn.addEventListener("click", function () {
        history = [];
        saveHistory();
        showHistory();
    });

    showHistory();

    // Start Practice Button

    startBtn.addEventListener("click", function () {

        if (started || finished) {
            return;
        }

        started = true;
        startTime = Date.now();

        typingArea.disabled = false;
        typingArea.focus();

        startBtn.innerText = "Practice Started";

        // Start Timer

        timer = setInterval(function () {

            time++;

            timerDisplay.innerText = time;

            calculateResults();

        }, 1000);

    });

    // Typing Input Event

    typingArea.addEventListener("input", function () {

        if (!started || finished) {
            return;
        }

        calculateResults();

        // Check Sentence Completion

        if (typingArea.value === sentence) {

            clearInterval(timer);

            finished = true;
            started = false;

            typingArea.disabled = true;

            result.innerText =
                "Congratulations! Practice Completed!";

            startBtn.innerText = "Completed";

            // Save this attempt (newest first, keep 10)

            history.unshift({
                date: new Date().toLocaleString(),
                time: ((Date.now() - startTime) / 1000).toFixed(1),
                wpm: Number(wpmDisplay.innerText),
                accuracy: accuracyDisplay.innerText
            });
            history = history.slice(0, 10);
            saveHistory();
            showHistory();

        }

    });

    // Calculate WPM, Accuracy and Errors

    function calculateResults() {

        const typedText = typingArea.value;

        let correct = 0;
        let errors = 0;

        // Check Correct and Incorrect Characters

        for (let i = 0; i < typedText.length; i++) {

            if (
                i < sentence.length &&
                typedText[i] === sentence[i]
            ) {

                correct++;

            } else {

                errors++;

            }

        }

        // Calculate Accuracy

        const accuracy = typedText.length > 0
            ? (correct / typedText.length) * 100
            : 100;

        // Calculate Words Per Minute

        const seconds = (Date.now() - startTime) / 1000;

        const wpm = seconds > 0
            ? Math.round((typedText.length / 5) / (seconds / 60))
            : 0;

        // Calculate Typing Progress

        const progress = Math.min(
            (typedText.length / sentence.length) * 100,
            100
        );

        // Display Results

        wpmDisplay.innerText = wpm;

        accuracyDisplay.innerText =
            accuracy.toFixed(1) + "%";

        errorsDisplay.innerText = errors;

        progressBar.style.width = progress + "%";

    }

    // Reset Practice Button

    resetBtn.addEventListener("click", function () {

        // Stop Timer

        clearInterval(timer);

        // Reset Variables

        time = 0;
        started = false;
        finished = false;

        // Clear Text Area

        typingArea.value = "";
        typingArea.disabled = true;

        // Reset Statistics

        timerDisplay.innerText = "0";
        wpmDisplay.innerText = "0";
        accuracyDisplay.innerText = "100%";
        errorsDisplay.innerText = "0";

        // Reset Progress Bar

        progressBar.style.width = "0%";

        // Clear Result

        result.innerText = "";

        // Reset Start Button

        startBtn.innerText = "Start Practice";

    });

});
