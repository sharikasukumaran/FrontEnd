//immediately invoked function.
const CME = (() => {

    // Storage keys
    const KEYS = {
        users: "cme_users",
        patients: "cme_patients",
        appointments: "cme_appointments",
        labs: "cme_lab_requests",
        medicines: "cme_medicine_batches",
        dispensing: "cme_dispensing"
    };

    // Demo login users
    const demoUsers = [
        {
            username: "receptionist",
            password: "demo123",
            name: "receptionist",
            role: "RECEPTIONIST",
            roleId: 1
        },
        {
            username:"doctor",
            password:"demo123",
            name:"Dr. Nimmy",
            role: "DOCTOR",
            roleId: 2
        },
        {
            username: "labtechnician",
            password: "demo123",
            name: "Ameen",
            role: "LAB_TECHNICIAN",
            roleId: 3
        },
        {
            username: "pharmacist",
            password: "demo123",
            name: "Jithin",
            role: "PHARMACIST",
            roleId: 4
        }
    ];

    // Read data from LocalStorage
    function read(key, fallback = []) {
        try {
            return JSON.parse(localStorage.getItem(key)) ?? fallback;
        } catch {
            return fallback;
        }
    }

    // Save data to LocalStorage
    function write(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    // Initialize LocalStorage with demo data
    function seed() {
        if (!localStorage.getItem("cme_seeded")) {
            write(KEYS.users, demoUsers);
            write(KEYS.patients, []);
            write(KEYS.appointments, []);
            write(KEYS.labs, []);
            write(KEYS.medicines, []);
            write(KEYS.dispensing, []);

            localStorage.setItem("cme_seeded", "yes");
        }
    }

    // Get currently logged-in user
    function currentUser() {
        try {
            return JSON.parse(sessionStorage.getItem("cme_current_user"));
        } catch {
            return null;
        }
    }
  
    // Check login and user role
    function requireRole(role) {
        const user = currentUser();
        if (!user) {
            location.replace("login.html");
            return null;
        }
        if (role && user.role !== role) {
            location.replace(routeFor(user.role));
            return null;
        }
        return user;
    }
    // Get dashboard page based on user role
    function routeFor(role) {
        return ({
            RECEPTIONIST: "receptionist.html",
            DOCTOR: "doctor.html",
            LAB_TECHNICIAN: "lab-technician.html",
            PHARMACIST: "pharmacist.html"
        })[role] || "login.html";
    }

    // Logout user
    function logout() {
        sessionStorage.removeItem("cme_current_user");
        location.replace("login.html");
    }

    // Get HTML element by ID
    function el(id) {
        return document.getElementById(id);
    }

    // Display temporary notification
    function toast(message) {
        const node = el("toast");

        if (!node) return;

        node.textContent = message;
        node.classList.add("show");

        clearTimeout(toast.timer);

        toast.timer = setTimeout(() => {
            node.classList.remove("show");
        }, 2800);
    }

    // Prevent HTML injection
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char]));
    }

    // Get today's date in YYYY-MM-DD format
    function today() {
        const d = new Date();

        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }

    // Format date for display
    function formatDate(date) {
        if (!date) return "—";

        return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    // Display logged-in user information
    function setShell() {
        const user = currentUser();

        if (!user) return;

        if (el("sidebarName")) {
            el("sidebarName").textContent = user.name;
        }

        if (el("sidebarRole")) {
            el("sidebarRole").textContent = user.role.replace("_", " ");
        }

        if (el("userAvatar")) {
            el("userAvatar").textContent = user.name.charAt(0).toUpperCase();
        }

        if (el("todayLabel")) {
            el("todayLabel").textContent = new Date().toLocaleDateString("en-IN", {
                weekday: "short",
                day: "2-digit",
                month: "short",
                year: "numeric"
            });
        }

        if (el("logoutBtn")) {
            el("logoutBtn").addEventListener("click", logout);
        }
    }

    // Clear validation error messages
    function clearErrors(form) {
        form.querySelectorAll("[data-error]").forEach(n => {
            n.textContent = "";
        });
    }

    // Display validation error message
    function error(form, id, message) {
        const node = form.querySelector(`[data-error="${id}"]`);

        if (node) {
            node.textContent = message;
        }
    }

    // Validate name
    function validName(value) {
        return /^[A-Za-z][A-Za-z .'-]{1,79}$/.test(value.trim());
    }

    // Validate Indian mobile number
    function validPhone(value) {
        return /^[6-9]\d{9}$/.test(value.trim());
    }

    // Create status badge
    function statusBadge(status) {
        const cls =
            status === "COMPLETED" || status === "CHECKED_IN" ? "success" :
            status === "IN_PROGRESS" ? "warning" :
            status === "CANCELLED" ? "danger" : "";

        return `<span class="badge ${cls}">${escapeHTML(status.replaceAll("_", " "))}</span>`;
    }

    // Initialize demo data
    seed();

    // Make selected functions available to other JS files
    return {
        KEYS,
        read,
        write,
        currentUser,
        requireRole,
        routeFor,
        logout,
        el,
        toast,
        escapeHTML,
        today,
        formatDate,
        setShell,
        clearErrors,
        error,
        validName,
        validPhone,
        statusBadge
    };

})();
