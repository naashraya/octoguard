document.addEventListener("DOMContentLoaded", () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const url = tabs[0].url;
        document.getElementById("statusText").textContent = "Checking site safety...";
        checkSafety(url);
    });
});

async function checkSafety(url) {
    const apiKey = "DUMMY_API_KEY";
    const apiUrl = `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${apiKey}`;

    const body = {
        client: { clientId: "octoguard", clientVersion: "1.0" },
        threatInfo: {
            threatTypes: ["MALWARE", "SOCIAL_ENGINEERING"],
            platformTypes: ["ANY_PLATFORM"],
            threatEntryTypes: ["URL"],
            threatEntries: [{ url }]
        }
    };

    try {
        const response = await fetch(apiUrl, {
            method: "POST",
            body: JSON.stringify(body)
        });
        const data = await response.json();

        const statusBox = document.getElementById("statusBox");
        const statusText = document.getElementById("statusText");
        const explanation = document.getElementById("explanation");

        if (data && data.matches) {
            statusBox.querySelector(".dot").className = "dot unsafe";
            statusText.textContent = "Unsafe";
            explanation.textContent = "⚠️ This website is reported as unsafe or contains potential threats.";
        } else {
            statusBox.querySelector(".dot").className = "dot safe";
            statusText.textContent = "Safe";
            explanation.textContent = "✅ No threats found. This site appears to be safe.";
        }
    } catch (error) {
        const statusBox = document.getElementById("statusBox");
        statusBox.querySelector(".dot").className = "dot moderate";
        document.getElementById("statusText").textContent = "Moderate";
        document.getElementById("explanation").textContent =
            "⚠️ Unable to verify site safety. Please proceed with caution.";
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    const statusDot = document.getElementById("status-dot");
    const statusText = document.getElementById("status-text");
    const explanation = document.getElementById("explanation");

    // Get current active tab URL
    let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const url = tab.url;

    // Request background to check safety
    chrome.runtime.sendMessage({ action: "checkSiteSafety", url }, (response) => {
        if (!response) return;

        const { status } = response;
        updateUI(status);
    });

    function updateUI(status) {
        statusDot.classList.remove("safe", "moderate", "unsafe");
        statusDot.classList.add(status);

        switch (status) {
            case "safe":
                statusText.textContent = "Safe";
                explanation.textContent =
                    "This website is verified and appears secure. You can browse safely.";
                break;
            case "moderate":
                statusText.textContent = "Moderate Risk";
                explanation.textContent =
                    "Some suspicious indicators were detected. Proceed with caution.";
                break;
            case "unsafe":
                statusText.textContent = "Unsafe";
                explanation.textContent =
                    "This site may contain phishing or malware threats. Avoid sharing any data.";
                break;
        }
    }
});
