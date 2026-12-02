(function () {
    const container = document.querySelector("[data-item-details]");
    const message = document.querySelector("[data-details-message]");
    if (!container || !message) return;

    try {
        const itemId = new URLSearchParams(window.location.search).get("id");
        const item = itemId && window.CampusItems.getItem(itemId);
        if (!item) {
            message.textContent = "This item could not be found. It may have been removed from this browser.";
            return;
        }

        document.title = item.name + " | Item Details";
        const typeLabel = item.type === "lost" ? "Lost item" : "Found item";
        container.appendChild(window.CampusItems.createItemCard(item, item.type));
        const card = container.querySelector("article");
        const info = card.querySelector("div:nth-child(2)");
        info.querySelectorAll("p, a").forEach((element) => element.remove());
        let images = Array.isArray(item.images) && item.images.length
            ? item.images
            : item.image ? [item.image] : [];
        const gallery = document.createElement("div");
        gallery.className = "details_gallery";
        const mainImage = document.createElement("img");
        mainImage.className = "details_main_image";
        mainImage.alt = "Photo of " + item.name;
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "details_photo_empty";
        emptyMessage.textContent = "No photos added yet.";
        const thumbnails = document.createElement("div");
        thumbnails.className = "details_thumbnails";
        gallery.append(mainImage, emptyMessage, thumbnails);

        function showImage(index) {
            if (!images.length) {
                mainImage.hidden = true;
                emptyMessage.hidden = false;
                thumbnails.replaceChildren();
                return;
            }

            mainImage.hidden = false;
            emptyMessage.hidden = true;
            mainImage.src = images[index];
            mainImage.alt = "Photo " + (index + 1) + " of " + item.name;
            thumbnails.replaceChildren();
            images.forEach((source, photoIndex) => {
                const thumbnail = document.createElement("button");
                thumbnail.className = "details_thumbnail" + (photoIndex === index ? " active" : "");
                thumbnail.type = "button";
                thumbnail.setAttribute("aria-label", "View photo " + (photoIndex + 1) + " of " + images.length);
                thumbnail.setAttribute("aria-pressed", photoIndex === index ? "true" : "false");
                const thumbnailImage = document.createElement("img");
                thumbnailImage.src = source;
                thumbnailImage.alt = "";
                thumbnail.appendChild(thumbnailImage);
                thumbnail.addEventListener("click", () => showImage(photoIndex));
                thumbnails.appendChild(thumbnail);
            });
        }

        const photoControls = document.createElement("div");
        photoControls.className = "details_photo_controls";
        const addPhotosButton = document.createElement("button");
        addPhotosButton.className = "add_photos_button";
        addPhotosButton.type = "button";
        addPhotosButton.textContent = "Add photos";
        const photoInput = document.createElement("input");
        photoInput.className = "details_upload_input";
        photoInput.type = "file";
        photoInput.accept = "image/*";
        photoInput.multiple = true;
        photoInput.setAttribute("aria-label", "Choose additional item photos");
        addPhotosButton.addEventListener("click", () => photoInput.click());
        photoInput.addEventListener("change", async () => {
            const selectedFiles = Array.from(photoInput.files || []);
            if (!selectedFiles.length) return;

            addPhotosButton.disabled = true;
            message.hidden = false;
            message.classList.remove("success");
            message.textContent = "Adding photos...";
            try {
                const newImages = await Promise.all(selectedFiles.map(window.CampusItems.readResizedImage));
                if (!window.CampusItems.addImages(item.id, newImages)) {
                    throw new Error("This item has already been removed.");
                }
                const firstNewImage = images.length;
                images = images.concat(newImages);
                showImage(firstNewImage);
                message.classList.add("success");
                message.textContent = newImages.length + (newImages.length === 1 ? " photo added." : " photos added.");
            } catch (error) {
                message.classList.remove("success");
                message.textContent = error instanceof Error
                    ? error.message + " Check that browser storage is available and try again."
                    : "The photos could not be saved. Check that browser storage is available and try again.";
                console.error("Unable to add item photos:", error);
            } finally {
                photoInput.value = "";
                addPhotosButton.disabled = false;
            }
        });
        photoControls.append(addPhotosButton, photoInput);
        gallery.appendChild(photoControls);
        card.replaceChild(gallery, card.firstElementChild);
        showImage(0);

        const details = document.createElement("section");
        details.className = "detail_fields";

        [
            ["Description", item.description],
            ["Category", item.category.charAt(0).toUpperCase() + item.category.slice(1)],
            [item.type === "lost" ? "Last seen at" : "Found at", item.location],
            [item.type === "lost" ? "Date lost" : "Date found", window.CampusItems.formatDate(item.date)],
            ["Contact", item.contact]
        ].forEach(([label, value]) => {
            const row = document.createElement("p");
            const heading = document.createElement("strong");
            heading.textContent = label + ": ";
            row.appendChild(heading);
            row.appendChild(document.createTextNode(value));
            details.appendChild(row);
        });

        const heading = document.createElement("h1");
        heading.textContent = typeLabel + " details";
        container.prepend(heading);
        info.appendChild(details);

        const removeButton = document.createElement("button");
        removeButton.className = "remove_listing_button";
        removeButton.type = "button";
        removeButton.textContent = "Mark as reunited & remove listing";
        removeButton.addEventListener("click", () => {
            const confirmed = window.confirm("Remove this item from all Campus Connect listings?");
            if (!confirmed) return;

            try {
                if (!window.CampusItems.deleteItem(item.id)) {
                    message.hidden = false;
                    message.textContent = "This item has already been removed.";
                    return;
                }
                window.location.href = item.type + "_items.html";
            } catch (error) {
                message.hidden = false;
                message.textContent = "The item could not be removed. Check that browser storage is available and try again.";
                console.error("Unable to remove item listing:", error);
            }
        });
        info.appendChild(removeButton);
        message.hidden = true;
    } catch (error) {
        message.textContent = "Item details could not be loaded. Please refresh the page and try again.";
        console.error("Unable to load item details:", error);
    }
}());