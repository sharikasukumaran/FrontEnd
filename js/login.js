document.addEventListener("DOMContentLoaded", () => { //addeventlistener---responds when a button is clicked

    // Check whether a user is already logged in
    if (CME.currentUser()) {
        location.replace(CME.routeFor(CME.currentUser().role));
        return;
    }

    // Get HTML elements
    const form = CME.el("loginForm");
    const username = CME.el("username");
    const password = CME.el("password");
//At this point, it has not read the username or password entered by the user.
//  It has only selected the HTML elements
    // Show and hide password
    CME.el("togglePassword").addEventListener("click", () => {
        const show = password.type === "password";

        password.type = show ? "text" : "password";

        CME.el("togglePassword").textContent = show ? "Hide" : "Show";
    });

    // Handle login form submission
    form.addEventListener("submit", event => {

        event.preventDefault();

        // Clear previous error messages
        CME.el("usernameError").textContent = "";
        CME.el("passwordError").textContent = "";
        CME.el("loginError").textContent = "";

        let valid = true;

        // Validate username
        if (!username.value.trim()) {
            CME.el("usernameError").textContent = "Username is required.";
            valid = false;
        }

        // Validate password
        if (!password.value) {
            CME.el("passwordError").textContent = "Password is required.";
            valid = false;
        }

        // Stop if validation fails
        if (!valid) {
            return;
        }

        // Retrieve users from LocalStorage
        const users = CME.read(CME.KEYS.users);

        // Check username and password
        const user = users.find(item =>
            item.username.toLowerCase() === username.value.trim().toLowerCase() &&
            item.password === password.value
        );

        // Display error if credentials are incorrect
        if (!user) {
            CME.el("loginError").textContent =
                "Invalid username or password. Please try again.";
            return;
        }

        // Store logged-in user details in SessionStorage
        sessionStorage.setItem(
            "cme_current_user",
            JSON.stringify({
                username: user.username,
                name: user.name,
                role: user.role,
                roleId: user.roleId
            })
        );

        // Redirect user according to their role
        location.href = CME.routeFor(user.role);

    });

});