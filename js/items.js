(function () {
    const STORAGE_KEY = "campus-connect-items";
    const sampleItems = [
        {
            id: "sample-lost-earphones",
            type: "lost",
            name: "Wireless Earphones",
            category: "electronics",
            description: "Black wireless earphones in a charging case.",
            location: "Computer Lab",
            date: "2026-11-28",
            contact: "Campus Lost & Found desk",
            createdAt: "2026-11-28T12:00:00.000Z"
        },
        {
            id: "sample-lost-backpack",
            type: "lost",
            name: "Black Backpack",
            category: "accessories",
            description: "A black backpack last seen in the library.",
            location: "College Library",
            date: "2026-11-27",
            contact: "Campus Lost & Found desk",
            createdAt: "2026-11-27T12:00:00.000Z"
        },
        {
            id: "sample-lost-notebook",
            type: "lost",
            name: "Notebook",
            category: "books",
            description: "A notebook left behind in a classroom.",
            location: "Classroom 204",
            date: "2026-11-26",
            contact: "Campus Lost & Found desk",
            createdAt: "2026-11-26T12:00:00.000Z"
        },
        {
            id: "sample-lost-id",
            type: "lost",
            name: "Student ID Card",
            category: "accessories",
            description: "A student ID card lost near the canteen.",
            location: "College Canteen",
            date: "2026-11-25",
            contact: "Campus Lost & Found desk",
            createdAt: "2026-11-25T12:00:00.000Z"
        },
        {
            id: "sample-found-keys",
            type: "found",
            name: "Set of Keys",
            category: "accessories",
            description: "A set of keys found in the garden.",
            location: "College Garden",
            date: "2026-11-27",
            contact: "Campus Lost & Found desk",
            createdAt: "2026-11-27T13:00:00.000Z"
        },
        {
            id: "sample-found-earphones",
            type: "found",
            name: "Wireless Earphones",
            category: "electronics",
            description: "Wireless earphones found in the computer lab.",
            location: "Computer Lab",
            date: "2026-11-26",
            contact: "Campus Lost & Found desk",
            createdAt: "2026-11-26T13:00:00.000Z"
        },
        {
            id: "sample-found-notebook",
            type: "found",
            name: "Notebook",
            category: "books",
            description: "A notebook found in Classroom 204.",
            location: "Classroom 204",
            date: "2026-11-25",
            contact: "Campus Lost & Found desk",
            createdAt: "2026-11-25T13:00:00.000Z"
        },
        {
            id: "sample-found-id",
            type: "found",
            name: "Student ID Card",
            category: "accessories",
            description: "A student ID card found near the canteen.",
            location: "College Canteen",
            date: "2026-11-24",
            contact: "Campus Lost & Found desk",
            createdAt: "2026-11-24T13:00:00.000Z"
        }
    ];

    function getItems() {
        const storedItems = localStorage.getItem(STORAGE_KEY);
        if (storedItems === null) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleItems));
            return sampleItems.slice();
        }

        const items = JSON.parse(storedItems);
        if (!Array.isArray(items)) {
            throw new Error("Saved item data is invalid. Clear this site's saved data and try again.");
        }
        return items;
    }

    function saveItem(item) {
        const items = getItems();
        items.unshift(item);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }

    function addImages(id, images) {
        const items = getItems();
        const item = items.find((savedItem) => savedItem.id === id);
        if (!item) return false;

        const existingImages = Array.isArray(item.images) && item.images.length
            ? item.images
            : item.image ? [item.image] : [];
        item.images = existingImages.concat(images);
        delete item.image;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        return true;
    }

    function getItem(id) {
        return getItems().find((item) => item.id === id);
    }

    function deleteItem(id) {
        const items = getItems();
        const remainingItems = items.filter((item) => item.id !== id);
        if (remainingItems.length === items.length) return false;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(remainingItems));
        return true;
    }

    function formatDate(date) {
        if (!date) return "Date not provided";
        const parsedDate = new Date(date + "T00:00:00");
        return Number.isNaN(parsedDate.getTime())
            ? date
            : parsedDate.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
    }

    function iconFor(item) {
        const name = item.name.toLowerCase();
        if (name.includes("watch")) return "⌚";
        if (name.includes("key")) return "🔑";
        if (name.includes("earphone") || name.includes("headphone")) return "🎧";
        if (name.includes("backpack") || name.includes("bag")) return "🎒";
        if (name.includes("id") || name.includes("card")) return "🪪";
        if (name.includes("phone") || name.includes("mobile")) return "📱";
        if (name.includes("laptop") || name.includes("computer")) return "💻";
        if (name.includes("wallet")) return "👛";
        if (name.includes("bottle")) return "🧴";
        if (name.includes("glasses")) return "👓";
        if (item.category === "books") return "📚";
        if (item.category === "electronics") return "🔌";
        return "📦";
    }

    function makeElement(tag, className, text) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;
        return element;
    }

    function readResizedImage(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error("The selected photo could not be read."));
            reader.onload = () => {
                const image = new Image();
                image.onerror = () => reject(new Error("The selected photo could not be opened."));
                image.onload = () => {
                    const maxSize = 1000;
                    const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
                    const canvas = document.createElement("canvas");
                    canvas.width = Math.max(1, Math.round(image.width * scale));
                    canvas.height = Math.max(1, Math.round(image.height * scale));
                    const context = canvas.getContext("2d");
                    if (!context) {
                        reject(new Error("Photo processing is not available in this browser."));
                        return;
                    }
                    context.drawImage(image, 0, 0, canvas.width, canvas.height);
                    resolve(canvas.toDataURL("image/jpeg", 0.82));
                };
                image.src = String(reader.result);
            };
            reader.readAsDataURL(file);
        });
    }

    function createItemVisual(item, className) {
        const visual = makeElement("div", className);
        const images = Array.isArray(item.images) && item.images.length
            ? item.images
            : item.image ? [item.image] : [];
        if (images.length) {
            const image = makeElement("img", "item_photo");
            image.src = images[0];
            image.alt = "Photo of " + item.name;
            visual.appendChild(image);
        } else {
            visual.textContent = iconFor(item);
        }
        return visual;
    }

    function createItemCard(item, stylePrefix) {
        const prefix = stylePrefix === "all"
            ? item.type
            : stylePrefix || (item.type === "lost" ? "lost" : "found");
        const card = makeElement("article", prefix + "_item_card");
        card.dataset.category = item.category;
        card.dataset.type = item.type;

        card.appendChild(createItemVisual(item, prefix + "_item_image"));
        const info = makeElement("div", prefix + "_item_info");
        info.appendChild(makeElement("span", prefix + "_badge", item.type === "lost" ? "Lost" : "Found"));
        info.appendChild(makeElement("h3", "", item.name));
        info.appendChild(makeElement("p", "", "📍 " + item.location));
        info.appendChild(makeElement("p", "", "📅 " + formatDate(item.date)));
        info.appendChild(makeElement("p", "item_category", item.category));
        info.appendChild(makeElement("p", "item_description", item.description));

        const link = makeElement("a", "", "View Details →");
        const inHtmlFolder = window.location.pathname.includes("/html/");
        link.href = (inHtmlFolder ? "item_details.html" : "./html/item_details.html")
            + "?id=" + encodeURIComponent(item.id);
        info.appendChild(link);
        card.appendChild(info);
        return card;
    }

    function renderListing(container, items, stylePrefix) {
        container.replaceChildren();
        items.forEach((item) => container.appendChild(createItemCard(item, stylePrefix)));
    }

    window.CampusItems = {
        getItems: getItems,
        saveItem: saveItem,
        addImages: addImages,
        getItem: getItem,
        deleteItem: deleteItem,
        formatDate: formatDate,
        readResizedImage: readResizedImage,
        iconFor: iconFor,
        createItemVisual: createItemVisual,
        createItemCard: createItemCard,
        renderListing: renderListing
    };
}());
