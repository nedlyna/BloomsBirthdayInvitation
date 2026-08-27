/* =========================================================
   GOOGLE APPS SCRIPT CONFIGURATION
========================================================= */
const GOOGLE_SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbzFyKxbHskEf7qL_jDrhBczLnEMv-BkUOY7pZR2WyttvB8apXTAUdZFx8wm54f7mK8/exec";

/* =========================================================
   QUIZ CONFIGURATION
========================================================= */
const quizData = [
    {
        question: "What is my fav colour?",
        answers: [
            "1",
            "2",
            "3",
            "4"
        ],
        answerImages: [
            "assets/quiz/question1/answer1.png",
            "assets/quiz/question1/answer2.png",
            "assets/quiz/question1/answer3.png",
            "assets/quiz/question1/answer4.png"
        ],
        correctAnswer: 0
    },
    {
        question: "What is my most mentioned animal?",
        answers: [
            "1",
            "2",
            "3",
            "4"
        ],
        answerImages: [
            "assets/quiz/question2/answer1.png",
            "assets/quiz/question2/answer2.png",
            "assets/quiz/question2/answer3.png",
            "assets/quiz/question2/answer4.png"
        ],
        correctAnswer: 1
    }
];

/* =========================================================
   GOOGLE SHEETS CONFIGURATION
========================================================= */
const GOOGLE_SHEET_ID =
    "1PPVoxtjfv7ewX3vqaOXVsWit6QEBgotKYWM2WPYMIrI";
const PUBLIC_SHEET_NAME =
    "PublicAnswers";

/* =========================================================
   PAGE MANAGEMENT
========================================================= */
const page1 =
    document.getElementById("page1");
const page2 =
    document.getElementById("page2");
const page3 =
    document.getElementById("page3");

function showPage(page) {
    page1.classList.remove("active");
    page2.classList.remove("active");
    page3.classList.remove("active");
    page.classList.add("active");
}

/* =========================================================
   PAGE 1
   DRAG CHARACTER TO HOUSE
========================================================= */
const characterDrag =
    document.getElementById(
        "characterDrag"
    );
const house =
    document.getElementById(
        "house"
    );

let draggingCharacter = false;

function getPointerPosition(event) {
    if (
        event.touches &&
        event.touches.length
    ) {
        return {
            x: event.touches[0].clientX,
            y: event.touches[0].clientY
        };
    }
    return {
        x: event.clientX,
        y: event.clientY
    };
}

function moveCharacter(event) {
    if (!draggingCharacter) {
        return;
    }
    event.preventDefault();
    const position =
        getPointerPosition(event);
    characterDrag.style.left =
        `${position.x}px`;
    characterDrag.style.top =
        `${position.y}px`;
    characterDrag.style.bottom =
        "auto";
    characterDrag.style.transform =
        "translate(-50%, -50%)";
}

function stopCharacterDrag() {
    if (!draggingCharacter) {
        return;
    }
    draggingCharacter = false;
    characterDrag.classList.remove(
        "dragging"
    );
    checkHouseCollision();
}

characterDrag.addEventListener(
    "pointerdown",
    function(event) {
        draggingCharacter = true;
        characterDrag.classList.add(
            "dragging"
        );
        try {
            characterDrag.setPointerCapture(
                event.pointerId
            );
        } catch (error) {}
    }
);

characterDrag.addEventListener(
    "pointermove",
    moveCharacter
);

characterDrag.addEventListener(
    "pointerup",
    stopCharacterDrag
);

characterDrag.addEventListener(
    "pointercancel",
    stopCharacterDrag
);

function checkHouseCollision() {
    const characterRect =
        characterDrag.getBoundingClientRect();
    const houseRect =
        house.getBoundingClientRect();
    const overlap =
        !(
            characterRect.right < houseRect.left ||
            characterRect.left > houseRect.right ||
            characterRect.bottom < houseRect.top ||
            characterRect.top > houseRect.bottom
        );
    if (!overlap) {
        return;
    }
    characterDrag.animate(
        [
            {
                transform:
                    "translate(-50%, -50%) scale(1)"
            },
            {
                transform:
                    "translate(-50%, -50%) scale(1.3)"
            },
            {
                transform:
                    "translate(-50%, -50%) scale(0)"
            }
        ],
        {
            duration: 700,
            easing: "ease-in-out"
        }
    );
    setTimeout(() => {
        startQuiz();
    }, 650);
}

