const topicInput = document.getElementById("topic")
const difficultySelect = document.getElementById("difficulty")
const generateBtn = document.getElementById("generateBtn")
const messageDiv = document.getElementById("message")
const questionDiv = document.getElementById("questions")

function showMessage(text, className) {
    messageDiv.textContent = text;
    messageDiv.className = className
}

function clearMessage() {
    showMessage("", "")
}

function setLoading(isLoading) {
    generateBtn.disabled = isLoading

    if (isLoading) {
        showMessage("Generating the interview questions...", "loading")
    } else {
        clearMessage()
    }
}


// PROMPT CONSTRUCTION

function buildPrompts(topic, difficulty) {
    const system =
        "You are an experienced technical interviewer. " +
        "You always reply with valid JSON only. No markdown, no extra text.";

    const user =
        `Generate 5 interview questions on the topic "${topic}" at ${difficulty} difficulty.\n` +
        `Include a mix of conceptual and practical questions.\n` +
        `Return JSON in exactly this format:\n` +
        `{\n` +
        `  "questions": [\n` +
        `    { "question": "string", "type": "conceptual" },\n` +
        `    { "question": "string", "type": "practical" }\n` +
        `  ]\n` +
        `}\n` +
        `"type" must be either "conceptual" or "practical".`;

    return { system, user };
}


async function fetchQuestions(topic, difficulty) {
    const { system, user } = buildPrompts(topic, difficulty)

    const response = await fetch("/api/generate", {
        method: "POST",
        headers: {"Content-Type" : "application/json"},
        body: JSON.stringify({system, user})
    });

    if(response.status === 429) {
        throw new Error("Too many requests. Please wait a moment and try again")
    }

    if(!response.ok){
        throw new Error("Request failed (status " + response.status + "). Please try again")
    }

    const data = await response.json();

    return data.text

}


function parseQuestions(text) {
    const cleaned = text.replace(/```json|```/g, "").trim()

    let parsed;

    try {
        parsed = JSON.parse(cleaned)
    } catch (error) {
        throw new Error("The AI returned an invalid response. Please try again")
    }

    if(!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0){
        throw new Error("The AI response did not contain  any questions. Please try again")
    }

    return parsed.questions
}


// ------------------- RENDER ------------
function renderQuestions(questions) {
    questionDiv.innerHTML = "";

    questions.forEach((q, index) => {

        const card = document.createElement("div")
        card.className = "card"

        const title = document.createElement("h3")
        title.textContent = "Question " + (index + 1)
        
        const text = document.createElement("p")
        text.textContent = q.question

        const type = document.createElement("div")
        type.className = "type"

        const typeText = String(q.type || "unknown")
        type.textContent = "Type: " + typeText.charAt(0).toUpperCase() + typeText.slice(1)


        card.append(title, text, type)
        questionDiv.appendChild(card)
    });
}



async function handleGenerate(){
    const topic = topicInput.value.trim()
    const difficulty = difficultySelect.value

    if(!topic){
        showMessage("Please enter a topic before generating the questions");
        return
    }

    questionDiv.innerHTML = "";
    setLoading(true)

    try {
        const text = await fetchQuestions(topic, difficulty);
        const questions = parseQuestions(text);

        setLoading(false);
        renderQuestions(questions)
        generateBtn.textContent = "Generate Another Set"

    } catch (error) {
        generateBtn.disabled = false;
        showMessage(error.message || "Something went wrong")
    }

}

generateBtn.addEventListener("click", handleGenerate)