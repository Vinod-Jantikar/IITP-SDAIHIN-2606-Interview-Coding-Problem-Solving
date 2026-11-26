const studyMaterial = document.getElementById("studyMaterial");
const analysisLevel = document.getElementById("level");
const analyzBtn = document.getElementById("analyzeBtn");
const status = document.getElementById("status");
const result = document.getElementById("result");

const summary = document.getElementById("summary");
const keyPoints = document.getElementById("keyPoints");
const questions = document.getElementById("questions");

analyzBtn.addEventListener("click", async () => {
    // # Get the Input Values 
    const material = studyMaterial.value.trim();
    const level = analysisLevel.value;

    // # Validate the Input Values
    if(!material) {
        status.textContent = "Please enter the study material.";
        return;
    }

    try{
        const response = await fetch("/api/analyze", {
            mathod: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ material, level })
        })

        const data = await response.json();

        summary.textContent = data.summary;

        keyPoints.innerHTML = "";

        data.key_concepts.forEach((point, index) => {

            const div = document.createElement("div");

            const heading = document.createElement("h3");
            heading.textContent =(index + 1) + ". " + point.concept;

            const explanation = document.createElement("p");
            explanation.textContent = point.explanation;

            div.appendChild(heading);
            div.appendChild(explanation);

            keyPoints.appendChild(div);

        })

        questions.innerHTML = "";
        data.questions.forEach((question, index) => {

            const div = document.createElement("div");

            const question = document.createElement("p");
            question.textContent = (index + 1) + ". " + question.question;

            const difficulty = document.createElement("p");
            difficulty.textContent = "Difficulty: " + question.difficulty;

            div.appendChild(question);
            div.appendChild(difficulty);

            questions.appendChild(div);
        });

        status.textContent
    }catch(error) {
        console.error("Error:", error);
        status.textContent = "An error occurred while analyzing the study material.";
    }
})