/* =========================================================
   QUIZ VARIABLES
========================================================= */
let currentQuestion = 0;

const quizQuestion =
    document.getElementById(
        "quizQuestion"
    );

const quizCharacter =
    document.getElementById(
        "quizCharacter"
    );

const quizCharacterImage =
    quizCharacter
        ? quizCharacter.querySelector("img")
        : null;

const questionNumber =
    document.getElementById(
        "questionNumber"
    );

const answerSlots =
    document.querySelectorAll(
        ".answer-slot"
    );

/* =========================================================
   START QUIZ
========================================================= */
function startQuiz() {
    currentQuestion = 0;
    showPage(page2);
    loadQuestion();
}

/* =========================================================
   LOAD QUESTION
========================================================= */
function loadQuestion() {
    const question =
        quizData[currentQuestion];

    /* Show quiz character again for normal questions */
    if (quizCharacter) {
        quizCharacter.style.display = "flex";
        quizCharacter.style.visibility = "visible";
        quizCharacter.style.opacity = "1";
        quizCharacter.style.pointerEvents = "none";
    }

    quizQuestion.textContent =
        question.question;

    questionNumber.textContent =
        currentQuestion + 1;

    quizCharacterImage.src =
        "assets/quiz/character-start.png";

    quizCharacter.classList.remove(
        "hit"
    );

    answerSlots.forEach(
        (slot, index) => {
            slot.classList.remove(
                "wrong"
            );

            slot.classList.remove(
                "dragging"
            );

            slot.style.display =
                "flex";

            slot.style.visibility =
                "visible";

            slot.style.pointerEvents =
                "auto";

            slot.style.opacity =
                "1";

            slot.style.transform =
                "";

            resetAnswerPosition(
                slot
            );

            slot.dataset.index =
                index;

            const img =
                slot.querySelector("img");

            if (img) {
                img.src =
                    question.answerImages[index];
            }
        }
    );
}

/* =========================================================
   QUIZ DRAGGING
========================================================= */
let draggedAnswer = null;

answerSlots.forEach(
    slot => {
        slot.addEventListener(
            "pointerdown",
            startAnswerDrag
        );
    }
);

function startAnswerDrag(event) {
    event.preventDefault();
    draggedAnswer =
        this;
    draggedAnswer.classList.add(
        "dragging"
    );
    try {
        draggedAnswer.setPointerCapture(
            event.pointerId
        );
    } catch (error) {}
    draggedAnswer.addEventListener(
        "pointermove",
        moveAnswer
    );
    draggedAnswer.addEventListener(
        "pointerup",
        stopAnswerDrag,
        {
            once: true
        }
    );
    draggedAnswer.addEventListener(
        "pointercancel",
        stopAnswerDrag,
        {
            once: true
        }
    );
}

function moveAnswer(event) {
    if (!draggedAnswer) {
        return;
    }
    event.preventDefault();
    const page2Rect =
        page2.getBoundingClientRect();
    const x =
        event.clientX -
        page2Rect.left;
    const y =
        event.clientY -
        page2Rect.top;
    draggedAnswer.style.left =
        `${x - draggedAnswer.offsetWidth / 2}px`;
    draggedAnswer.style.top =
        `${y - draggedAnswer.offsetHeight / 2}px`;
    draggedAnswer.style.right =
        "auto";
    draggedAnswer.style.bottom =
        "auto";
}

function stopAnswerDrag() {
    if (!draggedAnswer) {
        return;
    }
    const answer =
        draggedAnswer;
    answer.classList.remove(
        "dragging"
    );
    answer.removeEventListener(
        "pointermove",
        moveAnswer
    );
    checkAnswerCollision(
        answer
    );
    draggedAnswer = null;
}

