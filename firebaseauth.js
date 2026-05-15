// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js";
import { 
    getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signInWithPopup, 
    GoogleAuthProvider, 
    fetchSignInMethodsForEmail, 
    linkWithCredential,
    sendPasswordResetEmail,
    updateProfile
} from "https://www.gstatic.com/firebasejs/11.1.0/firebase-auth.js";
import { getFirestore, setDoc, doc, getDoc } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js";

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyChO_Ngf3HslPuKegPQ5OU4BJJ4qqpdjP8",
    authDomain: "jetlag-3d150.firebaseapp.com",
    projectId: "jetlag-3d150",
    storageBucket: "jetlag-3d150.appspot.com",
    messagingSenderId: "257766693808",
    appId: "1:257766693808:web:13f82447164461a9f09475",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth();
const db = getFirestore();

// Function to save user data to Firestore
async function saveUserData(user) {
    const userRef = doc(db, "users", user.uid);
    const userData = {
        displayName: user.displayName || "N/A",
        email: user.email || "N/A",
        photoURL: user.photoURL || "N/A",
        uid: user.uid,
    };

    try {
        await setDoc(userRef, userData, { merge: true });
        console.log("User data saved successfully.");
    } catch (error) {
        console.error("Error saving user data:", error);
    }
}

// Function to display messages
function showMessage(message, divId) {
    const messageDiv = document.getElementById(divId);
    if (!messageDiv) {
        console.error(`Div with ID "${divId}" not found.`);
        return;
    }
    messageDiv.style.display = "block";
    messageDiv.innerHTML = message;
    messageDiv.style.opacity = 1;
    setTimeout(() => {
        messageDiv.style.opacity = 0;
    }, 5000);
}

// Google Login functionality
// Google Login functionality
document.getElementById("googleLogin")?.addEventListener("click", async () => {
    const provider = new GoogleAuthProvider();

    try {
        provider.addScope("email");

        const result = await signInWithPopup(auth, provider);
        const user = result.user;

        if (!user) {
            throw new Error("User object is null or undefined.");
        }

        // Link Google account if email already exists
        const existingMethods = await fetchSignInMethodsForEmail(auth, user.email);
        if (existingMethods.length && !existingMethods.includes("google.com")) {
            const credential = GoogleAuthProvider.credentialFromResult(result);
            await linkWithCredential(auth.currentUser, credential);
            console.log("Accounts linked successfully.");
        }

        // Save or update user data
        await saveUserData(user);

        console.log("Google login successful:", user);
        alert(`Welcome, ${user.displayName || "User"}!`);

        // Send a login notification email to the user with a custom description
        await sendLoginNotificationEmail(user.email, user.displayName);

        window.location.href = "homepage.html";
    } catch (error) {
        console.error("Error during Google login:", error.message);
        alert("Failed to log in with Google. Please try again.");
    }
});

// Function to send a login notification email with a description
async function sendLoginNotificationEmail(email, displayName) {
    const websiteDescription = `
        <p>Hello ${displayName || 'User'},</p>
        <p>We noticed that your account was just logged into on our website. If this was not you, please take immediate action to secure your account.</p>
        <p>If you have any questions or need assistance, feel free to contact our support team.</p>
        <p>Thank you for using our service!</p>
        <p>Best regards,<br/>The Team at JetLag</p>
    `;

    try {
        const response = await fetch('/send-login-notification', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, displayName, websiteDescription }),
        });

        if (response.ok) {
            console.log('Login notification email sent successfully!');
        } else {
            console.error('Failed to send login notification email.');
        }
    } catch (error) {
        console.error('Error sending login notification email:', error);
    }
}

// Function to send appointment completion email using EmailJS
async function sendAppointmentCompletionEmail(appointmentDetails, userEmail) {
    const templateParams = {
        admin_email: 'jersoncaguioa02@gmail.com',
        customer_email: userEmail,
        pet_name: appointmentDetails.petName || 'Not specified',
        appointment_date: appointmentDetails.date,
        appointment_time: appointmentDetails.time,
        veterinarian: appointmentDetails.vet,
        notes: appointmentDetails.notes || 'No additional notes'
    };

    try {
        await emailjs.send("service_jkrdqyy", "template_appointment_completion", templateParams);
        console.log('✅ Appointment completion email sent successfully!');
    } catch (error) {
        console.error('❌ Error sending appointment completion email:', error);
    }
}



