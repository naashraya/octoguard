chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === "complete" && tab.url?.startsWith("http")) {
        checkWebsiteSafety(tab);
    }
});

async function checkWebsiteSafety(tab) {
    const apiKey = "DUMMY_API_KEY"; // replace with your own if needed
    const apiUrl = `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${apiKey}`;

    const body = {
        client: {
            clientId: "octoguard",
            clientVersion: "1.0"
        },
        threatInfo: {
            threatTypes: [
                "MALWARE",
                "SOCIAL_ENGINEERING",
                "UNWANTED_SOFTWARE",
                "POTENTIALLY_HARMFUL_APPLICATION"
            ],
            platformTypes: ["ANY_PLATFORM"],
            threatEntryTypes: ["URL"],
            threatEntries: [{ url: tab.url }]
        }
    };

    try {
        const response = await fetch(apiUrl, {
            method: "POST",
            body: JSON.stringify(body)
        });
        const data = await response.json();

        let status = "safe";
        if (data && data.matches) {
            status = "unsafe";
        }

        chrome.tabs.sendMessage(tab.id, { status, url: tab.url });
    } catch (error) {
        console.error("Error checking site:", error);
        chrome.tabs.sendMessage(tab.id, { status: "moderate", url: tab.url });
    }
}


chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "checkSiteSafety") {
        const url = message.url;

        // --- Dummy safety simulation for demo ---
        // You can later replace this with actual fetch to Safe Browsing API
        const safetyLevels = ["safe", "moderate", "unsafe"];
        const randomLevel = safetyLevels[Math.floor(Math.random() * safetyLevels.length)];

        // Simulate delay like a real API call
        setTimeout(() => {
            sendResponse({ status: randomLevel });
        }, 1000);

        return true; // keep message channel open for async response
    }
});