/* =========================================================
   ANSWER COLLISION
========================================================= */
function checkAnswerCollision(answer) {
    const answerRect =
        answer.getBoundingClientRect();
    const characterRect =
        quizCharacter.getBoundingClientRect();
    const overlap =
        !(
            answerRect.right < characterRect.left ||
            answerRect.left > characterRect.right ||
            answerRect.bottom < characterRect.top ||
            answerRect.top > characterRect.bottom
        );
    if (!overlap) {
        resetAnswerPosition(
            answer
        );
        return;
    }
    const selectedIndex =
        Number(
            answer.dataset.index
        );
    const question =
        quizData[currentQuestion];
    if (
        selectedIndex ===
        question.correctAnswer
    ) {
        correctAnswer(
            answer
        );
    } else {
        wrongAnswer(
            answer
        );
    }
}

/* =========================================================
   WRONG ANSWER
========================================================= */
function wrongAnswer(answer) {
    /* Immediately remove the selected answer from view */
    answer.style.pointerEvents = "none";
    answer.style.visibility = "hidden";
    answer.style.display = "none";

    /* Show wrong character */
    quizCharacter.classList.remove("hit");
    void quizCharacter.offsetWidth;
    quizCharacter.classList.add("hit");

    quizCharacterImage.src =
        "assets/quiz/character-wrong.png";

    setTimeout(() => {
        quizCharacter.classList.remove("hit");
    }, 600);
}


/* =========================================================
   CORRECT ANSWER
========================================================= */
function correctAnswer(answer) {
    /* Immediately remove the selected answer from view */
    answer.style.pointerEvents = "none";
    answer.style.visibility = "hidden";
    answer.style.display = "none";

    /* Show correct character */
    quizCharacter.classList.remove("hit");
    void quizCharacter.offsetWidth;
    quizCharacter.classList.add("hit");

    quizCharacterImage.src =
        "assets/quiz/character-correct.png";

    setTimeout(() => {
        quizCharacter.classList.remove("hit");

        currentQuestion++;

        if (
            currentQuestion <
            quizData.length
        ) {
            resetAnswerPositions();
            loadQuestion();
        } else {
            showFinalQuestion();
        }
    }, 650);
}

/* =========================================================
   RESET ANSWER POSITION
========================================================= */
function resetAnswerPosition(answer) {
    answer.style.left =
        "";
    answer.style.right =
        "";
    answer.style.top =
        "";
    answer.style.bottom =
        "";
    answer.style.transform =
        "";
}

/* =========================================================
   RESET ALL ANSWERS
========================================================= */
function resetAnswerPositions() {
    answerSlots.forEach(
        slot => {
            slot.style.display =
                "flex";

            slot.style.visibility =
                "visible";

            slot.style.pointerEvents =
                "auto";

            slot.style.opacity =
                "1";

            slot.classList.remove(
                "wrong"
            );

            slot.classList.remove(
                "dragging"
            );

            resetAnswerPosition(
                slot
            );
        }
    );
}

/* =========================================================
   FINAL QUESTION
========================================================= */
function showFinalQuestion() {
    quizQuestion.textContent =
        "How do you think I have grown as a person over the years?";

    questionNumber.textContent = "3";

    /* Hide all answer choices */
    answerSlots.forEach(slot => {
        slot.style.display = "none";
        slot.style.visibility = "hidden";
        slot.style.pointerEvents = "none";
    });

    /* Completely hide the quiz character */
    if (quizCharacter) {
        quizCharacter.style.display = "none";
        quizCharacter.style.visibility = "hidden";
        quizCharacter.style.opacity = "0";
    }

    /* Remove any previous final answer container */
    const existing =
        document.getElementById("finalAnswerContainer");

    if (existing) {
        existing.remove();
    }

    /* Create final answer interface */
    createFinalAnswerInterface();
}

