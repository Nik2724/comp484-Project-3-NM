const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originTextElement = document.querySelector("#origin-text p");
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");
const wpmDisplay = document.querySelector("#wpm");
const errorDisplay = document.querySelector("#errors");
const scoreList = document.querySelector("#score-list");

//Constants used for top scores
const STORAGE_KEY = "typingTestTopScores";
const MAX_SCORES = 3;

//diffrent textrs used for the test

const paragraphs = [
    "Please find the attached document for your review and approval.",
    "The quick brown fox jumps over the lazy dog while the morning sun climbs slowly above the quiet hills.",
    "A good habit is built by repeating small actions every day until they feel as natural as breathing.",
    "Rain tapped softly against the window as she opened the old book and began to read the first page.",
    "Practice does not make perfect, but it does make progress, and progress is worth celebrating.",
    "The train rolled through the valley, past green fields and tiny villages, toward the distant sea.",
    "We require quiet poetry to write true stories.",
    "Terry wrote out every word with quiet power.",
    "Ambiguity in written communication leads to misunderstanding and wasted time - clarity is always worth the extra effort."
];


let timer = [0, 0, 0, 0];   // (minutes, seconds, hundredths, total elapsed ms
let interval = null;        // setInterval handle (null = no timer on)
let startTime = 0;          // Date.now() when the first key was typed
let errorCount = 0;         // mistakes made in this session
let wasMatching = true;     
let testFinished = false;
let currentText = "";

// add leading zero to numbers 9 or below so we get like 07 or 09 for visuals
function leadingZero(time){
    return time<= 9 ? "0" + time : String(time);
}

// minute/second/hundredths timer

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

//number of chaaracters user has typed correctly
function getMatchedLength(){
    return testArea.value.length <= currentText.length && currentText.startsWith(testArea.value) ? testArea.value.length : 0;
}

//boderer color  based on the current state
function  setBorderState(state){
    testWrapper.classList.remove("typing", "error", "complete");
    if(state) testWrapper.classList.add(state);
}
// match text entered with the provided text on the page
function spellCheck() {
    if(testFinished) return;
    const typed = testArea.value;

    if(typed === currentText){
        finishTest();
    } else if(currentText.startsWith(typed)){
        setBorderState("typing"); //correct typing
        wasMatching = true;
    } else {
        setBorderState("error"); //error was made while moving on to next character for test
        if(wasMatching){
            errorCount++;
            errorDisplay.textContent = errorCount;
        }
        wasMatching = false;
    }
}

// start the timer
function start() {
    if(interval !== null || testFinished) return;
    if(testArea.value.length === 0) return;
    startTime = Date.now();
    interval = setInterval(runTimer, 10);
}

function finishTest(){
    testFinished = true;
    clearInterval(interval);
    interval = null;
    runTimer();
    updateWpm(currentText.length);
    setBorderState("complete");
    testArea.readOnly = true;
    saveScore({
        time: timer[3],
        display: theTimer.textContent,
        wpm: Number(wpmDisplay.textContent),
        errors: errorCount
    });
    renderScores();
}

function loadScores(){
    try{
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch (error){
        return [];
    }
}

function saveScore(score){
    const scores = loadScores();
    scores.push(score);
    scores.sort((a,b) => a.time - b.time);
    try{
        localStorage.setItem(STORAGE_KEY, JSON.stringify(scores.slice(0, MAX_SCORES)));
    } catch (error){
        console.error("Could not save score:", error);
    }
}

function renderScores(){
    const scores = loadScores();
    scoreList.innerHTML = "";
    if(scores.length === 0){
        const empty = document.createElement("li");
        empty.className = "empty";
        empty.textContent = " No scores yet. Please finish a test to set one.";
        scoreList.appendChild(empty);
        return;
    }
    scores.forEach(function (score){
        const item = document.createElement("li");
        item.textContent = score.display + " (" + score.wpm + " WPM, " + score.errors + 
            (score.errors ===1 ? " error)" : " errors)");
        scoreList.appendChild(item);
    });

    }


    function pickRandomText(){
        let next;
        do{
            next = paragraphs[Math.floor(Math.random() * paragraphs.length)];
        } while(next === currentText && paragraphs.length > 1);
        currentText = next;
        originTextElement.textContent = currentText;
    }
// Reset everything:
function reset(){
    clearInterval(interval);
    interval = null;
    timer = [0,0,0,0];
    errorCount = 0;
    wasMatching = true;
    testFinished = false;

    testArea.value = "";
    testArea.readOnly = false;
    theTimer.textContent = "00:00:00";
    wpmDisplay.textContent = "0";
    errorDisplay.textContent = "0";
    setBorderState("");

    pickRandomText();
    testArea.focus();
}

// Event listeners for keyboard input and the reset button:
testArea.addEventListener("keydown", start);
testArea.addEventListener("input", function(){
    start();
    spellCheck();
});
resetButton.addEventListener("click", reset);

pickRandomText();
renderScores();