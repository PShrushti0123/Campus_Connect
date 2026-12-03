(function () {
    const container = document.querySelector("[data-recent-items]");
    if (!container) return;

    try {
        const recentItems = window.CampusItems.getItems()
            .slice()
            .sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt))
            .slice(0, 3);

        container.replaceChildren();
        recentItems.forEach((item) => {
            const card = document.createElement("article");
            card.className = "item_card";
            const image = window.CampusItems.createItemVisual(item, "item_image");
            const info = document.createElement("div");
            info.className = "item_info";
            const badge = document.createElement("span");
            badge.className = item.type === "lost" ? "lost_label" : "found_label";
            badge.textContent = item.type === "lost" ? "Lost" : "Found";
            const title = document.createElement("h3");
            title.textContent = item.name;
            const location = document.createElement("p");
            location.textContent = "📍 " + item.location;
            const link = document.createElement("a");
            link.href = "./html/item_details.html?id=" + encodeURIComponent(item.id);
            link.textContent = "View Details →";
            info.append(badge, title, location, link);
            card.append(image, info);
            container.appendChild(card);
        });
    } catch (error) {
        container.textContent = "Recently reported items could not be loaded.";
        console.error("Unable to load recent items:", error);
    }
}());