/* =========================================================
   FINAL ANSWER INPUT
========================================================= */
function createFinalAnswerInterface() {
    const existing =
        document.getElementById(
            "finalAnswerContainer"
        );
    if (existing) {
        return;
    }
    const container =
        document.createElement(
            "div"
        );
    container.id =
        "finalAnswerContainer";
    container.innerHTML = `
        <textarea
            id="growthAnswer"
            placeholder="Tell me what you think..."
            maxlength="500"
        ></textarea>
        <div
            id="wordCounter"
            class="word-counter"
        >
            0 / 25 words
        </div>
        <button
            id="submitGrowthAnswer"
            type="button"
        >
            Continue ♡
        </button>
    `;
    page2.appendChild(
        container
    );
    const textarea =
        document.getElementById(
            "growthAnswer"
        );
    const counter =
        document.getElementById(
            "wordCounter"
        );
    textarea.addEventListener(
        "input",
        () => {
            const words =
                getWordCount(
                    textarea.value
                );
            counter.textContent =
                `${words} / 25 words`;
            if (words >= 25) {
                counter.classList.add(
                    "valid"
                );
            } else {
                counter.classList.remove(
                    "valid"
                );
            }
        }
    );
    document
        .getElementById(
            "submitGrowthAnswer"
        )
        .addEventListener(
            "click",
            submitGrowthAnswer
        );
}

/* =========================================================
   WORD COUNT
========================================================= */
function getWordCount(text) {
    const trimmed =
        String(
            text || ""
        ).trim();
    if (!trimmed) {
        return 0;
    }
    return trimmed
        .split(/\s+/)
        .filter(Boolean)
        .length;
}

/* =========================================================
   THEMED REMINDER POPUP
========================================================= */
function showThemeReminder(message) {
    const existing =
        document.querySelector(
            ".theme-reminder"
        );

    if (existing) {
        existing.remove();
    }

    const reminder =
        document.createElement("div");

    reminder.className =
        "theme-reminder";

    reminder.innerHTML = `
        <span class="theme-reminder-heart">
            ♡
        </span>

        <div class="theme-reminder-text">
            ${message}
        </div>
    `;

    document.body.appendChild(
        reminder
    );

    setTimeout(() => {
        reminder.remove();
    }, 1550);
}

/* =========================================================
   SUBMIT GROWTH ANSWER
========================================================= */
async function submitGrowthAnswer() {
    const textarea =
        document.getElementById(
            "growthAnswer"
        );
    if (!textarea) {
        return;
    }
    const answer =
        textarea.value.trim();
    const wordCount =
        getWordCount(answer);
    if (wordCount < 25) {
        showThemeReminder(
            "Take your time ♡<br>Please write at least 25 words."
        );

        textarea.focus();
        return;
    }
    const submitButton =
        document.getElementById(
            "submitGrowthAnswer"
        );
    if (!submitButton) {
        return;
    }
    submitButton.disabled =
        true;
    textarea.disabled =
        true;
    submitButton.textContent =
        "Saving...";
    const success =
        await sendToGoogleSheet({
            type:
                "growth_answer",
            answer:
                answer
        });
    if (!success) {
        submitButton.disabled =
            false;
        textarea.disabled =
            false;
        submitButton.textContent =
            "Try Again ♡";
        return;
    }
    submitButton.textContent =
        "Saved ♡";
    const answersPromise =
        loadAnonymousAnswers();
    await answersPromise;
    await new Promise(
        resolve =>
            setTimeout(
                resolve,
                250
            )
    );
    showAnswersPage(false);
}

/* =========================================================
   GOOGLE SHEETS POST
   CORS-FREE HIDDEN FORM
========================================================= */
function sendToGoogleSheet(data) {
    return new Promise(
        resolve => {
            const iframe =
                document.createElement(
                    "iframe"
                );
            const iframeName =
                "googleSheetFrame_" +
                Date.now() +
                "_" +
                Math.random()
                    .toString(36)
                    .slice(2);
            iframe.name =
                iframeName;
            iframe.style.display =
                "none";
            iframe.setAttribute(
                "aria-hidden",
                "true"
            );
            const form =
                document.createElement(
                    "form"
                );
            form.method =
                "POST";
            form.action =
                GOOGLE_SCRIPT_URL;
            form.target =
                iframeName;
            form.style.display =
                "none";
            function addField(
                name,
                value
            ) {
                const input =
                    document.createElement(
                        "input"
                    );
                input.type =
                    "hidden";
                input.name =
                    name;
                input.value =
                    value == null
                        ? ""
                        : String(value);
                form.appendChild(
                    input
                );
            }
            addField(
                "timestamp",
                new Date().toISOString()
            );
            addField(
                "type",
                data &&
                data.type
                    ? data.type
                    : ""
            );
            addField(
                "name",
                data &&
                data.name
                    ? data.name
                    : ""
            );
            addField(
                "attendance",
                data &&
                data.attendance
                    ? data.attendance
                    : ""
            );
            addField(
                "email",
                data &&
                data.email
                    ? data.email
                    : ""
            );
            addField(
                "answer",
                data &&
                data.answer
                    ? data.answer
                    : ""
            );
            document.body.appendChild(
                iframe
            );
            document.body.appendChild(
                form
            );
            try {
                form.submit();
            } catch (error) {
                console.error(
                    "Google Sheets submission error:",
                    error
                );
                form.remove();
                iframe.remove();
                resolve(false);
                return;
            }
            setTimeout(() => {
                form.remove();
                iframe.remove();
                resolve(true);
            }, 1200);
        }
    );
}

