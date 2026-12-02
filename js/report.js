document.querySelectorAll("[data-report-form]").forEach((form) => {
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const notice = form.querySelector(".form_notice");
        const submitButton = form.querySelector("[type='submit']");
        submitButton.disabled = true;
        notice.textContent = "";

        try {
            const formData = new FormData(form);
            const selectedImages = Array.from(form.querySelector("[name='image']").files);
            const item = {
                id: window.crypto && typeof window.crypto.randomUUID === "function"
                    ? window.crypto.randomUUID()
                    : "item-" + Date.now() + "-" + Math.random().toString(16).slice(2),
                type: window.location.pathname.endsWith("report_found.html") ? "found" : "lost",
                name: String(formData.get("itemName")).trim(),
                category: String(formData.get("category")).toLowerCase(),
                description: String(formData.get("description")).trim(),
                location: String(formData.get("location")).trim(),
                date: String(formData.get("date")),
                contact: String(formData.get("contact")).trim(),
                images: await Promise.all(selectedImages.map(window.CampusItems.readResizedImage)),
                createdAt: new Date().toISOString()
            };

            window.CampusItems.saveItem(item);
            window.location.href = item.type === "found" ? "found_items.html" : "lost_items.html";
        } catch (error) {
            notice.textContent = error instanceof Error
                ? error.message + " Check that browser storage is available and try again."
                : "We couldn't save your report. Check that browser storage is available and try again.";
            console.error("Unable to save item report:", error);
            submitButton.disabled = false;
        }
    });
});