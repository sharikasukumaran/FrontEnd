
document.addEventListener("DOMContentLoaded", () => {

    // Check whether the logged-in user is a Lab Technician
    if (!CME.requireRole("LAB_TECHNICIAN")) return;

    CME.setShell();

    // Get patients and lab requests from LocalStorage
    const patients = () => CME.read(CME.KEYS.patients);
    const labs = () => CME.read(CME.KEYS.labs);

    // Display lab requests and update dashboard information
    function render() {
        const ps = patients();
        const ls = labs();

        // Populate patient dropdown
        CME.el("labPatient").innerHTML =
            '<option value="">Select patient</option>' +
            ps.map(p =>
                `<option value="${p.id}">${CME.escapeHTML(p.name)} — ${p.mmrId}</option>`
            ).join("");

        // Update dashboard counts
        CME.el("labTotal").textContent = ls.length;
        CME.el("labPending").textContent =
            ls.filter(x => x.status === "PENDING").length;
        CME.el("labCompleted").textContent =
            ls.filter(x => x.status === "COMPLETED").length;

        // Display lab request table
        CME.el("labRows").innerHTML = ls.length
            ? ls.slice().reverse().map(l => {

                const p = ps.find(x => x.id === l.patientId) || {};

                // Show result if completed, otherwise show action buttons
                let action = l.status === "COMPLETED"
                    ? CME.escapeHTML(l.result || "—")
                    : `<button class="action-btn" data-action="progress" data-id="${l.id}">Start</button>
                       <button class="action-btn" data-action="result" data-id="${l.id}">Enter result</button>`;

                return `
                    <tr>
                        <td>${CME.escapeHTML(p.name || "Unknown")}</td>
                        <td>${p.mmrId || "—"}</td>
                        <td>${CME.escapeHTML(l.testName)}</td>
                        <td>${CME.statusBadge(l.status)}</td>
                        <td>${action}</td>
                    </tr>
                `;
            }).join("")
            : '<tr><td colspan="5" class="empty">No test requests.</td></tr>';
    }

    // Handle new lab request form submission
    CME.el("labForm").addEventListener("submit", e => {
        e.preventDefault();

        const f = e.currentTarget;

        // Clear previous validation errors
        CME.clearErrors(f);

        let ok = true;

        // Get form values
        const patientId = CME.el("labPatient").value;
        const testName = CME.el("testName").value.trim();

        // Validate patient selection
        if (!patientId) {
            CME.error(f, "labPatient", "Select a patient.");
            ok = false;
        }

        // Validate test name
        if (testName.length < 2) {
            CME.error(f, "testName", "Enter a valid test name.");
            ok = false;
        }

        // Stop if validation fails
        if (!ok) return;

        // Add new lab request
        const ls = labs();

        ls.push({
            id: crypto.randomUUID(),
            patientId,
            testName,
            status: "PENDING",
            createdAt: new Date().toISOString()
        });

        // Save lab requests in LocalStorage
        CME.write(CME.KEYS.labs, ls);

        // Reset form and refresh dashboard
        f.reset();
        render();

        CME.toast("Lab request added.");
    });

    // Handle Start and Enter Result button clicks
    CME.el("labRows").addEventListener("click", e => {

        // Find the clicked action button
        const b = e.target.closest("button[data-action]");

        if (!b) return;

        const ls = labs();
        const l = ls.find(x => x.id === b.dataset.id);

        if (!l) return;

        // Mark test as in progress
        if (b.dataset.action === "progress") {

            l.status = "IN_PROGRESS";

            CME.write(CME.KEYS.labs, ls);
            render();

            CME.toast("Test marked in progress.");

        } else {

            // Ask the Lab Technician to enter the result
            const result = prompt("Enter the test result:");

            if (result === null) return;

            // Validate test result
            if (result.trim().length < 2) {
                CME.toast("Please enter a valid result.");
                return;
            }

            // Save test result and completion details
            l.result = result.trim();
            l.status = "COMPLETED";
            l.completedAt = new Date().toISOString();

            CME.write(CME.KEYS.labs, ls);
            render();

            CME.toast("Test result saved.");
        }
    });

    // Refresh button
    CME.el("refreshLab").addEventListener("click", render);

    // Display data when the page first loads
    render();

});

