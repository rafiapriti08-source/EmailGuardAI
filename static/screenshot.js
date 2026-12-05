
const screenshotInput = document.getElementById("screenshotInput");
const screenshotPreview = document.getElementById("screenshotPreview");
const extractButton = document.getElementById("extractButton");
const ocrStatus = document.getElementById("ocrStatus");
const extractedContent = document.getElementById("extractedContent");
const extractedEmail = document.getElementById("extractedEmail");
const extractedMessage = document.getElementById("extractedMessage");
const analyzeScreenshot = document.getElementById("analyzeScreenshot");
const screenshotResult = document.getElementById("screenshotResult");

let selectedImage = null;
let previewURL = null;

// Select and preview screenshot
screenshotInput.addEventListener("change", function () {
    const file = this.files[0];

    selectedImage = null;
    extractedContent.hidden = true;
    screenshotResult.hidden = true;
    screenshotPreview.hidden = true;
    extractedEmail.value = "";
    extractedMessage.value = "";

    if (previewURL) {
        URL.revokeObjectURL(previewURL);
        previewURL = null;
    }

    if (!file) {
        ocrStatus.textContent = "";
        return;
    }

    if (!["image/png", "image/jpeg"].includes(file.type)) {
        ocrStatus.textContent = "Please select a PNG or JPEG image.";
        this.value = "";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        ocrStatus.textContent = "Image must be smaller than 5 MB.";
        this.value = "";
        return;
    }

    selectedImage = file;
    previewURL = URL.createObjectURL(file);

    screenshotPreview.src = previewURL;
    screenshotPreview.hidden = false;

    ocrStatus.textContent = "Screenshot selected successfully.";
});


// Extract text using OCR
extractButton.addEventListener("click", async function () {
    if (!selectedImage) {
        ocrStatus.textContent = "Please select a screenshot first.";
        return;
    }

    extractButton.disabled = true;
    screenshotInput.disabled = true;
    analyzeScreenshot.disabled = true;
    extractedContent.hidden = true;
    screenshotResult.hidden = true;

    ocrStatus.textContent = "Reading your screenshot...";

    let worker;

    try {
        worker = await Tesseract.createWorker("eng", 1, {
            logger: function (message) {
                if (message.status === "recognizing text") {
                    ocrStatus.textContent =
                        "Extracting text: " +
                        Math.round(message.progress * 100) + "%";
                }
            }
        });

        const result = await worker.recognize(selectedImage);
        const text = result.data.text.trim();

        if (!text) {
            throw new Error("No readable text found.");
        }

        const emails = text.match(
            /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g
        );

        extractedEmail.value = emails ? emails[0] : "";
        extractedMessage.value = text.slice(0, 10000);

        extractedContent.hidden = false;

        ocrStatus.textContent =
            "Text extracted! Verify the sender address and remove private details before analyzing.";

    } catch (error) {
        ocrStatus.textContent =
            "Unable to read screenshot. Try a clearer image.";

    } finally {
        if (worker) {
            await worker.terminate();
        }

        extractButton.disabled = false;
        screenshotInput.disabled = false;
        analyzeScreenshot.disabled = false;
    }
});


// Safely display results
function addScreenshotResult(tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;

    if (className) {
        element.className = className;
    }

    screenshotResult.appendChild(element);
    return element;
}


// Analyze reviewed email and message
analyzeScreenshot.addEventListener("click", async function () {
    const email = extractedEmail.value.trim();
    const message = extractedMessage.value.trim();

    screenshotResult.hidden = false;
    screenshotResult.textContent = "";

    if (!email && !message) {
        screenshotResult.textContent =
            "Please provide an email address or message.";
        return;
    }

    analyzeScreenshot.disabled = true;
    extractButton.disabled = true;
    screenshotInput.disabled = true;

    ocrStatus.textContent = "Analyzing reviewed text...";

    try {
        if (email) {
            addScreenshotResult("h4", "Email Address Assessment");

            const response = await fetch("/check-email", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email: email })
            });

            const data = await response.json();

            if (!response.ok) {
                addScreenshotResult("p",
                    data.error || "Email verification unavailable.",
                    "warning");
            } else {
                const title = addScreenshotResult("h3", data.risk);

                title.style.color = getRiskColor(data.risk);

                addScreenshotResult("p",
                    "Risk Score: " +
                    (data.score === null || data.risk === "Unverified"
                        ? "N/A" : data.score + "/100"));

                data.checks.forEach(function (check) {
                    addScreenshotResult(
                        "div",
                        check.message,
                        "check-item " + check.status
                    );
                });

                addScreenshotResult(
                    "div",
                    data.recommendation,
                    "recommendation"
                );
            }
        }

        if (message) {
            addScreenshotResult("h4", "AI Message Assessment");

            const response = await fetch("/check-message", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ message: message })
            });

            const data = await response.json();

            if (!response.ok) {
                addScreenshotResult("p",
                    data.error || "Message analysis unavailable.",
                    "warning");
            } else {
                const title = addScreenshotResult("h3", data.result);

                title.style.color = getRiskColor(data.result);

                addScreenshotResult(
                    "p",
                    "Experimental AI Spam Score: " + data.score + "/100"
                );

                addScreenshotResult(
                    "div",
                    data.recommendation,
                    "recommendation"
                );
            }
        }

        
if (message) {
    const warnings = detectWarningSigns(message);

    addScreenshotResult("h4", "Detected Warning Signs");

    if (warnings.length > 0) {
        warnings.forEach(function (warning) {
            addScreenshotResult(
                "div",
                "⚠ " + warning,
                "check-item warning"
            );
        });

        addScreenshotResult(
            "div",
            "Verify the message independently before responding or sharing sensitive information.",
            "recommendation"
        );

    } else {
        addScreenshotResult(
            "p",
            "No common warning patterns detected. This does not guarantee safety."
        );
    }
}

 
addScreenshotResult("h4", "Overall Safety Recommendation");

const warningSigns = message
    ? detectWarningSigns(message)
    : [];

if (warningSigns.length > 0) {

    addScreenshotResult(
        "div",
        "⚠ Potential warning signs detected. Do not respond or share sensitive information until you verify the sender independently.",
        "recommendation"
    );

} else {

    addScreenshotResult(
        "div",
        "Review both assessment results. Even if the message appears legitimate, verify the sender through official college channels before taking action.",
        "recommendation"
    );

}
       
addScreenshotResult("h4", "Student Safety Guidance");

        addScreenshotResult(
            "p",
            "Never click suspicious links, download unknown attachments, or share passwords or banking information."
        );

        addScreenshotResult(
            "p",
            "Verify suspicious job, scholarship, or financial aid offers through your college's official website or IT department."
        );

        addScreenshotResult(
            "p",
            "OCR and AI predictions may contain errors. A low risk result does not guarantee safety.",
            "privacy"
        );

        ocrStatus.textContent = "Analysis completed.";

    } catch (error) {
        ocrStatus.textContent =
            "Analysis could not be completed. Please try again.";

    } finally {
        analyzeScreenshot.disabled = false;
        extractButton.disabled = false;
        screenshotInput.disabled = false;
    }
});
