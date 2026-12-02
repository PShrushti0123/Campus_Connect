(function () {
    const navbarLinks = document.querySelector(".navbar_links");
    if (!navbarLinks) return;

    const navbar = navbarLinks.closest(".navbar");
    if (!navbar) return;

    const storageKey = "campus-connect-theme";
    navbarLinks.id = "primary-navigation";

    const menuButton = document.createElement("button");
    menuButton.className = "nav_menu_toggle";
    menuButton.type = "button";
    menuButton.setAttribute("aria-label", "Open navigation menu");
    menuButton.setAttribute("aria-controls", navbarLinks.id);
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.innerHTML = '<span></span><span></span><span></span>';
    navbar.insertBefore(menuButton, navbarLinks);

    const themeOption = document.createElement("div");
    themeOption.className = "theme_menu_option";
    const themeLabel = document.createElement("span");
    themeLabel.className = "theme_menu_label";
    themeLabel.textContent = "Theme";

    const button = document.createElement("button");
    button.className = "theme_toggle";
    button.type = "button";
    button.setAttribute("aria-pressed", "false");
    button.innerHTML = '<span class="theme_toggle_track" aria-hidden="true">' +
        '<span class="theme_toggle_knob"><span class="theme_toggle_icon">☀</span></span>' +
        '</span>';

    function applyTheme(isDark) {
        document.body.classList.toggle("dark-theme", isDark);
        button.classList.toggle("is-dark", isDark);
        button.setAttribute("aria-pressed", String(isDark));
        button.setAttribute("aria-label", "Switch to " + (isDark ? "light" : "dark") + " theme");
        button.title = isDark ? "Switch to light theme" : "Switch to dark theme";
        button.querySelector(".theme_toggle_icon").textContent = isDark ? "☾" : "☀";
    }

    let isDark = false;
    try {
        isDark = localStorage.getItem(storageKey) === "dark";
    } catch (error) {
        console.error("Unable to read saved theme preference:", error);
    }
    applyTheme(isDark);

    button.addEventListener("click", () => {
        isDark = !document.body.classList.contains("dark-theme");
        applyTheme(isDark);
        try {
            localStorage.setItem(storageKey, isDark ? "dark" : "light");
        } catch (error) {
            console.error("Unable to save theme preference:", error);
        }
    });

    themeOption.append(themeLabel, button);
    navbarLinks.appendChild(themeOption);

    menuButton.addEventListener("click", () => {
        const isOpen = menuButton.getAttribute("aria-expanded") !== "true";
        menuButton.setAttribute("aria-expanded", String(isOpen));
        menuButton.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
        menuButton.classList.toggle("is-open", isOpen);
        navbarLinks.classList.toggle("is-open", isOpen);
    });

    navbarLinks.addEventListener("click", (event) => {
        if (!(event.target instanceof Element) || !event.target.closest("a")) return;
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation menu");
        menuButton.classList.remove("is-open");
        navbarLinks.classList.remove("is-open");
    });
}());