/* =========================================================
   PAGE 3
========================================================= */
function showAnswersPage(showLoader = true) {
    const finalContainer =
        document.getElementById(
            "finalAnswerContainer"
        );
    if (finalContainer) {
        finalContainer.remove();
    }
    const loader =
        document.getElementById(
            "page3Loader"
        );
    if (showLoader && loader) {
        loader.classList.remove(
            "hidden"
        );
    }
    showPage(page3);
    requestAnimationFrame(() => {
        setTimeout(() => {
            if (loader) {
                loader.classList.add(
                    "hidden"
                );
            }
        }, 100);
    });
}

/* =========================================================
   LOAD ANONYMOUS ANSWERS
   FROM PUBLIC GOOGLE SHEET
========================================================= */
function loadAnonymousAnswers() {

    return new Promise(resolve => {

        const callbackName =
            "googleAnswersCallback_" +
            Date.now() +
            "_" +
            Math.random()
                .toString(36)
                .slice(2);

        const script =
            document.createElement("script");

        const url =
            GOOGLE_SCRIPT_URL +
            "?action=getAnswers" +
            "&callback=" +
            encodeURIComponent(callbackName) +
            "&t=" +
            Date.now();


        /* =====================================================
           GLOBAL JSONP CALLBACK
        ===================================================== */

        window[callbackName] =
            function(data) {

                console.log(
                    "Anonymous answers:",
                    data
                );

                if (
                    data &&
                    data.success === true &&
                    Array.isArray(data.answers)
                ) {

                    displayAnswers(
                        data.answers
                    );

                    resolve(
                        data.answers
                    );

                } else {

                    console.error(
                        "Invalid Apps Script response:",
                        data
                    );

                    displayAnswers([]);

                    resolve([]);

                }


                /* Cleanup */

                delete window[callbackName];

                if (script.parentNode) {
                    script.parentNode.removeChild(script);
                }

            };


        /* =====================================================
           ERROR HANDLER
        ===================================================== */

        script.onerror =
            function(error) {

                console.error(
                    "Could not retrieve answers:",
                    error
                );

                displayAnswers([]);

                delete window[callbackName];

                if (script.parentNode) {
                    script.parentNode.removeChild(script);
                }

                resolve([]);

            };


        /* =====================================================
           LOAD SCRIPT
        ===================================================== */

        script.src = url;

        document.body.appendChild(script);


        /* =====================================================
           TIMEOUT
        ===================================================== */

        setTimeout(() => {

            if (
                typeof window[callbackName] ===
                "function"
            ) {

                console.warn(
                    "Google Apps Script request timed out."
                );

                delete window[callbackName];

                if (script.parentNode) {
                    script.parentNode.removeChild(script);
                }

                displayAnswers([]);

                resolve([]);

            }

        }, 10000);

    });

}

