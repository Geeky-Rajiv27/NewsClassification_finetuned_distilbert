console.log("JavaScript file loaded successfully!");
// Replace this with your actual Hugging Face Space URL.
const API_URL = "https://geeky-rajiv27-project-1-space.hf.space/api/predict";

// Selecting HTML elements
const form = document.getElementById("predictionForm");
const newsText = document.getElementById("newsText");

const predictBtn = document.getElementById("predictBtn");
const buttonText = document.getElementById("buttonText");
const loader = document.getElementById("loader");

const clearBtn = document.getElementById("clearBtn");
const charCount = document.getElementById("charCount");

const resultSection = document.getElementById("resultSection");
const categoryResult = document.getElementById("categoryResult");
const confidenceValue = document.getElementById("confidenceValue");
const confidenceBar = document.getElementById("confidenceBar");

const errorMessage = document.getElementById("errorMessage");


// Character counter
newsText.addEventListener("input", () => {
    charCount.textContent =
        `${newsText.value.length} / 10000 characters`;
});


// Clear text
clearBtn.addEventListener("click", () => {
    newsText.value = "";
    charCount.textContent = "0 / 10000 characters";

    resultSection.classList.add("hidden");
    errorMessage.classList.add("hidden");
});


// Handle form submission
form.addEventListener("submit", async (event) => {

    event.preventDefault();

    const text = newsText.value.trim();

    if (text.length < 5) {
        showError("Please enter at least 5 characters.");
        return;
    }

    // Show loading state
    setLoading(true);

    resultSection.classList.add("hidden");
    errorMessage.classList.add("hidden");

    try {

        // Send request to FastAPI backend
        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                text: text
            })

        });

        // Handle unsuccessful HTTP responses
        if (!response.ok) {
            throw new Error(
                `API request failed with status ${response.status}`
            );
        }

        // Convert response into JavaScript object
        const data = await response.json();

        // Display prediction
        displayResult(data);

    } catch (error) {

        console.error("Prediction error:", error);

        showError(
            "Unable to connect to the prediction API. Please try again."
        );

    } finally {

        // Hide loading state
        setLoading(false);

    }

});


// Display prediction result
function displayResult(data) {

    categoryResult.textContent = data.predicted_category;

    const confidence = Number(data.confidence);

    if (!Number.isFinite(confidence)) {
        showError("The API returned an invalid confidence score.");
        return;
    }

    // Keep the displayed percentage within 0–100
    const safeConfidence = Math.min(
        100,
        Math.max(0, confidence)
    );

    confidenceValue.textContent =
        `${safeConfidence.toFixed(2)}%`;

    confidenceBar.style.width =
        `${safeConfidence}%`;

    resultSection.classList.remove("hidden");

}


// Show error message
function showError(message) {

    errorMessage.textContent = message;

    errorMessage.classList.remove("hidden");

}


// Manage loading state
function setLoading(isLoading) {

    predictBtn.disabled = isLoading;

    buttonText.textContent = isLoading
        ? "Classifying..."
        : "Classify News";

    loader.classList.toggle("hidden", !isLoading);

}