// Sign Up Event Listener
const signUp = document.getElementById("submitSignUp");
signUp.addEventListener("click", async (event) => {
    event.preventDefault();

    const email = document.getElementById("rEmail").value.trim();
    const password = document.getElementById("rPassword").value.trim();
    const firstName = document.getElementById("fName").value.trim();
    const lastName = document.getElementById("lName").value.trim();

    if (!email || !password || !firstName || !lastName) {
        showMessage("All fields are required!", "signUpMessage");
        return;
    }
    if (password.length < 6) {
        showMessage("Password must be at least 6 characters long.", "signUpMessage");
        return;
    }

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        const fullName = `${firstName} ${lastName}`;

        // Update Firebase Auth user profile with displayName
        await updateProfile(user, {
            displayName: fullName
        });

        const userData = {
            email,
            firstName,
            lastName,
            displayName: fullName,
            photoURL: "",
        };

        await saveUserData(user);
        showMessage("Account Created Successfully!", "signUpMessage");
        window.location.href = "login.html";
    } catch (error) {
        const errorCode = error.code;
        console.error("Error during sign-up:", error);

        const errorMessage = {
            "auth/email-already-in-use": "Email Address Already Exists!",
            "auth/invalid-email": "Invalid email format. Please enter a valid email.",
            "auth/weak-password": "Password is too weak. Must be at least 6 characters.",
        }[errorCode] || "Unable to create User. Please try again later.";

        showMessage(errorMessage, "signUpMessage");
    }
});

// Sign In Event Listener
const signIn = document.getElementById("submitSignIn");
signIn.addEventListener("click", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!email || !password) {
        showMessage("Both email and password are required!", "signInMessage");
        return;
    }

    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        showMessage("Login is successful!", "signInMessage");
        localStorage.setItem("loggedInUserId", user.uid);
        window.location.href = "homepage.html";
    } catch (error) {
        const errorCode = error.code;
        console.error("Error during sign-in:", error);

        const errorMessage = {
            "auth/wrong-password": "Incorrect password. Please try again.",
            "auth/user-not-found": "Account does not exist. Please sign up.",
        }[errorCode] || "Unable to sign in. Please try again later.";

        showMessage(errorMessage, "signInMessage");
    }
});

// Function to send password reset email
export async function sendPasswordResetEmail_Function(email) {
    try {
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            throw new Error("Please enter a valid email address.");
        }

        console.log("Attempting to send password reset email to:", email);

        // Send password reset email using Firebase Auth
        // Firebase will handle validation and return appropriate error if account doesn't exist
        await sendPasswordResetEmail(auth, email);
        
        console.log("Password reset email sent successfully to:", email);
        
        return {
            success: true,
            message: "Password reset link sent to your email! Check your inbox (or spam folder)."
        };
    } catch (error) {
        console.error("Full error object:", error);
        console.error("Error code:", error.code);
        console.error("Error message:", error.message);
        
        // Handle specific Firebase errors
        const errorMessages = {
            "auth/user-not-found": "No account found with this email address.",
            "auth/invalid-email": "Invalid email address. Please check and try again.",
            "auth/too-many-requests": "Too many attempts. Please try again later.",
            "auth/internal-error": "Email service temporarily unavailable. Please try again in a few moments."
        };
        
        const message = errorMessages[error.code] || error.message || "Failed to send password reset email. Please try again.";
        console.error("Throwing error:", message);
        throw new Error(message);
    }
}

// Forgot Password Form Handler
document.getElementById("submitForgotPassword")?.addEventListener("click", async function() {
    const email = document.getElementById("forgotEmail").value.trim();
    const messageDiv = document.getElementById("forgotPasswordMessage");
    const submitButton = document.getElementById("submitForgotPassword");
    
    if (!email) {
        messageDiv.style.display = "block";
        messageDiv.textContent = "Please enter your email address";
        messageDiv.style.backgroundColor = "#dc3545";
        messageDiv.style.opacity = "1";
        return;
    }
    
    // Show loading state
    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
    
    try {
        console.log("Starting password reset process for:", email);
        
        const result = await sendPasswordResetEmail_Function(email);
        console.log("Password reset result:", result);
        
        messageDiv.style.display = "block";
        messageDiv.textContent = "✓ Password reset link sent! Check your email (and spam folder).";
        messageDiv.style.backgroundColor = "#28a745";
        messageDiv.style.opacity = "1";
        
        // Clear the form
        document.getElementById("forgotEmail").value = "";
        
        // Redirect to sign-in after 4 seconds
        setTimeout(function() {
            document.getElementById("backToSignInButton").click();
        }, 4000);
        
    } catch (error) {
        console.error("Password reset error:", error);
        
        messageDiv.style.display = "block";
        messageDiv.textContent = "✗ " + (error.message || "Failed to send password reset email. Please try again.");
        messageDiv.style.backgroundColor = "#dc3545";
        messageDiv.style.opacity = "1";
    } finally {
        // Reset button state
        submitButton.disabled = false;
        submitButton.textContent = "Send Reset Link";
    }
});

