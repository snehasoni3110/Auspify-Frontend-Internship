const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

// open and close the menu on mobile
menuBtn.addEventListener("click", function () {
  const isOpen = navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", isOpen);
});

// close the menu after a link is clicked
navLinks.addEventListener("click", function (event) {
  if (event.target.tagName === "A") {
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", false);
  }
});
