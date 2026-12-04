
function ValidateForm() {

    // Read values
    var fullname = document.getElementById("fullname").value.trim();
    var email = document.getElementById("email").value.trim();
    var password = document.getElementById("password").value;
    var confirmPassword = document.getElementById("confirmPassword").value;

    // Assume form is valid
    var isValid = true;

    // Clear previous errors
    document.getElementById("nameError").textContent = "";
    document.getElementById("emailError").textContent = "";
    document.getElementById("passwordError").textContent = "";
    document.getElementById("confirmError").textContent = "";
    document.getElementById("success").textContent = "";

    // Full Name
    if (fullname === "") {
        document.getElementById("nameError").textContent = "Enter your full name.";
        isValid = false;
    } else if (fullname.length < 3) {
        document.getElementById("nameError").textContent = "Name must have at least 3 characters.";
        isValid = false;
    }

    // Email
    if (email === "") {
        document.getElementById("emailError").textContent = "Enter your email.";
        isValid = false;
    } else if (email.indexOf("@") === -1 || email.indexOf(".") === -1) {
        document.getElementById("emailError").textContent = "Enter a valid email.";
        isValid = false;
    }

    // Password
    if (password === "") {
        document.getElementById("passwordError").textContent = "Enter your password.";
        isValid = false;
    } else if (password.length < 8) {
        document.getElementById("passwordError").textContent = "Password must have at least 8 characters.";
        isValid = false;
    }

    // Confirm Password
    if (confirmPassword === "") {
        document.getElementById("confirmError").textContent = "Confirm your password.";
        isValid = false;
    } else if (password !== confirmPassword) {
        document.getElementById("confirmError").textContent = "Passwords do not match.";
        isValid = false;
    }

    // Final result
    if (isValid) {
        document.getElementById("success").textContent = "Registration successful!";
    }

    return false;
}
