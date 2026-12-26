// write your email address here
const MY_EMAIL = "sneharsoni@gmail.com";

const form = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

function showStatus(text, type) {
  formStatus.textContent = text;
  formStatus.className = type;
}

// check the form, then open the visitor's email app
form.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (name === "" || email === "" || message === "") {
    showStatus("Please fill in all the fields.", "error");
    return;
  }

  if (!emailPattern.test(email)) {
    showStatus("Please enter a valid email address.", "error");
    return;
  }

  const subject = encodeURIComponent("Portfolio message from " + name);
  const body = encodeURIComponent(message + "\n\nReply to: " + email);
  window.location.href = "mailto:" + MY_EMAIL + "?subject=" + subject + "&body=" + body;

  showStatus("Your email app should open now. Press send there.", "success");
});

// fade in each section when it comes on screen
const sections = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.remove("hidden");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  sections.forEach(function (section) {
    section.classList.add("hidden");
    revealObserver.observe(section);
  });
}

// highlight the nav link of the section on screen
const links = document.querySelectorAll(".nav-links a");

window.addEventListener("scroll", function () {
  let current = "";

  sections.forEach(function (section) {
    if (section.getBoundingClientRect().top <= 150) {
      current = section.id;
    }
  });

  // the last section may be too short to reach the top
  if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 5) {
    current = "contact";
  }

  links.forEach(function (link) {
    link.classList.toggle("active", link.getAttribute("href") === "#" + current);
  });
});

document.getElementById("year").textContent = new Date().getFullYear();
