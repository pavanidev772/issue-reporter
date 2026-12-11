
// =====================================
// ISSUE REPORTER APPLICATION
// =====================================

// Get HTML elements
const issueForm = document.getElementById("issueForm");
const issuesList = document.getElementById("issuesList");

const getLocationBtn = document.getElementById("getLocation");
const locationInput = document.getElementById("location");
const locationStatus = document.getElementById("locationStatus");

// Store current coordinates
let currentCoordinates = null;

// Load saved issues
let issues = JSON.parse(localStorage.getItem("issues") || "[]");

// =====================================
// INITIALIZE MAP
// =====================================

let map = null;
let markers = [];

if (typeof L !== "undefined") {

    map = L.map("map").setView([20.5937, 78.9629], 5);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

} else {
    document.getElementById("map").textContent =
        "Map could not load. Please check your internet connection.";
}

// =====================================
// GET CURRENT LOCATION
// =====================================

getLocationBtn.addEventListener("click", function () {

    if (!navigator.geolocation) {
        locationStatus.textContent =
            "Your browser does not support location detection.";
        return;
    }

    locationStatus.textContent = "Detecting location...";

    navigator.geolocation.getCurrentPosition(

        function (position) {

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            currentCoordinates = {
                latitude: latitude,
                longitude: longitude
            };

            locationInput.value =
                `${latitude}, ${longitude}`;

            locationStatus.textContent =
                "Location detected successfully!";

            if (map) {
                map.setView([latitude, longitude], 15);
            }
        },

        function () {

            locationStatus.textContent =
                "Location unavailable. Please enter the location manually.";

        }
    );

});

// If user manually edits the location, don't use old coordinates.
locationInput.addEventListener("input", function () {
    currentCoordinates = null;
});

// =====================================
// SUBMIT ISSUE
// =====================================

issueForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const title = document.getElementById("title").value.trim();

    const description =
        document.getElementById("description").value.trim();

    const category = document.getElementById("category").value;

    const priority = document.getElementById("priority").value;

    const location = locationInput.value.trim();

    if (!title || !description || !location) {
        alert("Please complete all required fields.");
        return;
    }

    const newIssue = {

        id: Date.now(),

        title: title,

        description: description,

        category: category,

        priority: priority,

        location: location,

        latitude: currentCoordinates
            ? currentCoordinates.latitude
            : null,

        longitude: currentCoordinates
            ? currentCoordinates.longitude
            : null,

        status: "Pending",

        date: new Date().toLocaleString()

    };

    issues.push(newIssue);

    saveIssues();

    displayIssues();

    updateDashboard();

    displayMapMarkers();

    issueForm.reset();

    currentCoordinates = null;

    locationStatus.textContent = "";

    alert("Issue submitted successfully!");

});

// =====================================
// SAVE ISSUES
// =====================================

function saveIssues() {

    localStorage.setItem("issues", JSON.stringify(issues));

}

// =====================================
// DISPLAY ISSUES
// =====================================

function displayIssues() {

    issuesList.innerHTML = "";

    if (issues.length === 0) {

        issuesList.innerHTML =
            '<p class="empty">No issues reported yet.</p>';

        return;
    }

    issues.forEach(function (issue) {

        const card = document.createElement("div");

        card.className = "issue-item";

        const heading = document.createElement("h3");

        heading.textContent = issue.title;

        card.appendChild(heading);

        const details = [
            ["Description", issue.description],
            ["Category", issue.category],
            ["Priority", issue.priority],
            ["Location", issue.location],
            ["Date", issue.date]
        ];

        details.forEach(function (detail) {

            const paragraph = document.createElement("p");

            paragraph.textContent =
                detail[0] + ": " + detail[1];

            card.appendChild(paragraph);

        });

        // Status dropdown
        const statusLabel = document.createElement("label");

        statusLabel.textContent = "Issue Status";

        const statusSelect = document.createElement("select");

        ["Pending", "In Progress", "Resolved"].forEach(function (status) {

            const option = document.createElement("option");

            option.value = status;
            option.textContent = status;

            if (issue.status === status) {
                option.selected = true;
            }

            statusSelect.appendChild(option);

        });

        statusSelect.addEventListener("change", function () {

            issue.status = statusSelect.value;

            saveIssues();

            updateDashboard();

        });

        card.appendChild(statusLabel);

        card.appendChild(statusSelect);

        issuesList.appendChild(card);

    });

}

// =====================================
// UPDATE DASHBOARD STATISTICS
// =====================================

function updateDashboard() {

    document.getElementById("totalCount").textContent =
        issues.length;

    document.getElementById("pendingCount").textContent =
        issues.filter(issue => issue.status === "Pending").length;

    document.getElementById("progressCount").textContent =
        issues.filter(issue => issue.status === "In Progress").length;

    document.getElementById("resolvedCount").textContent =
        issues.filter(issue => issue.status === "Resolved").length;

}

// =====================================
// DISPLAY MAP MARKERS
// =====================================

function displayMapMarkers() {

    if (!map) return;

    // Remove old markers
    markers.forEach(function (marker) {
        map.removeLayer(marker);
    });

    markers = [];

    // Add markers for issues with coordinates
    issues.forEach(function (issue) {

        if (
            typeof issue.latitude !== "number" ||
            typeof issue.longitude !== "number"
        ) {
            return;
        }

        const marker = L.marker([
            issue.latitude,
            issue.longitude
        ]).addTo(map);

        marker.bindPopup(
            "<b>" +
            escapeHTML(issue.title) +
            "</b><br>Status: " +
            escapeHTML(issue.status)
        );

        markers.push(marker);

    });

}

// Escape text before inserting it into popup HTML
function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function (character) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}

// =====================================
// LOAD APPLICATION
// =====================================

displayIssues();

updateDashboard();

displayMapMarkers();
