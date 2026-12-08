
document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.getElementById("menuToggle");
  const nav = document.getElementById("nav");
  const themeToggle = document.getElementById("themeToggle");
  const modal = document.getElementById("admissionModal");
  const closeModal = document.getElementById("closeModal");
  const form = document.getElementById("admissionForm");
  const facultySelect = document.getElementById("facultySelect");
  const toast = document.getElementById("toast");

  // Rasm yuklanmasa, buzilgan rasm belgisi o'rniga zaxira ko'rinish
  document.querySelectorAll(".safe-image").forEach((img) => {
    img.addEventListener("error", () => {
      img.style.display = "none";
      const parent = img.parentElement;
      if (parent && !parent.querySelector(".image-fallback")) {
        const fallback = document.createElement("div");
        fallback.className = "image-fallback";
        fallback.textContent = img.alt || "Ziyo Universiteti";
        fallback.style.cssText =
          "min-height:200px;height:100%;width:100%;display:grid;place-items:center;" +
          "padding:25px;text-align:center;font-weight:800;color:#087b59;" +
          "background:linear-gradient(135deg,#d9f0df,#a8d9bd);";
        parent.insertBefore(fallback, img);
      }
    });
  });

  // Mobil menyu
  menuToggle.addEventListener("click", () => {
    nav.classList.toggle("open");
    menuToggle.textContent = nav.classList.contains("open") ? "✕" : "☰";
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuToggle.textContent = "☰";
    });
  });

  // Tun va kun rejimi
  const savedTheme = localStorage.getItem("ziyo-theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "☀";
  }

  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    themeToggle.textContent = isDark ? "☀" : "☾";
    localStorage.setItem("ziyo-theme", isDark ? "dark" : "light");
  });

  // Fakultetlarni qidirish va filtrlash
  const cards = [...document.querySelectorAll(".faculty-card")];
  const filters = document.querySelectorAll(".filter");
  const searchInput = document.getElementById("facultySearch");
  const noResults = document.getElementById("noResults");
  let activeFilter = "all";

  function filterFaculties() {
    const query = searchInput.value.trim().toLocaleLowerCase("uz");
    let visibleCount = 0;

    cards.forEach((card) => {
      const category = card.dataset.category;
      const name = card.dataset.name.toLocaleLowerCase("uz");
      const matchesFilter = activeFilter === "all" || category === activeFilter;
      const matchesSearch = name.includes(query);
      const show = matchesFilter && matchesSearch;

      card.style.display = show ? "" : "none";
      if (show) visibleCount++;
    });

    noResults.hidden = visibleCount !== 0;
  }

  filters.forEach((button) => {
    button.addEventListener("click", () => {
      filters.forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      activeFilter = button.dataset.filter;
      filterFaculties();
    });
  });

  searchInput.addEventListener("input", filterFaculties);

  // Modal oynasi
  function openModal(faculty = "") {
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    if (faculty) facultySelect.value = faculty;
    setTimeout(() => {
      modal.querySelector('input[name="fullname"]').focus();
    }, 100);
  }

  function hideModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-open-modal]").forEach((button) => {
    button.addEventListener("click", () => openModal());
  });

  document.querySelectorAll("[data-close-modal]").forEach((element) => {
    element.addEventListener("click", hideModal);
  });

  closeModal.addEventListener("click", hideModal);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") hideModal();
  });

  document.querySelectorAll(".choose-faculty").forEach((button) => {
    button.addEventListener("click", () => {
      openModal(button.dataset.faculty);
    });
  });

  // Xabar chiqarish
  let toastTimer;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3500);
  }

  // Arizani tekshirish va brauzerda saqlash
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const application = {
      fullname: formData.get("fullname").trim(),
      phone: formData.get("phone").trim(),
      faculty: formData.get("faculty"),
      date: new Date().toISOString()
    };

    const applications = JSON.parse(
      localStorage.getItem("ziyo-applications") || "[]"
    );

    applications.push(application);
    localStorage.setItem("ziyo-applications", JSON.stringify(applications));

    form.reset();
    hideModal();
    showToast("Arizangiz brauzerda saqlandi. Rahmat!");
  });

  // Talabalar fikri karuseli
  const testimonials = [
    {
      text: "Bu yerda o‘qish jarayoni menga yangi bilim va imkoniyatlar berdi.",
      name: "Dilshod M.",
      role: "Talaba"
    },
    {
      text: "Ustozlar bilan ishlash va yangi bilimlarni o‘rganish menga juda yoqadi.",
      name: "Madina S.",
      role: "Talaba"
    },
    {
      text: "Universitetdagi muhit o‘z ustimda ishlashimga katta yordam bermoqda.",
      name: "Javohir A.",
      role: "Talaba"
    }
  ];

  let currentQuote = 0;
  const quoteText = document.getElementById("quoteText");
  const quoteName = document.getElementById("quoteName");
  const quoteRole = document.getElementById("quoteRole");

  function renderQuote() {
    const item = testimonials[currentQuote];
    quoteText.textContent = item.text;
    quoteName.textContent = item.name;
    quoteRole.textContent = item.role;
  }

  document.getElementById("nextQuote").addEventListener("click", () => {
    currentQuote = (currentQuote + 1) % testimonials.length;
    renderQuote();
  });

  document.getElementById("prevQuote").addEventListener("click", () => {
    currentQuote =
      (currentQuote - 1 + testimonials.length) % testimonials.length;
    renderQuote();
  });

  // Oddiy ko'rinish animatsiyasi
  const revealItems = document.querySelectorAll(
    ".faculty-card, .teacher-card, .news-card, .benefit"
  );

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealItems.forEach((item) => {
      item.classList.add("reveal");
      observer.observe(item);
    });
  }
});
