
// =====================================
// FESTORA - COLLEGE EVENT PORTAL
// =====================================


// 1. Mobile Navigation

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {

    const isOpen = navLinks.classList.toggle("active");

    menuToggle.textContent = isOpen ? "✕" : "☰";
    menuToggle.setAttribute("aria-expanded", isOpen);

});


// Close menu after clicking navigation link

document.querySelectorAll(".nav-links a").forEach(link => {

    link.addEventListener("click", () => {

        navLinks.classList.remove("active");
        menuToggle.textContent = "☰";
        menuToggle.setAttribute("aria-expanded", "false");

    });

});


// 2. Event Registration Buttons

const eventButtons = document.querySelectorAll(".register-event");
const selectedEvent = document.getElementById("selectedEvent");

eventButtons.forEach(button => {

    button.addEventListener("click", () => {

        const eventName = button.dataset.event;

        selectedEvent.value = eventName;

        document.getElementById("register").scrollIntoView({
            behavior: "smooth"
        });

    });

});


// 3. Registration Form

const registrationForm = document.getElementById("registrationForm");

const formMessage = document.getElementById("formMessage");

registrationForm.addEventListener("submit", event => {

    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();

    const email = document.getElementById("studentEmail").value.trim();

    const phone = document.getElementById("studentPhone").value.trim();

    const course = document.getElementById("studentCourse").value.trim();

    const eventName = selectedEvent.value;

    // Check empty fields

    if (!name || !email || !phone || !course || !eventName) {

        formMessage.textContent = "Please fill in all the fields.";
        formMessage.style.color = "#dc4545";

        return;

    }

    // Validate phone number

    if (!/^[6-9]\d{9}$/.test(phone)) {

        formMessage.textContent =
            "Please enter a valid 10-digit mobile number.";

        formMessage.style.color = "#dc4545";

        return;

    }

    // Create registration object

    const registration = {

        id: Date.now(),

        name,

        email,

        phone,

        course,

        event: eventName,

        registrationDate: new Date().toLocaleDateString("en-IN")

    };


    // Save registration in LocalStorage

    try {

        const savedRegistrations = JSON.parse(
            localStorage.getItem("festoraRegistrations") || "[]"
        );

        if (!Array.isArray(savedRegistrations)) {
            throw new Error("Invalid registration data");
        }

        savedRegistrations.push(registration);

        localStorage.setItem(
            "festoraRegistrations",
            JSON.stringify(savedRegistrations)
        );

        formMessage.textContent =
            "Registration successful! Thank you for joining FESTORA.";

        formMessage.style.color = "#25845c";

        registrationForm.reset();

    } catch (error) {

        formMessage.textContent =
            "Unable to save registration. Please try again.";

        formMessage.style.color = "#dc4545";

        console.error(error);

    }

});


// 4. Contact Form

const contactForm = document.getElementById("contactForm");

const contactStatus = document.getElementById("contactStatus");

contactForm.addEventListener("submit", event => {

    event.preventDefault();

    const name = document.getElementById("contactName").value.trim();

    const email = document.getElementById("contactEmail").value.trim();

    const message = document.getElementById("contactMessage").value.trim();

    if (!name || !email || !message) {

        contactStatus.textContent = "Please complete all fields.";

        contactStatus.style.color = "#dc4545";

        return;

    }

    contactStatus.textContent =
        "Thank you! Your enquiry has been received on this page.";

    contactStatus.style.color = "#25845c";

    contactForm.reset();

});


// 5. Smooth Scrolling

document.querySelectorAll('a[href^="#"]').forEach(link => {

    link.addEventListener("click", event => {

        const target = document.querySelector(link.getAttribute("href"));

        if (target) {

            event.preventDefault();

            target.scrollIntoView({
                behavior: "smooth"
            });

        }

    });

});


// 6. Console Message

console.log("FESTORA College Event Portal is ready!");