/* =========================================================
   DISPLAY RANDOM ANSWERS
   NON-OVERLAPPING ANSWER BUBBLES
========================================================= */
function displayAnswers(answers) {
    const container =
        document.getElementById("answerCloud");
    if (!container) {
        return;
    }
    container.innerHTML = "";
    if (!answers.length) {
        const empty =
            document.createElement("div");
        empty.className =
            "answer-bubble";
        empty.textContent =
            "Be the first one to leave a message ♡";
        empty.style.left = "20%";
        empty.style.top = "20%";
        container.appendChild(empty);
        return;
    }
    const shuffled =
        [...answers].sort(
            () => Math.random() - 0.5
        );
    const visibleAnswers =
        shuffled.slice(0, 30);
    const screenWidth =
        window.innerWidth;
    const screenHeight =
        window.innerHeight;
    const padding = 20;
    const bubbleGap = 18;
    const maxAttempts = 200;
    const isMobile =
        window.innerWidth <= 600;
    const rsvpWidth =
        isMobile ? 190 : 260;
    const rsvpHeight =
        isMobile ? 75 : 90;
    const rsvpCenterX =
        screenWidth / 2;
    const rsvpCenterY =
        screenHeight / 2;
    const rsvpSafePadding =
        isMobile ? 35 : 45;
    const rsvpZone = {
        left:
            rsvpCenterX -
            rsvpWidth / 2 -
            rsvpSafePadding,
        right:
            rsvpCenterX +
            rsvpWidth / 2 +
            rsvpSafePadding,
        top:
            rsvpCenterY -
            rsvpHeight / 2 -
            rsvpSafePadding,
        bottom:
            rsvpCenterY +
            rsvpHeight / 2 +
            rsvpSafePadding
    };
    const placedBubbles = [];
    function rectanglesOverlap(a, b) {
        return !(
            a.right + bubbleGap < b.left ||
            a.left - bubbleGap > b.right ||
            a.bottom + bubbleGap < b.top ||
            a.top - bubbleGap > b.bottom
        );
    }
    function overlapsRsvp(rect) {
        return !(
            rect.right < rsvpZone.left ||
            rect.left > rsvpZone.right ||
            rect.bottom < rsvpZone.top ||
            rect.top > rsvpZone.bottom
        );
    }
    visibleAnswers.forEach(answer => {
        const bubble =
            document.createElement("div");
        bubble.className =
            "answer-bubble";
        bubble.textContent =
            answer;
        bubble.style.visibility =
            "hidden";
        bubble.style.position =
            "absolute";
        container.appendChild(bubble);
        const rect =
            bubble.getBoundingClientRect();
        const bubbleWidth =
            rect.width;
        const bubbleHeight =
            rect.height;
        const minX =
            padding;
        const maxX =
            Math.max(
                padding,
                screenWidth -
                bubbleWidth -
                padding
            );
        const minY =
            padding;
        const maxY =
            Math.max(
                padding,
                screenHeight -
                bubbleHeight -
                padding
            );
        let placed = false;
        let finalX = minX;
        let finalY = minY;
        for (
            let attempt = 0;
            attempt < maxAttempts;
            attempt++
        ) {
            const x =
                minX +
                Math.random() *
                Math.max(
                    1,
                    maxX - minX
                );
            const y =
                minY +
                Math.random() *
                Math.max(
                    1,
                    maxY - minY
                );
            const candidate = {
                left: x,
                right:
                    x +
                    bubbleWidth,
                top: y,
                bottom:
                    y +
                    bubbleHeight
            };
            if (
                overlapsRsvp(candidate)
            ) {
                continue;
            }
            let collision = false;
            for (
                const existing
                of placedBubbles
            ) {
                if (
                    rectanglesOverlap(
                        candidate,
                        existing
                    )
                ) {
                    collision = true;
                    break;
                }
            }
            if (!collision) {
                finalX = x;
                finalY = y;
                placed = true;
                placedBubbles.push(
                    candidate
                );
                break;
            }
        }
        if (!placed) {
            let bestX = minX;
            let bestY = minY;
            let lowestCollision =
                Infinity;
            for (
                let attempt = 0;
                attempt < 300;
                attempt++
            ) {
                const x =
                    minX +
                    Math.random() *
                    Math.max(
                        1,
                        maxX - minX
                    );
                const y =
                    minY +
                    Math.random() *
                    Math.max(
                        1,
                        maxY - minY
                    );
                const candidate = {
                    left: x,
                    right:
                        x +
                        bubbleWidth,
                    top: y,
                    bottom:
                        y +
                        bubbleHeight
                };
                if (
                    overlapsRsvp(candidate)
                ) {
                    continue;
                }
                let collisionArea = 0;
                for (
                    const existing
                    of placedBubbles
                ) {
                    const overlapWidth =
                        Math.max(
                            0,
                            Math.min(
                                candidate.right,
                                existing.right
                            ) -
                            Math.max(
                                candidate.left,
                                existing.left
                            )
                        );
                    const overlapHeight =
                        Math.max(
                            0,
                            Math.min(
                                candidate.bottom,
                                existing.bottom
                            ) -
                            Math.max(
                                candidate.top,
                                existing.top
                            )
                        );
                    collisionArea +=
                        overlapWidth *
                        overlapHeight;
                }
                if (
                    collisionArea <
                    lowestCollision
                ) {
                    lowestCollision =
                        collisionArea;
                    bestX = x;
                    bestY = y;
                }
            }
            finalX = bestX;
            finalY = bestY;
            placedBubbles.push({
                left: finalX,
                right:
                    finalX +
                    bubbleWidth,
                top: finalY,
                bottom:
                    finalY +
                    bubbleHeight
            });
        }
        bubble.style.left =
            `${finalX}px`;
        bubble.style.top =
            `${finalY}px`;
        bubble.style.setProperty(
            "--rotation",
            `${Math.random() * 10 - 5}deg`
        );
        bubble.style.setProperty(
            "--duration",
            `${3 + Math.random() * 3}s`
        );
        bubble.style.visibility =
            "visible";
    });
}

