// Refrences
const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originTextElement = document.querySelector("#origin-text p");
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");
const wpmDisplay = document.querySelector("#wpm");
const errorDisplay = document.querySelector("#errors");
const scoreList = document.querySelector("#score-list");

//Constants used
const STORAGE_KEY = "typingTestTopScores";
const MAX_SCORES = 3;

//diffrent textrs used for the test

const paragraphs = [
    "The quick brown fox jumps over the lazy dog while the morning sun climbs slowly above the quiet hills.",
    "Programming is the art of telling a computer exactly what to do, one careful step at a time.",
    "A good habit is built by repeating small actions every day until they feel as natural as breathing.",
    "Rain tapped softly against the window as she opened the old book and began to read the first page.",
    "Practice does not make perfect, but it does make progress, and progress is worth celebrating.",
    "The train rolled through the valley, past green fields and tiny villages, toward the distant sea."
];


let timer = [0, 0, 0, 0];   // (minutes, seconds, hundredths, total elapsed ms
let interval = null;        // setInterval handle (null = no timer on)
let startTime = 0;          // Date.now() when the first key was typed
let errorCount = 0;         // mistakes made in this session
let wasMatching = true;     
let testFinished = false;
let currentText = "";

// Add leading zero to numbers 9 or below (purely for aesthetics):
function leadingZero(time){
    return time<= 9 ? "0" + time : String(time);
}

// Run a standard minute/second/hundredths timer:

function runTimer() {
    const elapsed = Date.now() - startTime;
    timer[0] = Math.floor(elapsed / 60000);          // minutes
    timer[1] = Math.floor(elapsed / 1000) % 60;      // seconds
    timer[2] = Math.floor(elapsed / 10) % 100;       // hundredths
    timer[3] = elapsed;                              // total time elapsed 
    theTimer.textContent =
        leadingZero(timer[0]) + ":" + leadingZero(timer[1]) + ":" + leadingZero(timer[2]);
    updateWpm(getMatchedLength());
}

//WPM
function calculateWpm(characters, elapsedMs){
    if(elapsedMs <= 0) return 0;
    return Math.round((characters / 5) / (elapsedMs / 1000 / 60));
}

function updateWpm(characters){
    wpmDisplay.textContent = calculateWpm(characters, timer[3]);
}



// Match the text entered with the provided text on the page:


// Start the timer:


// Reset everything:


// Event listeners for keyboard input and the reset button:
