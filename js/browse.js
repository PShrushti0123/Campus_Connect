const listing = document.querySelector("[data-item-listing]");
const searchInput = document.querySelector("#searchInput");
const searchButton = document.querySelector("#searchBtn");
const filterButtons = document.querySelectorAll(".filter_btn");
const typeButtons = document.querySelectorAll(".type_filter_btn");
const noResults = document.querySelector("#noResults");
let activeCategory = "all";
let activeType = document.body.dataset.itemType || "all";

function filterItems() {
    try {
        const query = searchInput.value.trim().toLowerCase();
        const items = window.CampusItems.getItems().filter((item) => {
            const searchableText = [item.name, item.description, item.location, item.category, item.type]
                .join(" ").toLowerCase();
            return (activeType === "all" || item.type === activeType)
                && (activeCategory === "all" || item.category === activeCategory)
                && searchableText.includes(query);
        });

        window.CampusItems.renderListing(listing, items, document.body.dataset.itemType);
        noResults.hidden = items.length > 0;
        noResults.textContent = items.length ? "" : "No items match your search.";
    } catch (error) {
        noResults.hidden = false;
        noResults.textContent = "Items could not be loaded. Please refresh the page and try again.";
        console.error("Unable to load item listings:", error);
    }
}

if (listing && searchInput && searchButton && noResults) {
    searchButton.addEventListener("click", filterItems);
    searchInput.addEventListener("input", filterItems);

    filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            activeCategory = button.dataset.category;
            filterButtons.forEach((filterButton) => filterButton.classList.remove("active"));
            button.classList.add("active");
            filterItems();
        });
    });

    typeButtons.forEach((button) => {
        button.addEventListener("click", () => {
            activeType = button.dataset.type;
            typeButtons.forEach((typeButton) => typeButton.classList.remove("active"));
            button.classList.add("active");
            filterItems();
        });
    });

    filterItems();
}