/* =========================================================
   RSVP MODAL
========================================================= */
const rsvpButton =
    document.getElementById(
        "rsvpButton"
    );
const rsvpModal =
    document.getElementById(
        "rsvpModal"
    );
const closeModal =
    document.getElementById(
        "closeModal"
    );
const modalOverlay =
    document.querySelector(
        ".modal-overlay"
    );

if (rsvpButton && rsvpModal) {
    rsvpButton.addEventListener(
        "click",
        () => {
            rsvpModal.classList.remove(
                "hidden"
            );
        }
    );
}

if (closeModal) {
    closeModal.addEventListener(
        "click",
        closeRsvp
    );
}

if (modalOverlay) {
    modalOverlay.addEventListener(
        "click",
        event => {
            if (
                event.target ===
                modalOverlay
            ) {
                closeRsvp();
            }
        }
    );
}

function closeRsvp() {
    if (!rsvpModal) {
        return;
    }
    rsvpModal.classList.add(
        "hidden"
    );
}

/* =========================================================
   RSVP SUBMISSION
========================================================= */
const rsvpForm =
    document.getElementById(
        "rsvpForm"
    );

if (rsvpForm) {
    rsvpForm.addEventListener(
        "submit",
        async function(event) {
            event.preventDefault();
            const nameInput =
                document.getElementById(
                    "guestName"
                );
            const emailInput =
                document.getElementById(
                    "guestEmail"
                );
            const attendanceInput =
                document.querySelector(
                    'input[name="attendance"]:checked'
                );
            const message =
                document.getElementById(
                    "rsvpMessage"
                );
            const name =
                nameInput
                    ? nameInput.value.trim()
                    : "";
            const email =
                emailInput
                    ? emailInput.value.trim()
                    : "";
            const attendance =
                attendanceInput
                    ? attendanceInput.value
                    : "";
            if (!name) {
                if (message) {
                    message.textContent =
                        "Please enter your name.";
                }
                return;
            }
            if (!email) {
                if (message) {
                    message.textContent =
                        "Please enter your email.";
                }
                return;
            }
            if (!attendance) {
                if (message) {
                    message.textContent =
                        "Please select Yes or No.";
                }
                return;
            }
            if (message) {
                message.textContent =
                    "Sending...";
            }
            const success =
                await sendToGoogleSheet({
                    type:
                        "rsvp",
                    name: name,
                    attendance: attendance,
                    email: email
                });
            if (success) {
                if (message) {
                    message.textContent =
                        "Thank you! Your RSVP has been received ♡";
                }
                rsvpForm.reset();
                setTimeout(
                    () => {
                        closeRsvp();
                    },
                    1800
                );
            } else {
                if (message) {
                    message.textContent =
                        "Something went wrong. Please try again.";
                }
            }
        }
    );
}