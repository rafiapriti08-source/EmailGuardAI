
// Switch between the two scanners
const emailTab = document.getElementById("emailTab");
const messageTab = document.getElementById("messageTab");

const emailScanner = document.getElementById("emailScanner");
const messageScanner = document.getElementById("messageScanner");

emailTab.addEventListener("click", function () {
    emailScanner.hidden = false;
    messageScanner.hidden = true;

    emailTab.classList.add("active");
    messageTab.classList.remove("active");
});

messageTab.addEventListener("click", function () {
    emailScanner.hidden = true;
    messageScanner.hidden = false;

    messageTab.classList.add("active");
    emailTab.classList.remove("active");
});


// Safely create text elements
function addElement(parent, tag, content, className) {
    const element = document.createElement(tag);

    element.textContent = content;

    if (className) {
        element.className = className;
    }

    parent.appendChild(element);

    return element;
}


// Risk colors
function getRiskColor(risk) {
    const colors = {
        "No Risk Detected": "#22c55e",
        "Low Risk": "#a3e635",
        "Moderate Risk": "#eab308",
        "Suspicious": "#f97316",
        "High Risk": "#ef4444",
        "Unverified": "#94a3b8",
        "Invalid Email": "#ef4444",
        "Potential Spam": "#ef4444",
        "Likely Legitimate": "#22c55e"
    };

    return colors[risk] || "#94a3b8";
}


// Display score and progress bar
function showScore(container, score, color, label) {
    if (score === null) {
        addElement(container, "div", "N/A", "score");
        return;
    }

    addElement(container, "div", label);

    const scoreText = addElement(
        container, "div", score + "/100", "score"
    );

    scoreText.style.color = color;

    const progress = document.createElement("div");
    progress.className = "progress-bar";

    const fill = document.createElement("div");
    fill.className = "progress-fill";
    fill.style.width = Math.max(0, Math.min(100, score)) + "%";
    fill.style.backgroundColor = color;

    progress.appendChild(fill);
    container.appendChild(progress);
}


// Send request to Flask backend
async function sendRequest(url, data) {
    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Unable to complete scan.");
    }

    return result;
}


// Email address scanner
document.getElementById("emailForm").addEventListener(
    "submit", async function (event) {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const output = document.getElementById("emailResult");
        const button = this.querySelector("button");

        output.hidden = false;
        output.textContent = "Scanning email address...";

        button.disabled = true;
        button.textContent = "Scanning...";

        try {
            const data = await sendRequest("/check-email", {
                email: email
            });

            output.textContent = "";

            const color = getRiskColor(data.risk);

            const title = addElement(output, "h3", data.risk);
            title.style.color = color;

            addElement(output, "p", data.email);

            const score = data.risk === "Unverified"
                ? null : data.score;

            showScore(output, score, color, "Estimated Risk Score");

            addElement(output, "h4", "Verification Results");

            data.checks.forEach(function (check) {
                let symbol = "⚠";

                if (check.status === "success") {
                    symbol = "✓";
                } else if (check.status === "danger") {
                    symbol = "✕";
                }

                addElement(
                    output,
                    "div",
                    symbol + " " + check.message,
                    "check-item " + check.status
                );
            });

            addElement(
                output,
                "div",
                "Recommendation: " + data.recommendation,
                "recommendation"
            );

            addElement(
                output,
                "div",
                "Risk scores are estimates, not proof of sender safety.",
                "privacy"
            );

        } catch (error) {
            output.textContent = "";

            addElement(
                output,
                "div",
                error.message,
                "danger"
            );

        } finally {
            button.disabled = false;
            button.textContent = "Scan Email Address";
        }
    }
);


// AI message scanner
document.getElementById("messageForm").addEventListener(
    "submit", async function (event) {

        event.preventDefault();

        const message = document.getElementById("message").value.trim();
        const output = document.getElementById("messageResult");
        const button = this.querySelector("button");

        output.hidden = false;
        output.textContent = "AI is analyzing your message...";

        button.disabled = true;
        button.textContent = "Analyzing...";

        try {
            const data = await sendRequest("/check-message", {
                message: message
            });

            output.textContent = "";

            const color = data.assessment === "Sensitive information requested"
                ? getRiskColor("High Risk") : getRiskColor(data.result);

            const title = addElement(output, "h3", data.assessment);
            addElement(output, "p", data.evidence);
            title.style.color = color;

            showScore(
                output,
                data.score,
                color,
                "Experimental AI Spam Score"
            );

            addElement(
                output,
                "div",
                "Recommendation: " + data.recommendation,
                "recommendation"
            );

            addElement(output, "div", data.note, "privacy");

        } catch (error) {
            output.textContent = "";

            addElement(
                output,
                "div",
                error.message,
                "danger"
            );

        } finally {
            button.disabled = false;
            button.textContent = "Analyze with AI";
        }
    }
);
