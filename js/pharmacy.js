
document.addEventListener("DOMContentLoaded", () => {

    // Check whether the logged-in user is a pharmacist
    if (!CME.requireRole("PHARMACIST")) return;

    // Display user information in the dashboard
    CME.setShell();

    // Get medicine batches from LocalStorage
    const batches = () => CME.read(CME.KEYS.medicines);

    // Check whether a medicine batch is available
    function available(b) {
        return b.expiryDate >= CME.today() && b.quantity > 0;
    }

    // Display medicine stock and dashboard information
    function render() {
        const bs = batches();
        const active = bs.filter(available);
        const names = [...new Set(bs.map(b => b.name.toLowerCase()))];

        // Update dashboard counts
        CME.el("medicineCount").textContent = names.length;

        CME.el("stockCount").textContent = active.reduce(
            (n, b) => n + b.quantity, 0
        );

        CME.el("lowStockCount").textContent = names.filter(name =>
            active.filter(b => b.name.toLowerCase() === name)
                .reduce((n, b) => n + b.quantity, 0) <= 10
        ).length;

        // Display medicine batch details in the table
        CME.el("medicineRows").innerHTML = bs.length
            ? bs.slice().reverse().map(b => `
                <tr>
                    <td><b>${CME.escapeHTML(b.name)}</b></td>
                    <td>${CME.escapeHTML(b.batchNumber)}</td>
                    <td>${CME.formatDate(b.manufactureDate)}</td>
                    <td>${CME.formatDate(b.expiryDate)}</td>
                    <td>
                        ${available(b)
                            ? b.quantity
                            : '<span class="badge danger">Expired / empty</span>'}
                    </td>
                    <td>
                        ${available(b)
                            ? `<button class="action-btn" data-id="${b.id}" data-action="dispense">Dispense</button>`
                            : "—"}
                    </td>
                </tr>
            `).join("")
            : '<tr><td colspan="6" class="empty">No medicine batches added.</td></tr>';

        // Update medicine search results
        searchMedicine();
    }

    // Search medicines and check available stock
    function searchMedicine() {
        const q = CME.el("medicineSearch").value.trim().toLowerCase();
        const result = CME.el("medicineSearchResult");

        if (!q) {
            result.textContent = "Search to check available stock.";
            return;
        }

        const found = batches().filter(b =>
            b.name.toLowerCase().includes(q) && available(b)
        );

        const total = found.reduce((n, b) => n + b.quantity, 0);

        result.innerHTML = found.length
            ? `
                <b>${total} units available</b><br>
                ${found.length} valid batch(es) found.<br>
                ${found.map(b => `
                    ${CME.escapeHTML(b.name)} ·
                    Batch ${CME.escapeHTML(b.batchNumber)} ·
                    Expires ${CME.formatDate(b.expiryDate)} ·
                    ${b.quantity} units
                `).join("<br>")}
            `
            : "<b>No available stock found.</b><br>Check the medicine name or expiry date.";
    }

    // Handle medicine form submission
    CME.el("medicineForm").addEventListener("submit", e => {

        e.preventDefault();

        const f = e.currentTarget;

        // Clear previous validation errors
        CME.clearErrors(f);

        let ok = true;

        // Get values from HTML inputs
        const name = CME.el("medicineName").value.trim();
        const batch = CME.el("batchNumber").value.trim();
        const qty = CME.el("medicineQuantity").value;
        const mfg = CME.el("manufactureDate").value;
        const exp = CME.el("expiryDate").value;

        // Validate medicine name
        if (name.length < 2) {
            CME.error(f, "medicineName", "Enter a valid medicine name.");
            ok = false;
        }

        // Validate batch number
        if (!batch) {
            CME.error(f, "batchNumber", "Batch number is required.");
            ok = false;
        }

        // Validate quantity
        if (!Number.isInteger(Number(qty)) || Number(qty) < 1) {
            CME.error(f, "medicineQuantity", "Quantity must be a positive whole number.");
            ok = false;
        }

        // Validate manufacturing date
        if (!mfg) {
            CME.error(f, "manufactureDate", "Manufacturing date is required.");
            ok = false;
        }

        // Validate expiry date
        if (!exp || !mfg || exp <= mfg) {
            CME.error(f, "expiryDate", "Expiry date must be after manufacturing date.");
            ok = false;
        }

        // Manufacturing date cannot be in the future
        if (mfg > CME.today()) {
            CME.error(f, "manufactureDate", "Manufacturing date cannot be in the future.");
            ok = false;
        }

        // Stop if validation fails
        if (!ok) return;

        // Get existing medicine batches
        const bs = batches();

        // Check for duplicate batch number
        if (bs.some(b => b.batchNumber.toLowerCase() === batch.toLowerCase())) {
            CME.error(f, "batchNumber", "This batch number already exists.");
            return;
        }

        // Add new medicine batch
        bs.push({
            id: crypto.randomUUID(),
            name,
            batchNumber: batch,
            quantity: Number(qty),
            manufactureDate: mfg,
            expiryDate: exp
        });

        // Save updated medicine batches
        CME.write(CME.KEYS.medicines, bs);

        // Reset form and refresh dashboard
        f.reset();
        render();

        CME.toast("Medicine batch added.");
    });

    // Search whenever the user types
    CME.el("medicineSearch").addEventListener("input", searchMedicine);

    // Handle medicine dispensing button clicks
    CME.el("medicineRows").addEventListener("click", e => {

        const b = e.target.closest("button[data-action='dispense']");

        if (!b) return;

        // Find the selected medicine batch
        const bs = batches();
        const item = bs.find(x => x.id === b.dataset.id);

        if (!item || !available(item)) return;

        // Ask how many units should be dispensed
        const qty = Number(prompt(
            `Available: ${item.quantity}. Enter quantity to dispense:`
        ));

        // Validate dispensing quantity
        if (!Number.isInteger(qty) || qty < 1 || qty > item.quantity) {
            CME.toast("Enter a valid quantity within available stock.");
            return;
        }

        // Reduce available medicine quantity
        item.quantity -= qty;

        // Save updated stock
        CME.write(CME.KEYS.medicines, bs);

        // Get existing dispensing records
        const records = CME.read(CME.KEYS.dispensing);

        // Add a new dispensing record
        records.push({
            id: crypto.randomUUID(),
            medicine: item.name,
            batchNumber: item.batchNumber,
            quantity: qty,
            date: new Date().toISOString()
        });

        // Save dispensing records
        CME.write(CME.KEYS.dispensing, records);

        // Refresh dashboard and display notification
        render();

        CME.toast(`${qty} unit(s) dispensed.`);
    });

    // Refresh button
    CME.el("refreshPharmacy").addEventListener("click", render);

    // Display initial pharmacy dashboard
    render();

});

