(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const stage = document.querySelector(".stage");
  const cinema = document.querySelector(".cinema");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const places = window.ODLContent.destinations;
  const tours = window.ODLContent.tours;
  const credits = {"hero":{"title":"Evening SIgiriya.jpg","author":"RibbitTT2904","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:Evening_SIgiriya.jpg"},"hills":{"title":"Ella Gap (Valley), dramatic clouds in mountains of Sri Lanka.jpg","author":"Vyacheslav Argenberg","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:Ella_Gap_%28Valley%29%2C_dramatic_clouds_in_mountains_of_Sri_Lanka.jpg"},"coast":{"title":"Aerial view of Mirissa beach, Srilanka.jpg","author":"Abishek Palraj","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:Aerial_view_of_Mirissa_beach%2C_Srilanka.jpg"},"train":{"title":"Beautiul Sri Lanka.jpg","author":"Ravindu Thaksara","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:Beautiul_Sri_Lanka.jpg"},"galle":{"title":"Galle Fort Lighthouse.jpg","author":"Rovin Shanila","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:Galle_Fort_Lighthouse.jpg"},"kandy":{"title":"SL Kandy asv2020-01 img34 Sacred Tooth Temple.jpg","author":"A.Savin","license":"FAL","licenseUrl":"http://artlibre.org/licence/lal/en","source":"https://commons.wikimedia.org/wiki/File:SL_Kandy_asv2020-01_img34_Sacred_Tooth_Temple.jpg"},"yala":{"title":"Leopard in Yala National Park.jpg","author":"Mahoora Tented Safari Camps","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0","source":"https://commons.wikimedia.org/wiki/File:Leopard_in_Yala_National_Park.jpg"}};
  const rail = $("destinationRail");
  let activePlace = null, selected = new Set(), brief = "", startingTour = null, activeTour = null;
  try {
    const saved = JSON.parse(localStorage.getItem("odl-island-trip") || "{}");
    selected = new Set((saved.places || []).filter(id => places.some(p => p.id === id)));
    if (saved.date) $("date").value = saved.date;
    if (saved.days) $("days").value = saved.days;
    if (saved.travelers) $("travelers").value = saved.travelers;
    if (saved.stay) $("stay").value = saved.stay;
    if (saved.notes) $("tripNotes").value = saved.notes;
    startingTour = tours.find(tour => tour.id === saved.tour) || null;
  } catch (_) {}
  function save() {
    try {
      localStorage.setItem("odl-island-trip", JSON.stringify({
        places: [...selected], date: $("date").value, days: $("days").value, travelers: $("travelers").value,
        stay: $("stay").value, notes: $("tripNotes").value, tour: startingTour && startingTour.id
      }));
    } catch (_) {}
  }
  places.forEach(place => {
    const card = document.createElement("button");
    card.className = "destination-card";
    card.setAttribute("aria-label", "Explore " + place.name);
    const image = document.createElement("img");
    image.src = "photos/" + place.id + ".jpg";
    image.alt = "";
    image.loading = "lazy";
    const body = document.createElement("div");
    body.className = "card-body";
    const label = document.createElement("div");
    label.className = "label";
    label.textContent = place.type + " · " + place.region;
    const title = document.createElement("div");
    title.className = "card-title";
    const name = document.createElement("strong");
    name.textContent = place.name;
    const arrow = document.createElement("i");
    arrow.textContent = "↗";
    arrow.setAttribute("aria-hidden", "true");
    title.append(name, arrow);
    const description = document.createElement("p");
    description.textContent = place.short;
    body.append(label, title, description);
    card.append(image, body);
    card.onclick = () => openDetail(place);
    rail.append(card);
  });
  function catalogueCard(item, isTour) {
    const card = document.createElement("button");
    card.className = "guide-card";
    card.setAttribute("aria-label", (isTour ? "View tour " : "Explore ") + item.name);
    const image = document.createElement("img");
    image.src = "photos/" + (isTour ? item.image : item.id) + ".jpg";
    image.alt = "";
    image.loading = "lazy";
    const body = document.createElement("div");
    body.className = "guide-card-body";
    const meta = document.createElement("div");
    meta.className = "label";
    meta.textContent = isTour ? item.days + " days · " + item.theme : item.type + " · " + item.region;
    const title = document.createElement("h3");
    title.textContent = item.name;
    const description = document.createElement("p");
    description.textContent = isTour ? item.description : item.short;
    const action = document.createElement("span");
    action.className = "guide-action";
    action.textContent = isTour ? "View route ↗" : "Explore destination ↗";
    body.append(meta, title, description);
    if (isTour) {
      const route = document.createElement("p");
      route.className = "guide-route";
      route.textContent = item.route;
      body.append(route);
    }
    body.append(action);
    card.append(image, body);
    card.onclick = () => isTour ? openTour(item) : openDetail(item);
    return card;
  }
  function setupCatalogue(gridId, filterId, items, filters, matches, isTour) {
    const grid = $(gridId), bar = $(filterId);
    function render(filter) {
      grid.replaceChildren(...items.filter(item => matches(item, filter)).map(item => catalogueCard(item, isTour)));
      [...bar.children].forEach(button => button.setAttribute("aria-pressed", String(button.dataset.filter === filter)));
    }
    filters.forEach(([value, label]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.filter = value;
      button.textContent = label;
      button.onclick = () => render(value);
      bar.append(button);
    });
    render(filters[0][0]);
  }
  setupCatalogue("placeGrid", "placeFilters", places,
    [["all", "All places"], ["Culture", "Culture"], ["Hill country", "Hill country"], ["Coast", "Coast"], ["Wildlife", "Wildlife"]],
    (place, filter) => filter === "all" || place.categories.includes(filter), false);
  setupCatalogue("tourGrid", "tourFilters", tours,
    [["all", "All routes"], ["short", "Up to 5 days"], ["classic", "6–9 days"], ["extended", "10+ days"]],
    (tour, filter) => filter === "all" || (filter === "short" && tour.days <= 5) ||
      (filter === "classic" && tour.days >= 6 && tour.days <= 9) || (filter === "extended" && tour.days >= 10), true);
  function openTour(tour) {
    activeTour = tour;
    $("tourImage").src = "photos/" + tour.image + ".jpg";
    $("tourImage").alt = "";
    $("tourMeta").textContent = tour.days + " days · " + tour.theme;
    $("tourTitle").textContent = tour.name;
    $("tourDescription").textContent = tour.description;
    $("tourRoute").textContent = tour.route;
    $("tourDetail").showModal();
  }
  $("customizeTour").onclick = () => {
    if (!activeTour) return;
    startingTour = activeTour;
    selected = new Set(activeTour.stops);
    $("days").value = activeTour.days;
    $("tourDetail").close();
    save();
    openPlanner();
  };
  function openDetail(place) {
    activePlace = place;
    $("detailImage").src = "photos/" + place.id + ".jpg";
    $("detailImage").alt = place.name;
    $("detailRegion").textContent = place.type + " · " + place.region;
    $("detailTitle").textContent = place.name;
    $("detailDescription").textContent = place.detail;
    updateAdd();
    $("detail").showModal();
  }
  function updateAdd() {
    $("addPlace").textContent = selected.has(activePlace.id) ? "Remove from my trip" : "Add to my trip";
  }
  $("addPlace").onclick = () => {
    selected.has(activePlace.id) ? selected.delete(activePlace.id) : selected.add(activePlace.id);
    save();
    updateAdd();
  };
  function openPlanner() {
    if ($("detail").open) $("detail").close();
    $("checks").replaceChildren();
    places.forEach(place => {
      const label = document.createElement("label");
      const check = document.createElement("input");
      check.type = "checkbox";
      check.checked = selected.has(place.id);
      check.onchange = () => {
        check.checked ? selected.add(place.id) : selected.delete(place.id);
        save();
        $("briefArea").hidden = true;
      };
      label.append(check, document.createTextNode(place.name));
      $("checks").append(label);
    });
    $("briefArea").hidden = true;
    $("startingRoute").hidden = !startingTour;
    $("startingRoute").textContent = startingTour ? "Starting route · " + startingTour.name : "";
    $("planner").showModal();
    closeMenu();
  }
  document.querySelectorAll("[data-plan]").forEach(button => button.onclick = openPlanner);
  document.querySelectorAll("[data-close]").forEach(button => button.onclick = () => button.closest("dialog").close());
  document.querySelectorAll("dialog").forEach(dialog => dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  }));
  $("tripForm").addEventListener("input", () => { save(); $("briefArea").hidden = true; });
  $("tripForm").onsubmit = event => {
    event.preventDefault();
    save();
    const stops = places.filter(p => selected.has(p.id));
    brief = "ODL TRAVELS — SRI LANKA\n\n" + (startingTour ? "Starting route: " + startingTour.name + "\nSuggested route: " + startingTour.route + "\n" : "") +
      "Start: " + ($("date").value || "Flexible") +
      "\nTravelers: " + $("travelers").value + "\nLength: " + $("days").value + " days\nAccommodation: " + $("stay").value + "\n\nDestinations:\n" +
      (stops.length ? stops.map((p, i) => (i + 1) + ". " + p.name + " — " + p.region).join("\n") : "Open to suggestions") +
      "\nNotes: " + ($("tripNotes").value.trim() || "None") + "\n\nConfirm travel times and availability before booking.";
    $("brief").textContent = brief;
    $("shareWhatsApp").href = "https://wa.me/94762790528?text=" + encodeURIComponent(brief);
    $("briefArea").hidden = false;
    $("briefArea").scrollIntoView({ block: "nearest" });
  };
  $("download").onclick = () => {
    const url = URL.createObjectURL(new Blob([brief], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "ODL-Sri-Lanka-trip.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  function moveRail(direction) {
    const card = rail.firstElementChild;
    const gap = parseFloat(getComputedStyle(rail).columnGap) || 16;
    rail.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: reduced.matches ? "instant" : "smooth" });
  }
  $("previous").onclick = () => moveRail(-1);
  $("next").onclick = () => moveRail(1);
  Object.values({ ...credits, tea: {
    title: "Nuwara Eliya Tea.jpg", author: "Curved.kiwix", license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/wiki/File:Nuwara_Eliya_Tea.jpg"
  }}).forEach(credit => {
    const li = document.createElement("li");
    const source = document.createElement("a");
    source.href = credit.source;
    source.textContent = credit.title + " — " + credit.author;
    source.target = "_blank"; source.rel = "noopener";
    const license = document.createElement("a");
    license.href = credit.licenseUrl;
    license.textContent = credit.license;
    license.target = "_blank"; license.rel = "noopener";
    li.append(source, document.createTextNode(" · "), license);
    $("credits").append(li);
  });

  const menu = document.querySelector(".menu-toggle");
  const nav = $("navigation");
  function closeMenu() { nav.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); }
  menu.onclick = () => {
    const open = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
  };
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  const clamp = v => Math.max(0, Math.min(1, v));
  const smooth = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const distance = () => Math.max(0, Math.min(3400, -cinema.getBoundingClientRect().top));
  let current = distance(), mouseX = 0, mouseY = 0, targetX = 0, targetY = 0, pending = false;
  const write = (key, value) => stage.style.setProperty("--" + key, String(value));
  function copy(el, opacity, y, centered = false) {
    el.style.opacity = opacity;
    el.style.transform = (centered ? "translate(-50%, -50%) " : "") + "translateY(" + y + "px)";
    el.inert = opacity < 0.04;
  }
  function tick() {
    pending = false;
    const target = distance();
    current = reduced.matches ? target : lerp(current, target, .14);
    if (Math.abs(current - target) < .08) current = target;
    if (reduced.matches) { mouseX = mouseY = targetX = targetY = 0; }
    else { mouseX = lerp(mouseX, targetX, .12); mouseY = lerp(mouseY, targetY, .12); }
    const p = clamp(current / 3400);
    const introExit = smooth(.025, .19, p);
    const split = smooth(.13, .40, p);
    const coast = smooth(.46, .63, p);
    const gallery = smooth(.79, .98, p);
    const hillText = smooth(.30, .39, p) * (1 - smooth(.47, .55, p));
    const coastText = smooth(.56, .65, p) * (1 - smooth(.75, .83, p));
    write("hero-opacity", 1 - smooth(.37, .41, p));
    write("hill-opacity", 1 - coast);
    write("coast-opacity", coast);
    write("split", split * 1.25);
    write("split-rise", (-split * 90 - p * 20 + mouseY * 5) + "px");
    write("cover-scale", 1.04 + p * .17);
    write("hill-scale", 1.1 - split * .085 + coast * .04);
    write("coast-scale", 1.1 - coast * .08);
    write("gallery-dark", gallery * .68);
    write("mx", mouseX * 10 + "px");
    write("my", mouseY * 6 + "px");
    $("introCopy").style.opacity = 1 - introExit;
    $("introCopy").style.transform = "translateY(" + (-introExit * 110) + "px)";
    $("introDescription").style.opacity = 1 - introExit;
    $("introDescription").style.transform = "translate(-50%, " + (introExit * 65) + "px)";
    copy($("highlands"), hillText, (1 - hillText) * 36, true);
    copy($("coast"), coastText, (1 - coastText) * 36, true);
    const collection = $("destinations");
    collection.style.opacity = gallery;
    collection.style.transform = "translateX(" + ((1 - gallery) * 85) + "vw)";
    collection.inert = gallery < .94;
    $("scrollCue").style.opacity = 1 - introExit;
    $("progressFill").style.width = ((p * .75 + .25) * 100) + "%";
    let chapter = p < .30 ? 1 : p < .56 ? 2 : p < .82 ? 3 : 4;
    $("chapter").textContent = String(chapter).padStart(2, "0");
    $("locationName").textContent = ["Sigiriya, Sri Lanka", "Ella, Hill Country", "Mirissa, Southern Coast", "Sri Lanka · Destinations"][chapter - 1];
    if (Math.abs(current - target) > .08 || Math.abs(mouseX - targetX) > .001 || Math.abs(mouseY - targetY) > .001) request();
  }
  function request() { if (!pending) { pending = true; requestAnimationFrame(tick); } }
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  window.addEventListener("pointermove", event => {
    if (reduced.matches || event.pointerType === "touch") return;
    targetX = event.clientX / innerWidth - .5;
    targetY = event.clientY / innerHeight - .5;
    request();
  }, { passive: true });
  reduced.addEventListener("change", request);
  const offsets = { "#intro": 0, "#highlands": 1430, "#coast": 2260, "#destinations": 3370 };
  function navigate(hash, record = true) {
    if (!(hash in offsets)) return;
    const top = window.scrollY + cinema.getBoundingClientRect().top + offsets[hash];
    window.scrollTo({ top, behavior: reduced.matches ? "instant" : "smooth" });
    if (record && location.hash !== hash) history.pushState(null, "", hash);
    closeMenu();
  }
  document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener("click", event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const hash = link.getAttribute("href");
    if (hash in offsets) { event.preventDefault(); navigate(hash); }
  }));
  window.addEventListener("popstate", () => { if (location.hash in offsets) navigate(location.hash, false); });
  request();
  if (location.hash in offsets) window.addEventListener("load", () => navigate(location.hash, false), { once: true });
})();
