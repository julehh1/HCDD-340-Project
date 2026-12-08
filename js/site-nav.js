const primaryNavigation = document.querySelector("body > nav");

if (primaryNavigation) {
    const essentials = [
        { label: "Find resources", href: "resources.html", icon: "icon.resources.png" },
        { label: "Translate", href: "translate.html", icon: "icon.translate.png" },
        { label: "Expenses", href: "expenses.html", icon: "icon.expenses.png" }
    ];
    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    const siteHeader = document.createElement("header");
    const essentialsNavigation = document.createElement("nav");
    const links = document.createElement("ul");

    siteHeader.className = "site-header";
    essentialsNavigation.className = "essentials-nav";
    essentialsNavigation.setAttribute("aria-label", "Travel essentials");
    links.className = "essentials-nav-list";

    essentials.forEach((item) => {
        const listItem = document.createElement("li");
        const link = document.createElement("a");
        const icon = document.createElement("img");
        const label = document.createElement("span");

        link.href = item.href;
        if (currentPage === item.href) {
            link.setAttribute("aria-current", "page");
        }

        icon.src = `../images/${item.icon}`;
        icon.alt = "";
        icon.setAttribute("aria-hidden", "true");
        label.textContent = item.label;
        link.append(icon, label);
        listItem.append(link);
        links.append(listItem);
    });

    essentialsNavigation.append(links);
    primaryNavigation.before(siteHeader);
    siteHeader.append(primaryNavigation, essentialsNavigation);
}
