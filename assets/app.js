(() => {
  "use strict";

  const FALLBACK_GATEWAYS = ["192.168.1.1", "192.168.0.1", "192.168.8.1"];
  const DIRECTORY_PAGE_SIZE = 12;
  const state = {
    catalog: null,
    country: "",
    countryConfirmed: false,
    selection: null,
    directoryTab: "providers",
    directoryLimit: DIRECTORY_PAGE_SIZE,
    device: null,
    connectionType: "unknown",
    suggestionItems: [],
    activeSuggestion: -1
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const SW = {
  "Skip to main content": "Ruka hadi maudhui makuu",
  "Help Centre": "Kituo cha Msaada",
  "Privacy": "Faragha",
  "SautiLink products": "Bidhaa za SautiLink",
  "Setup": "Mipangilio",
  "Directory": "Orodha",
  "Guides": "Miongozo",
  "Safety": "Usalama",
  "Wi-Fi Setup": "Mipangilio ya Wi-Fi",
  "Setup guide": "Mwongozo wa mipangilio",
  "Get started": "Anza",
  "Your Wi-Fi.": "Wi-Fi yako.",
  "A simpler setup.": "Mipangilio rahisi zaidi.",
  "Find the way to your router settings. Choose your provider or router brand, and we’ll guide you to a likely local gateway or official setup app.": "Fikia mipangilio ya router yako. Chagua mtoa huduma au chapa ya router, nasi tutakuongoza kwenye anwani inayofaa au programu rasmi.",
  "Start your setup": "Anza kuweka mipangilio",
  "Read the guide": "Soma mwongozo",
  "Let’s find your router.": "Tutafute router yako.",
  "Start with the details you know.": "Anza na taarifa unazozijua.",
  "1 of 3": "1 kati ya 3",
  "Device": "Kifaa",
  "Connection": "Muunganisho",
  "Region": "Eneo",
  "Checking…": "Inakagua…",
  "Checking your connection": "Inakagua muunganisho wako",
  "We only read signals your browser chooses to share.": "Tunasoma taarifa ambazo kivinjari chako kinaruhusu kushiriki pekee.",
  "Country or territory": "Nchi au eneo",
  "Loading countries…": "Inapakia nchi…",
  "Internet provider or router brand": "Mtoa huduma ya intaneti au chapa ya router",
  "Loading the router directory. Common gateway links are available below.": "Orodha ya router inapakiwa. Anwani za kawaida zinapatikana hapa chini.",
  "Best match": "Pendekezo bora",
  "Change": "Badilisha",
  "Recommended setup route": "Njia inayopendekezwa",
  "Open gateway": "Fungua gateway",
  "Local gateway links open directly on your own network. SautiLink never receives your router login.": "Viungo vya gateway vinafunguka moja kwa moja kwenye mtandao wako. SautiLink haipokei taarifa zako za kuingia kwenye router.",
  "Router models can vary. Check the device label if the first route does not work.": "Modeli za router hutofautiana. Angalia lebo ya kifaa ikiwa njia ya kwanza haifanyi kazi.",
  "No installation": "Hakuna usakinishaji",
  "No password collection": "Hakuna ukusanyaji wa nywila",
  "No network scan": "Hakuna uchunguzi wa mtandao",
  "A little guidance. A clearer connection.": "Mwongozo mfupi. Muunganisho bora.",
  "Popular network providers": "Watoa huduma maarufu",
  "Choose your provider to find its setup route. More networks are available in the directory.": "Chagua mtoa huduma wako upate njia ya mipangilio. Mitandao mingine inapatikana kwenye orodha.",
  "Yas (formerly Tigo)": "Yas (zamani Tigo)",
  "Halotel Router & Fibre": "Halotel Router na Fibre",
  "A place to find": "Mahali pa kupata",
  "your next step.": "hatua yako inayofuata.",
  "Browse providers, router brands and common gateways. Choose a profile to see its suggested setup route.": "Vinjari watoa huduma, chapa za router na anwani za kawaida. Chagua wasifu ili kuona njia inayopendekezwa.",
  "setup profiles": "wasifu wa mipangilio",
  "Providers": "Watoa huduma",
  "Router brands": "Chapa za router",
  "Gateways": "Anwani za gateway",
  "All countries": "Nchi zote",
  "Loading the directory…": "Orodha inapakiwa…",
  "No matching profile yet.": "Hakuna wasifu unaolingana kwa sasa.",
  "Try the name on your router’s label, or use a common gateway below.": "Jaribu jina kwenye lebo ya router yako, au tumia anwani ya kawaida hapa chini.",
  "Show more": "Onyesha zaidi",
  "Directory inclusion is informational, not an endorsement. Provider equipment and gateway addresses may change by plan, model, or region.": "Orodha hii ni kwa taarifa tu, si udhamini. Vifaa na anwani za gateway zinaweza kutofautiana kwa kifurushi, modeli au eneo.",
  "Know your gateway?": "Unaijua gateway yako?",
  "Go straight there.": "Fungua moja kwa moja.",
  "Connect to your router’s Wi-Fi first, then try a common local address. The right one depends on your network.": "Unganisha Wi-Fi ya router kwanza, kisha jaribu anwani ya kawaida. Anwani sahihi inategemea mtandao wako.",
  "Most common": "Inayotumika zaidi",
  "Home routers": "Router za nyumbani",
  "Mobile routers": "Router za simu",
  "Fiber and cable": "Fibre na kebo",
  "MikroTik default": "Chaguo la awali la MikroTik",
  "Alternative LAN": "LAN mbadala",
  "A few steps.": "Hatua chache.",
  "You’re on your way.": "Uko njiani.",
  "Start with a connection to your router. Its own settings page or official app will take you through any changes.": "Anza kwa kuunganishwa na router yako. Ukurasa wake wa mipangilio au programu rasmi itakuongoza kufanya mabadiliko.",
  "Join the router's network": "Unganisha mtandao wa router",
  "Use Wi-Fi or an Ethernet cable. Mobile data alone cannot reach most local router pages.": "Tumia Wi-Fi au kebo ya Ethernet. Data ya simu pekee haiwezi kufikia kurasa nyingi za router.",
  "Open the recommended route": "Fungua njia inayopendekezwa",
  "Try the primary gateway, then an alternative. Mesh systems may send you to an official app.": "Jaribu gateway kuu, kisha mbadala. Mifumo ya mesh inaweza kukupeleka kwenye programu rasmi.",
  "Use the router's own credentials": "Tumia taarifa za kuingia za router",
  "Look at the device label or credentials set by the owner. Never enter them on an unrelated website.": "Angalia lebo ya kifaa au taarifa zilizowekwa na mmiliki. Usiziingize kwenye tovuti isiyohusiana.",
  "Find your gateway address": "Tafuta anwani ya gateway",
  "Your operating system can show the exact gateway used by the network.": "Mfumo wa kifaa chako unaweza kuonyesha gateway halisi inayotumika.",
  "Open your network settings.": "Fungua mipangilio ya mtandao.",
  "Select the connected Wi-Fi network.": "Chagua mtandao wa Wi-Fi uliounganishwa.",
  "Look for Router, Gateway, or Default gateway.": "Tafuta Router, Gateway au Default gateway.",
  "Copy these steps": "Nakili hatua hizi",
  "Your router.": "Router yako.",
  "Your credentials.": "Taarifa zako za kuingia.",
  "We don’t ask for your router password or scan devices on your network. Gateway links open directly between your browser and your router.": "Hatuombi nywila ya router wala kuchunguza vifaa kwenye mtandao wako. Viungo vya gateway vinafunguka moja kwa moja kati ya kivinjari na router yako.",
  "Read privacy policy": "Soma sera ya faragha",
  "A little more": "Msaada zaidi",
  "help, right here.": "hapa hapa.",
  "Answers to common questions about finding and opening your router settings.": "Majibu ya maswali ya kawaida kuhusu kutafuta na kufungua mipangilio ya router yako.",
  "Visit the Help Centre": "Tembelea kituo cha msaada",
  "Can this page detect my exact router model?": "Ukurasa huu unaweza kutambua modeli halisi ya router yangu?",
  "No. An ordinary website cannot read your Wi-Fi name or exact router model. We use general browser hints and your confirmed provider or brand to make a transparent recommendation.": "Hapana. Tovuti ya kawaida haiwezi kusoma jina la Wi-Fi au modeli halisi ya router. Tunatumia taarifa za jumla za kivinjari na mtoa huduma au chapa uliyochagua kutoa pendekezo.",
  "Why does the router page fail to open?": "Kwa nini ukurasa wa router haufunguki?",
  "Check that you are connected to the router's Wi-Fi, turn off mobile data or VPN temporarily, and try another listed gateway. Some mesh systems work only through their official app.": "Hakikisha umeunganishwa na Wi-Fi ya router, zima data ya simu au VPN kwa muda, kisha jaribu gateway nyingine. Baadhi ya mifumo ya mesh hutumia programu rasmi pekee.",
  "Is a “not secure” message normal on a local gateway?": "Je, ujumbe wa “not secure” ni wa kawaida kwenye gateway ya ndani?",
  "Many routers use a local HTTP page or a self-signed certificate. Confirm that the address is a local gateway and never continue if the page sends you to an unfamiliar public domain.": "Router nyingi hutumia HTTP ya ndani au cheti kilichojisaini. Hakikisha anwani ni gateway ya ndani; usiendelee ikiwa ukurasa unakupeleka kwenye domain ya umma usiyoijua.",
  "Does SautiLink know my router password?": "Je, SautiLink inajua nywila ya router yangu?",
  "No. Local gateway pages communicate directly with the router on your network. SautiLink does not request or receive the credentials you enter there.": "Hapana. Kurasa za gateway zinawasiliana moja kwa moja na router kwenye mtandao wako. SautiLink haiombi wala kupokea taarifa za kuingia unazoandika huko.",
  "More ways to make": "Njia zaidi za",
  "the most of SautiLink.": "kunufaika na SautiLink.",
  "Explore tools for your everyday digital life.": "Gundua zana za maisha yako ya kidijitali.",
  "Explore SautiLink": "Gundua SautiLink",
  "Setup assistant": "Msaidizi wa mipangilio",
  "Contact": "Mawasiliano",
  "Legal": "Sheria",
  "Terms": "Masharti",
  "© 2026 SautiLink Corporation. All rights reserved.": "© 2026 SautiLink Corporation. Haki zote zimehifadhiwa.",
  "Router names and trademarks belong to their respective owners.": "Majina na alama za biashara za router ni mali ya wamiliki husika.",
  "Enable JavaScript for the setup assistant and directory. You can still use the common gateway links and setup guide.": "Washa JavaScript kutumia msaidizi na orodha. Bado unaweza kutumia viungo vya gateway na mwongozo.",
  "Primary navigation": "Urambazaji mkuu",
  "Mobile navigation": "Urambazaji wa simu",
  "Wi-Fi setup navigation": "Urambazaji wa mipangilio ya Wi-Fi",
  "SautiLink Router home": "Mwanzo wa SautiLink Router",
  "Breadcrumb": "Njia ya ukurasa",
  "Setup progress": "Maendeleo ya mipangilio",
  "General browser hints": "Taarifa za jumla za kivinjari",
  "Search countries": "Tafuta nchi",
  "Provider or router name": "Jina la mtoa huduma au router",
  "Clear search": "Futa utafutaji",
  "Providers and router brands": "Watoa huduma na chapa za router",
  "Directory type": "Aina ya orodha",
  "Search the directory": "Tafuta kwenye orodha",
  "Filter providers by country": "Chuja watoa huduma kwa nchi",
  "Unknown region": "Eneo halijulikani",
  "Use light theme": "Tumia mandhari angavu",
  "Use dark theme": "Tumia mandhari meusi",
  "Open navigation": "Fungua menyu",
  "Close navigation": "Funga menyu",
  "Desktop": "Kompyuta",
  "Tablet": "Tableti",
  "Mobile": "Simu",
  "Find the gateway on Windows": "Tafuta gateway kwenye Windows",
  "Windows calls your router address the Default Gateway.": "Windows huiita anwani ya router yako Default Gateway.",
  "Open Command Prompt.": "Fungua Command Prompt.",
  "Run ipconfig.": "Endesha ipconfig.",
  "Find Default Gateway under the active Wi-Fi adapter.": "Tafuta Default Gateway chini ya adapta ya Wi-Fi inayotumika.",
  "Find the gateway on macOS": "Tafuta gateway kwenye macOS",
  "macOS shows the address in the connected network's TCP/IP details.": "macOS huonyesha anwani kwenye taarifa za TCP/IP za mtandao uliounganishwa.",
  "Open System Settings, then Network.": "Fungua System Settings, kisha Network.",
  "Select Wi-Fi and choose Details.": "Chagua Wi-Fi, kisha Details.",
  "Open TCP/IP and look for Router.": "Fungua TCP/IP na utafute Router.",
  "Find the gateway on iPhone or iPad": "Tafuta gateway kwenye iPhone au iPad",
  "iOS shows the router address beside the connected Wi-Fi network.": "iOS huonyesha anwani ya router kwenye taarifa za mtandao wa Wi-Fi.",
  "Open Settings, then Wi-Fi.": "Fungua Settings, kisha Wi-Fi.",
  "Tap the information button beside the connected network.": "Gusa kitufe cha taarifa kando ya mtandao uliounganishwa.",
  "Look for Router under IPv4 Address.": "Tafuta Router chini ya IPv4 Address.",
  "Find the gateway on Android": "Tafuta gateway kwenye Android",
  "Android labels the address Router or Gateway, depending on the device.": "Android huiita anwani Router au Gateway, kutegemea kifaa.",
  "Open Settings, then Wi-Fi or Internet.": "Fungua Settings, kisha Wi-Fi au Internet.",
  "Open the connected network's details.": "Fungua taarifa za mtandao uliounganishwa.",
  "Expand Advanced and look for Gateway or Router.": "Fungua Advanced na utafute Gateway au Router.",
  "Find the gateway on Linux": "Tafuta gateway kwenye Linux",
  "Your active default route points to the router.": "Njia kuu inayotumika inaelekea kwenye router.",
  "Open a terminal.": "Fungua terminal.",
  "Run ip route.": "Endesha ip route.",
  "Read the address after default via.": "Soma anwani baada ya default via.",
  "Find the gateway on your phone": "Tafuta gateway kwenye simu yako",
  "Your Wi-Fi details show the router or gateway address.": "Taarifa za Wi-Fi zinaonyesha anwani ya router au gateway.",
  "Open Wi-Fi settings.": "Fungua mipangilio ya Wi-Fi.",
  "Find your exact gateway": "Tafuta gateway yako halisi",
  "Your operating system can show the local address used by the network.": "Mfumo wa kifaa chako unaweza kuonyesha anwani ya ndani inayotumika.",
  "Open network settings.": "Fungua mipangilio ya mtandao.",
  "Select the active Wi-Fi or Ethernet connection.": "Chagua muunganisho wa Wi-Fi au Ethernet unaotumika.",
  "Offline": "Nje ya mtandao",
  "You appear to be offline": "Inaonekana hujaunganishwa",
  "Connect to your router's Wi-Fi before opening its setup page.": "Unganisha Wi-Fi ya router kabla ya kufungua ukurasa wake wa mipangilio.",
  "Wi-Fi connection confirmed": "Muunganisho wa Wi-Fi umethibitishwa",
  "Ethernet connection confirmed": "Muunganisho wa Ethernet umethibitishwa",
  "You can open a local router gateway from this device.": "Unaweza kufungua gateway ya ndani kutoka kwenye kifaa hiki.",
  "Mobile data": "Data ya simu",
  "Connect to the router's Wi-Fi": "Unganisha Wi-Fi ya router",
  "Mobile data usually cannot reach a local router gateway.": "Data ya simu kwa kawaida haiwezi kufikia gateway ya ndani.",
  "Online · not shared": "Mtandaoni · haijashirikiwa",
  "Wi-Fi status is not shared": "Hali ya Wi-Fi haijashirikiwa",
  "Your browser keeps this private. Confirm that you joined the router's network.": "Kivinjari chako huhifadhi taarifa hii kwa faragha. Hakikisha umeunganishwa na mtandao wa router.",
  "Choose manually": "Chagua mwenyewe",
  "Select your country": "Chagua nchi yako",
  "No matching provider or router. Try the name on your router’s label, or use a common gateway below.": "Hakuna mtoa huduma au router inayolingana. Jaribu jina kwenye lebo ya router, au gateway ya kawaida hapa chini.",
  "Router manufacturer": "Mtengenezaji wa router",
  "No regional profile selected. Search the name printed on your router.": "Hakuna eneo lililochaguliwa. Tafuta jina lililoandikwa kwenye router yako.",
  "Your suggested setup route is ready below. Check the router label if it does not open.": "Njia inayopendekezwa iko tayari hapa chini. Angalia lebo ya router ikiwa haifunguki.",
  "Try this local address first while connected to your router's Wi-Fi.": "Jaribu anwani hii ya ndani kwanza ukiwa umeunganishwa na Wi-Fi ya router.",
  "Provider match": "Mtoa huduma anayelingana",
  "Brand match": "Chapa inayolingana",
  "Use this route while connected to the router's local network.": "Tumia njia hii ukiwa umeunganishwa na mtandao wa ndani wa router.",
  "Open official setup app": "Fungua programu rasmi ya mipangilio",
  "Open official support": "Fungua huduma rasmi ya msaada",
  "Open official management portal": "Fungua tovuti rasmi ya usimamizi",
  "Alternative routes": "Njia mbadala",
  "This recommendation opens an official product page. Local alternatives, when available, remain between your browser and router.": "Pendekezo hili linafungua ukurasa rasmi wa bidhaa. Njia mbadala za ndani zinabaki kati ya kivinjari na router yako.",
  "Provider": "Mtoa huduma",
  "Local gateway setup": "Mipangilio ya gateway ya ndani",
  "Official setup route": "Njia rasmi ya mipangilio",
  "Gateway": "Gateway",
  "Opening a local route. Stay connected to your router.": "Inafungua njia ya ndani. Endelea kuunganishwa na router yako.",
  "Gateway steps copied": "Hatua za gateway zimenakiliwa",
  "Copy is unavailable in this browser": "Kunakili hakupatikani kwenye kivinjari hiki",
  "The catalog is temporarily unavailable. Common gateways remain available below.": "Orodha haipatikani kwa muda. Gateway za kawaida zinapatikana hapa chini.",
  "Use a common gateway below or refresh to load personalized guidance.": "Tumia gateway ya kawaida hapa chini au pakia upya kupata mwongozo.",
  "Directory unavailable": "Orodha haipatikani",
  "Search options": "Tafuta chaguo",
  "No matching options": "Hakuna chaguo linalolingana",
  "Please check this field.": "Tafadhali hakiki sehemu hii.",
  "Router brand": "Chapa ya router",
  "providers": "watoa huduma",
  "brands": "chapa",
  "gateways": "gateway",
  "app": "Programu",
  "cloud": "Wingu",
  "managed": "Inayosimamiwa",
  "fiber": "Fibre",
  "mobile": "Simu",
  "home": "Nyumbani",
  "cable": "Kebo",
  "provider": "Mtoa huduma"
};
  const LANGUAGE_KEY = "sautilink-router-language";
  let language = "en";
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    language = saved === "sw" || saved === "en" ? saved : /^sw(?:[-_]|$)/i.test(navigator.language || "") ? "sw" : "en";
  } catch (_) { /* storage may be blocked */ }
  function tr(text) { return language === "sw" ? SW[text] || text : text; }
  function applyLanguage() {
    document.documentElement.setAttribute("lang", language);
    document.title = language === "sw" ? "Mipangilio ya Wi-Fi — SautiLink Router" : "Wi-Fi Setup — SautiLink Router";
    $$("[data-i18n]").forEach(node => { node.textContent = tr(node.getAttribute("data-i18n")); });
    for (const attr of ["aria-label","placeholder","data-public-select-search-placeholder"]) {
      $$("[data-lang-"+attr+"]").forEach(node => {
        node.setAttribute(attr, tr(node.getAttribute("data-lang-"+attr)));
      });
    }
    const button = $("#language-switch");
    button.setAttribute("aria-pressed", String(language === "sw"));
    button.setAttribute("aria-label", language === "sw" ? "Badilisha lugha kuwa English" : "Switch language to Kiswahili");
    window.SautiRouterTranslate = tr;
  }
  function initLanguage() {
    applyLanguage();
    $("#language-switch").addEventListener("click", () => {
      language = language === "en" ? "sw" : "en";
      try { localStorage.setItem(LANGUAGE_KEY, language); } catch (_) {}
      applyLanguage();
      applyTheme(document.documentElement.dataset.theme);
      elements.menuToggle.setAttribute("aria-label", tr(elements.mobileNav.hidden ? "Open navigation" : "Close navigation"));
      if (state.device) { elements.deviceValue.textContent = tr(state.device.type); renderDeviceGuide(); }
      updateConnectionNotice(state.connectionType);
      elements.regionValue.textContent = state.country ? countryName(state.country) : tr("Choose manually");
      if (state.catalog) {
        const country = elements.country.value, filter = elements.directoryCountry.value;
        createCountryOptions();
        elements.country.value = country; elements.directoryCountry.value = filter;
        if (state.selection) { elements.setupSearch.value = providerName(state.selection); renderRecommendation(); elements.setupHint.textContent = tr("Your suggested setup route is ready below. Check the router label if it does not open."); }
        else renderQuickPicks();
        renderDirectory();
        if (!elements.suggestions.hidden) renderSuggestions(elements.setupSearch.value);
      } else if (elements.country.options[0]) {
        elements.country.options[0].textContent = tr("Loading countries…");
      }
      updateProgress();
      window.SautiPublicSelects?.closeSelect?.(false);
      window.SautiPublicSelects?.refresh?.();
    });
  }

  const elements = {
    header: $("[data-site-header]"),
    mobileNav: $("#mobile-nav"),
    menuToggle: $("[data-menu-toggle]"),
    country: $("#country-select"),
    directoryCountry: $("#directory-country"),
    setupSearch: $("#setup-search"),
    clearSetupSearch: $("#clear-setup-search"),
    suggestions: $("#setup-suggestions"),
    setupHint: $("#setup-hint"),
    quickPicks: $("#quick-picks"),
    recommendation: $("#recommendation"),
    recommendationTitle: $("#recommendation-title"),
    recommendationCopy: $("#recommendation-copy"),
    matchBadge: $("#match-badge"),
    primaryRoute: $("#primary-route"),
    primaryRouteLabel: $("#primary-route-label"),
    alternativeRoutes: $("#alternative-routes"),
    localRouteNote: $("#local-route-note"),
    stepCount: $("#step-count"),
    progressBar: $("#progress-bar"),
    progress: $("#setup-progress"),
    deviceValue: $("#device-value"),
    connectionValue: $("#connection-value"),
    regionValue: $("#region-value"),
    connectionNotice: $("#connection-notice"),
    catalogCount: $("#catalog-count"),
    directorySearch: $("#directory-search"),
    directoryGrid: $("#directory-grid"),
    directorySummary: $("#directory-summary"),
    directoryResults: $("#directory-results"),
    directoryEmpty: $("#directory-empty"),
    showMore: $("#show-more"),
    deviceGuideTitle: $("#device-guide-title"),
    deviceGuideCopy: $("#device-guide-copy"),
    deviceGuideSteps: $("#device-guide-steps"),
    copyGuide: $("#copy-guide"),
    toast: $("#toast")
  };

  function normalize(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function initials(name) {
    return String(name)
      .split(/[\s&+!.-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  }

  // Inert inline SVG templates keep real Huge artwork available even if motion cannot start.
  function appendPublicIcon(parent, name, className = "") {
    const source = document.querySelector(`template[data-router-icon="${name}"]`)?.content?.firstElementChild;
    if (!source?.cloneNode) return false;
    const icon = source.cloneNode(true);
    if (className) icon.classList.add(className);
    parent.append(icon);
    return true;
  }

  function replacePublicIcon(parent, name) {
    const source = document.querySelector(`template[data-router-icon="${name}"]`)?.content?.firstElementChild;
    if (!parent || !source?.cloneNode) return;
    parent.replaceChildren(source.cloneNode(true));
  }

  const PROVIDER_LOGOS = new Set(["airtel","vodacom","yas","ttcl","halotel","mtn","safaricom","orange","liquid","zuku"]);
  function providerName(item) { return tr(item.displayName || item.name); }
  function appendProviderLogo(parent, item) {
    if (!PROVIDER_LOGOS.has(item.logo)) return false;
    const img = document.createElement("img");
    img.className = "provider-logo";
    img.setAttribute("src", "/assets/providers/" + item.logo + "-202612.png");
    img.setAttribute("alt", "");
    img.setAttribute("width", "64");
    img.setAttribute("height", "64");
    img.setAttribute("decoding", "async");
    parent.classList.add("has-provider-logo");
    img.addEventListener("error", () => { img.hidden = true; parent.classList.remove("has-provider-logo"); appendPublicIcon(parent, item.type === "brand" ? "router" : "globe"); });
    parent.append(img);
    return true;
  }

  function countryName(code) {
    if (!code) return tr("Unknown region");
    if (code === "XK") return "Kosovo";
    try {
      const names = new Intl.DisplayNames([language === "sw" ? "sw" : "en"], { type: "region" });
      return names.of(code) || code;
    } catch (_) {
      return code;
    }
  }

  function routeUrl(address) {
    if (/^https?:\/\//i.test(address)) return address;
    return `http://${address}`;
  }

  function isLocalRoute(url) {
    return /^http:\/\//i.test(url);
  }

  function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.hidden = false;
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => {
      elements.toast.hidden = true;
    }, 2800);
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').setAttribute("content", theme === "dark" ? "#0b0b0e" : "#ffffff");
    const toggle = $("[data-theme-toggle]");
    toggle.setAttribute("aria-label", theme === "dark" ? tr("Use light theme") : tr("Use dark theme"));
    toggle.setAttribute("aria-pressed", String(theme === "dark"));
  }

  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem("sautilink-router-theme"); } catch (_) { /* storage can be unavailable */ }
    applyTheme(saved === "dark" ? "dark" : "light");
    const toggle = $("[data-theme-toggle]");
    toggle.hidden = false;
    toggle.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem("sautilink-router-theme", next); } catch (_) { /* ignore */ }
    });
  }

  function initNavigation() {
    const closeMenu = (returnFocus = false) => {
      if (elements.mobileNav.hidden) return;
      elements.mobileNav.hidden = true;
      elements.menuToggle.setAttribute("aria-expanded", "false");
      elements.menuToggle.setAttribute("aria-label", tr("Open navigation"));
      if (returnFocus) elements.menuToggle.focus();
    };
    elements.menuToggle.hidden = false;
    elements.menuToggle.addEventListener("click", () => {
      if (!elements.mobileNav.hidden) return closeMenu();
      elements.mobileNav.hidden = false;
      elements.menuToggle.setAttribute("aria-expanded", "true");
      elements.menuToggle.setAttribute("aria-label", tr("Close navigation"));
      $("a", elements.mobileNav)?.focus();
    });
    $$("a", elements.mobileNav).forEach((link) => link.addEventListener("click", () => closeMenu()));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !elements.mobileNav.hidden) {
        event.preventDefault();
        closeMenu(true);
      }
    });
    document.addEventListener("click", (event) => {
      if (!elements.header.contains(event.target)) closeMenu();
    });
    document.addEventListener("focusin", (event) => {
      if (!elements.header.contains(event.target)) closeMenu();
    });
    const mobile = window.matchMedia("(max-width: 620px)");
    mobile.addEventListener?.("change", (event) => {
      if (!event.matches) {
        const focusWasInside = elements.mobileNav.contains(document.activeElement);
        closeMenu();
        if (focusWasInside) $(".brand", elements.header)?.focus();
      }
    });
  }

  function detectDevice() {
    const ua = navigator.userAgent || "";
    const platform = navigator.userAgentData?.platform || navigator.platform || "";
    const isIPad = /iPad/i.test(ua) || (platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const mobileHint = navigator.userAgentData?.mobile;
    let type = "Desktop";
    let os = "desktop";

    if (isIPad || /Tablet|Android(?!.*Mobile)/i.test(ua)) {
      type = "Tablet";
      os = isIPad ? "ios" : "android";
    } else if (mobileHint || /Mobi|Android|iPhone|iPod/i.test(ua)) {
      type = "Mobile";
      if (/iPhone|iPod/i.test(ua)) os = "ios";
      else if (/Android/i.test(ua)) os = "android";
      else os = "mobile";
    } else if (/Win/i.test(platform) || /Windows/i.test(ua)) {
      type = "Windows PC";
      os = "windows";
    } else if (/Mac/i.test(platform) || /Macintosh/i.test(ua)) {
      type = "Mac";
      os = "macos";
    } else if (/Linux/i.test(platform) || /Linux/i.test(ua)) {
      type = "Linux PC";
      os = "linux";
    }

    state.device = { type, os };
    elements.deviceValue.textContent = tr(type);
    const deviceIcon = ["ios", "android", "mobile"].includes(os) ? "smartphone" : "monitor";
    replacePublicIcon($$(".context-icon")[0], deviceIcon);
    replacePublicIcon($(".device-guide-icon"), deviceIcon);
    renderDeviceGuide();
  }

  function renderDeviceGuide() {
    const guides = {
      windows: {
        title: tr("Find the gateway on Windows"),
        copy: tr("Windows calls your router address the Default Gateway."),
        steps: [tr("Open Command Prompt."), tr("Run ipconfig."), tr("Find Default Gateway under the active Wi-Fi adapter.")]
      },
      macos: {
        title: tr("Find the gateway on macOS"),
        copy: tr("macOS shows the address in the connected network's TCP/IP details."),
        steps: [tr("Open System Settings, then Network."), tr("Select Wi-Fi and choose Details."), tr("Open TCP/IP and look for Router.")]
      },
      ios: {
        title: tr("Find the gateway on iPhone or iPad"),
        copy: tr("iOS shows the router address beside the connected Wi-Fi network."),
        steps: [tr("Open Settings, then Wi-Fi."), tr("Tap the information button beside the connected network."), tr("Look for Router under IPv4 Address.")]
      },
      android: {
        title: tr("Find the gateway on Android"),
        copy: tr("Android labels the address Router or Gateway, depending on the device."),
        steps: [tr("Open Settings, then Wi-Fi or Internet."), tr("Open the connected network's details."), tr("Expand Advanced and look for Gateway or Router.")]
      },
      linux: {
        title: tr("Find the gateway on Linux"),
        copy: tr("Your active default route points to the router."),
        steps: [tr("Open a terminal."), tr("Run ip route."), tr("Read the address after default via.")]
      },
      mobile: {
        title: tr("Find the gateway on your phone"),
        copy: tr("Your Wi-Fi details show the router or gateway address."),
        steps: [tr("Open Wi-Fi settings."), tr("Open the connected network's details."), tr("Look for Router, Gateway, or Default gateway.")]
      },
      desktop: {
        title: tr("Find your exact gateway"),
        copy: tr("Your operating system can show the local address used by the network."),
        steps: [tr("Open network settings."), tr("Select the active Wi-Fi or Ethernet connection."), tr("Look for Router, Gateway, or Default gateway.")]
      }
    };
    const guide = guides[state.device?.os] || guides.desktop;
    elements.deviceGuideTitle.textContent = guide.title;
    elements.deviceGuideCopy.textContent = guide.copy;
    elements.deviceGuideSteps.replaceChildren(...guide.steps.map((step) => {
      const item = document.createElement("li");
      item.textContent = step;
      return item;
    }));
  }

  function updateConnectionNotice(type) {
    const notice = elements.connectionNotice;
    notice.className = "notice";
    const title = $("strong", notice);
    const detail = $("p span", notice);
    replacePublicIcon($(".notice-mark", notice), navigator.onLine ? "wifi" : "wifi-off");
    replacePublicIcon($$(".context-icon")[1], navigator.onLine ? "wifi" : "wifi-off");

    if (!navigator.onLine) {
      state.connectionType = "offline";
      elements.connectionValue.textContent = tr("Offline");
      notice.classList.add("notice-danger");
      title.textContent = tr("You appear to be offline");
      detail.textContent = tr("Connect to your router's Wi-Fi before opening its setup page.");
      return;
    }

    const normalized = String(type || "").toLowerCase();
    state.connectionType = normalized || "unknown";
    if (normalized === "wifi" || normalized === "ethernet") {
      elements.connectionValue.textContent = normalized === "wifi" ? "Wi-Fi" : "Ethernet";
      notice.classList.add("notice-success");
      title.textContent = normalized === "wifi" ? tr("Wi-Fi connection confirmed") : tr("Ethernet connection confirmed");
      detail.textContent = tr("You can open a local router gateway from this device.");
    } else if (normalized === "cellular") {
      elements.connectionValue.textContent = tr("Mobile data");
      notice.classList.add("notice-warning");
      title.textContent = tr("Connect to the router's Wi-Fi");
      detail.textContent = tr("Mobile data usually cannot reach a local router gateway.");
    } else {
      elements.connectionValue.textContent = tr("Online · not shared");
      notice.classList.add("notice-neutral");
      title.textContent = tr("Wi-Fi status is not shared");
      detail.textContent = tr("Your browser keeps this private. Confirm that you joined the router's network.");
    }
  }

  function detectConnection() {
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    updateConnectionNotice(connection?.type);
    connection?.addEventListener?.("change", () => updateConnectionNotice(connection.type));
    window.addEventListener("online", () => updateConnectionNotice(connection?.type));
    window.addEventListener("offline", () => updateConnectionNotice(connection?.type));
  }

  function inferCountryFromLocale() {
    const locale = navigator.languages?.[0] || navigator.language || "";
    const match = locale.match(/[-_]([A-Za-z]{2})$/);
    return match ? match[1].toUpperCase() : "";
  }

  async function detectRegion() {
    let code = "";
    try {
      const response = await fetch("/api/context", { headers: { Accept: "application/json" }, cache: "no-store" });
      if (response.ok) {
        const context = await response.json();
        code = String(context.country || "").toUpperCase();
      }
    } catch (_) {
      // Static and offline previews fall back to the browser locale.
    }
    if (!state.catalog?.countryCodes.includes(code)) code = inferCountryFromLocale();
    if (!state.catalog?.countryCodes.includes(code)) code = "";

    // A late browser hint must not replace a choice the visitor already made.
    if (state.countryConfirmed || state.selection) return;

    state.country = code;
    elements.country.value = code;
    elements.directoryCountry.value = code;
    elements.regionValue.textContent = code ? countryName(code) : tr("Choose manually");
    renderQuickPicks();
    renderDirectory();
    updateProgress();
  }

  function createCountryOptions() {
    const options = state.catalog.countryCodes
      .map((code) => ({ code, name: countryName(code) }))
      .sort((a, b) => a.name.localeCompare(b.name));

    const append = (select, firstLabel) => {
      const fragment = document.createDocumentFragment();
      const first = document.createElement("option");
      first.value = "";
      first.textContent = firstLabel;
      fragment.append(first);
      options.forEach(({ code, name }) => {
        const option = document.createElement("option");
        option.value = code;
        option.textContent = name;
        fragment.append(option);
      });
      select.replaceChildren(fragment);
    };
    append(elements.country, tr("Select your country"));
    append(elements.directoryCountry, tr("All countries"));
  }

  function searchableItems(query = "") {
    if (!state.catalog) return [];
    const term = normalize(query);
    const providers = state.catalog.providers
      .filter((item) => !state.country || item.country === state.country)
      .map((item) => ({ ...item, type: "provider", search: normalize([item.name, ...(item.aliases || [])].join(" ")) }));
    const brands = state.catalog.brands
      .map((item) => ({ ...item, type: "brand", search: normalize([item.name, ...(item.aliases || [])].join(" ")) }));
    return [...providers, ...brands]
      .filter((item) => !term || item.search.includes(term))
      .sort((a, b) => {
        const aStart = normalize(a.name).startsWith(term) ? 0 : 1;
        const bStart = normalize(b.name).startsWith(term) ? 0 : 1;
        return aStart - bStart || (a.type === "provider" ? -1 : 1) || a.name.localeCompare(b.name);
      });
  }

  function renderSuggestions(query = "") {
    if (!state.catalog) return;
    const items = searchableItems(query).slice(0, 9);
    state.suggestionItems = items;
    state.activeSuggestion = -1;
    elements.setupSearch.removeAttribute("aria-activedescendant");
    elements.suggestions.replaceChildren();
    if (!items.length) {
      closeSuggestions();
      elements.setupHint.textContent = tr("No matching provider or router. Try the name on your router’s label, or use a common gateway below.");
      return;
    }

    const fragment = document.createDocumentFragment();
    items.forEach((item, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.id = `setup-option-${index}`;
      button.tabIndex = -1;
      button.className = "suggestion-button";
      button.setAttribute("role", "option");
      button.setAttribute("aria-selected", "false");
      const copy = document.createElement("span");
      const title = document.createElement("strong");
      const subtitle = document.createElement("small");
      const type = document.createElement("small");
      title.textContent = providerName(item);
      subtitle.textContent = item.type === "provider" ? countryName(item.country) : language === "sw" ? tr("Router manufacturer") : (item.note || tr("Router manufacturer"));
      type.textContent = item.type === "provider" ? tr("Provider") : tr("Router brand");
      copy.append(title, subtitle);
      if (!appendProviderLogo(button, item)) appendPublicIcon(button, item.type === "provider" ? "globe" : "router");
      button.append(copy, type);
      button.addEventListener("pointerdown", (event) => event.preventDefault());
      button.addEventListener("click", () => selectItem(item));
      fragment.append(button);
    });
    elements.suggestions.append(fragment);
    elements.suggestions.hidden = false;
    elements.setupSearch.setAttribute("aria-expanded", "true");
    elements.setupHint.textContent = language === "sw" ? `${items.length} mapendekezo. Chagua au tumia mishale na Enter.` : `${items.length} suggestions. Choose a result, or use the arrow keys and Enter.`;
  }

  function closeSuggestions() {
    state.activeSuggestion = -1;
    elements.suggestions.hidden = true;
    elements.setupSearch.setAttribute("aria-expanded", "false");
    elements.setupSearch.removeAttribute("aria-activedescendant");
  }

  function activateSuggestion(index) {
    const options = $$("[role=option]", elements.suggestions);
    if (!options.length) return;
    state.activeSuggestion = (index + options.length) % options.length;
    options.forEach((option, optionIndex) => option.setAttribute("aria-selected", String(optionIndex === state.activeSuggestion)));
    const option = options[state.activeSuggestion];
    elements.setupSearch.setAttribute("aria-activedescendant", option.id);
    option.scrollIntoView({ block: "nearest" });
  }

  function renderQuickPicks() {
    if (!state.catalog || state.selection) return;
    const regional = state.catalog.providers.filter((item) => item.country === state.country).slice(0, 5);
    const fallbackIds = ["tp-link", "huawei", "zte", "mikrotik", "netgear"];
    const picks = regional.length
      ? regional.map((item) => ({ ...item, type: "provider" }))
      : state.catalog.brands.filter((item) => fallbackIds.includes(item.id)).map((item) => ({ ...item, type: "brand" }));

    elements.quickPicks.replaceChildren(...picks.map((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quick-pick";
      button.textContent = providerName(item);
      if (!appendProviderLogo(button, item)) appendPublicIcon(button, item.type === "provider" ? "globe" : "router");
      button.addEventListener("click", () => selectItem(item));
      return button;
    }));
    elements.setupHint.textContent = regional.length
      ? (language === "sw" ? `Watoa huduma wanaopendekezwa ${countryName(state.country)}. Chagua mmoja au tafuta chapa ya router.` : `Suggested providers in ${countryName(state.country)}. Choose one or search your router brand.`)
      : tr("No regional profile selected. Search the name printed on your router.");
  }

  function selectItem(item) {
    state.selection = item;
    elements.setupSearch.value = providerName(item);
    elements.clearSetupSearch.hidden = false;
    closeSuggestions();
    elements.quickPicks.replaceChildren();
    elements.setupHint.textContent = tr("Your suggested setup route is ready below. Check the router label if it does not open.");
    renderRecommendation();
    updateProgress();
  }

  function clearSelection(focus = false) {
    state.selection = null;
    elements.setupSearch.value = "";
    elements.clearSetupSearch.hidden = true;
    elements.recommendation.hidden = true;
    closeSuggestions();
    renderQuickPicks();
    updateProgress();
    if (focus) elements.setupSearch.focus();
  }

  function makeRouteLink(address, label) {
    const link = document.createElement("a");
    link.href = routeUrl(address);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = label || address;
    appendPublicIcon(link, "arrow-right");
    return link;
  }

  function renderRecommendation() {
    const item = state.selection;
    if (!item) return;

    const gateways = [...new Set(item.gateways?.length ? item.gateways : FALLBACK_GATEWAYS)];
    let primaryUrl = routeUrl(gateways[0]);
    let primaryLabel = language === "sw" ? `Fungua ${gateways[0]}` : `Open ${gateways[0]}`;
    let alternatives = gateways.slice(1);
    let copy = tr("Try this local address first while connected to your router's Wi-Fi.");
    let localNote = true;

    if (item.type === "provider") {
      elements.matchBadge.textContent = tr("Provider match");
      elements.recommendationTitle.textContent = language === "sw" ? `Pendekezo la mipangilio ya ${providerName(item)}` : `${providerName(item)} setup recommendation`;
      copy = language === "sw" ? `Kulingana na wasifu wa mtoa huduma wa ${countryName(item.country)}. Modeli zinaweza kutofautiana; jaribu njia kwa mpangilio.` : `Based on a ${countryName(item.country)} provider profile. The supplied router model can vary, so try the routes in order.`;
    } else {
      elements.matchBadge.textContent = tr("Brand match");
      elements.recommendationTitle.textContent = language === "sw" ? `Pendekezo la mipangilio ya ${providerName(item)}` : `${providerName(item)} setup recommendation`;
      copy = language === "sw" ? tr("Use this route while connected to the router's local network.") : (item.note || tr("Use this route while connected to the router's local network."));
      if (["app", "cloud", "managed"].includes(item.mode) && item.supportUrl) {
        primaryUrl = item.supportUrl;
        primaryLabel = item.mode === "app" ? tr("Open official setup app") : item.mode === "managed" ? tr("Open official support") : tr("Open official management portal");
        alternatives = gateways;
        localNote = false;
      }
    }

    appendPublicIcon(elements.matchBadge, "check");
    elements.recommendationTitle.classList.remove("has-provider-logo");
    if (!appendProviderLogo(elements.recommendationTitle, item)) appendPublicIcon(elements.recommendationTitle, "router", "recommendation-title-icon");
    elements.recommendationCopy.textContent = copy;
    elements.primaryRoute.href = primaryUrl;
    elements.primaryRouteLabel.textContent = primaryLabel;
    elements.alternativeRoutes.replaceChildren();
    if (alternatives.length) {
      const label = document.createElement("span");
      label.className = "sr-only";
      label.textContent = tr("Alternative routes");
      elements.alternativeRoutes.append(label, ...alternatives.slice(0, 4).map((gateway) => makeRouteLink(gateway, gateway)));
    }
    elements.localRouteNote.textContent = localNote
      ? tr("Local gateway links open directly on your own network. SautiLink never receives your router login.")
      : tr("This recommendation opens an official product page. Local alternatives, when available, remain between your browser and router.");
    elements.recommendation.hidden = false;
  }

  function updateProgress() {
    const step = state.selection ? 3 : state.country ? 2 : 1;
    elements.stepCount.textContent = language === "sw" ? `${step} kati ya 3` : `${step} of 3`;
    elements.progressBar.style.width = `${step / 3 * 100}%`;
    elements.progress.setAttribute("aria-valuenow", String(step));
  }

  function directoryItems() {
    const term = normalize(elements.directorySearch.value);
    if (state.directoryTab === "providers") {
      return state.catalog.providers
        .filter((item) => !elements.directoryCountry.value || item.country === elements.directoryCountry.value)
        .filter((item) => normalize([item.name, countryName(item.country), ...(item.aliases || [])].join(" ")).includes(term))
        .sort((a, b) => a.name.localeCompare(b.name));
    }
    if (state.directoryTab === "brands") {
      return state.catalog.brands
        .filter((item) => normalize([item.name, ...(item.aliases || [])].join(" ")).includes(term))
        .sort((a, b) => a.name.localeCompare(b.name));
    }
    return state.catalog.gateways
      .filter((item) => normalize([item.address, item.label, ...(item.tags || [])].join(" ")).includes(term));
  }

  function renderDirectory() {
    if (!state.catalog) return;
    const allItems = directoryItems();
    const visible = allItems.slice(0, state.directoryLimit);
    elements.directoryGrid.replaceChildren();
    elements.directoryEmpty.hidden = allItems.length !== 0;
    elements.showMore.hidden = visible.length >= allItems.length;
    elements.directorySummary.textContent = language === "sw" ? `${allItems.length.toLocaleString()} ${tr(state.directoryTab)} zimepatikana` : `${allItems.length.toLocaleString()} ${state.directoryTab} found`;

    const fragment = document.createDocumentFragment();
    visible.forEach((item) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "directory-card";
      const top = document.createElement("span");
      top.className = "card-topline";
      const icon = document.createElement("span");
      icon.className = "directory-card-icon";
      const type = document.createElement("span");
      type.className = "directory-card-type";
      const title = document.createElement("strong");
      const subtitle = document.createElement("span");
      subtitle.className = "directory-card-subtitle";

      if (state.directoryTab === "providers") {
        if (!appendProviderLogo(icon, item) && !appendPublicIcon(icon, "globe")) icon.textContent = initials(item.name);
        type.textContent = tr("Provider");
        title.textContent = providerName(item);
        subtitle.textContent = countryName(item.country);
        card.addEventListener("click", () => chooseFromDirectory({ ...item, type: "provider" }));
      } else if (state.directoryTab === "brands") {
        if (!appendPublicIcon(icon, item.mode === "cloud" ? "cloud" : "router")) icon.textContent = initials(item.name);
        type.textContent = item.mode === "browser" ? "Router" : tr(item.mode);
        title.textContent = item.name;
        subtitle.textContent = item.mode === "browser" ? tr("Local gateway setup") : tr("Official setup route");
        card.addEventListener("click", () => chooseFromDirectory({ ...item, type: "brand" }));
      } else {
        if (!appendPublicIcon(icon, "router")) icon.textContent = "IP";
        type.textContent = tr(item.tags?.[0] || "Gateway");
        title.textContent = item.address;
        subtitle.textContent = language === "sw" ? tr("Local gateway setup") : item.label;
        card.addEventListener("click", () => window.open(routeUrl(item.address), "_blank", "noopener,noreferrer"));
      }

      top.append(icon, type);
      card.append(top, title, subtitle);
      appendPublicIcon(card, "arrow-right", "directory-card-route");
      fragment.append(card);
    });
    elements.directoryGrid.append(fragment);
  }

  function chooseFromDirectory(item) {
    if (item.type === "provider" && item.country) {
      state.country = item.country;
      state.countryConfirmed = true;
      elements.country.value = item.country;
      elements.regionValue.textContent = countryName(item.country);
    }
    selectItem(item);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    $("#setup").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    elements.setupSearch.focus({ preventScroll: true });
    closeSuggestions();
  }

  function initFeaturedProviders() {
    $$("[data-featured-provider]").forEach(link => {
      link.addEventListener("click", event => {
        if (!state.catalog) return;
        const item = state.catalog.providers.find(p => p.name === link.dataset.featuredProvider && p.country === link.dataset.providerCountry);
        if (!item) return;
        event.preventDefault();
        chooseFromDirectory({...item, type:"provider"});
      });
    });
  }

  function initDirectory() {
    const tabs = $$('[data-directory-tab]');
    const selectTab = (button) => {
      if (!state.catalog) return;
      state.directoryTab = button.dataset.directoryTab;
      state.directoryLimit = DIRECTORY_PAGE_SIZE;
      tabs.forEach((candidate) => {
        const active = candidate === button;
        candidate.classList.toggle("is-active", active);
        candidate.setAttribute("aria-selected", String(active));
        candidate.tabIndex = active ? 0 : -1;
      });
      elements.directoryResults.setAttribute("aria-labelledby", button.id);
      const providers = state.directoryTab === "providers";
      $(".country-filter-wrap").hidden = !providers;
      renderDirectory();
    };
    tabs.forEach((button, index) => {
      button.addEventListener("click", () => selectTab(button));
      button.addEventListener("keydown", (event) => {
        let nextIndex = index;
        if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
        else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") nextIndex = 0;
        else if (event.key === "End") nextIndex = tabs.length - 1;
        else return;
        event.preventDefault();
        selectTab(tabs[nextIndex]);
        tabs[nextIndex].focus();
      });
    });
    elements.directorySearch.addEventListener("input", () => {
      state.directoryLimit = DIRECTORY_PAGE_SIZE;
      renderDirectory();
    });
    elements.directoryCountry.addEventListener("change", () => {
      state.directoryLimit = DIRECTORY_PAGE_SIZE;
      renderDirectory();
    });
    elements.showMore.addEventListener("click", () => {
      state.directoryLimit += DIRECTORY_PAGE_SIZE;
      renderDirectory();
    });
  }

  function initAssistant() {
    elements.country.addEventListener("change", () => {
      state.country = elements.country.value;
      state.countryConfirmed = true;
      elements.regionValue.textContent = state.country ? countryName(state.country) : tr("Choose manually");
      elements.directoryCountry.value = state.country;
      clearSelection();
      renderDirectory();
    });
    elements.setupSearch.addEventListener("focus", () => renderSuggestions(elements.setupSearch.value));
    elements.setupSearch.addEventListener("input", () => {
      const query = elements.setupSearch.value;
      elements.clearSetupSearch.hidden = !query;
      if (state.selection && normalize(query) !== normalize(providerName(state.selection))) {
        state.selection = null;
        elements.recommendation.hidden = true;
        renderQuickPicks();
      }
      renderSuggestions(query);
      updateProgress();
    });
    elements.setupSearch.addEventListener("keydown", (event) => {
      if (!state.catalog) return;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (elements.suggestions.hidden) renderSuggestions(elements.setupSearch.value);
        if (!elements.suggestions.hidden) {
          const next = event.key === "ArrowDown" ? state.activeSuggestion + 1 : state.activeSuggestion < 0 ? state.suggestionItems.length - 1 : state.activeSuggestion - 1;
          activateSuggestion(next);
        }
      } else if (event.key === "Enter" && !elements.suggestions.hidden && state.activeSuggestion >= 0) {
        event.preventDefault();
        selectItem(state.suggestionItems[state.activeSuggestion]);
      } else if (event.key === "Escape" && !elements.suggestions.hidden) {
        event.preventDefault();
        closeSuggestions();
      } else if (event.key === "Tab") {
        closeSuggestions();
      }
    });
    elements.clearSetupSearch.addEventListener("click", () => clearSelection(true));
    $("#change-selection").addEventListener("click", () => clearSelection(true));
    document.addEventListener("click", (event) => {
      if (!event.target.closest(".field-group")) {
        closeSuggestions();
      }
    });
    document.addEventListener("focusin", (event) => {
      if (!event.target.closest(".field-group")) closeSuggestions();
    });
    elements.primaryRoute.addEventListener("click", () => {
      if (isLocalRoute(elements.primaryRoute.href)) showToast(tr("Opening a local route. Stay connected to your router."));
    });
  }

  function initCopyGuide() {
    elements.copyGuide.addEventListener("click", async () => {
      const steps = $$("li", elements.deviceGuideSteps).map((item, index) => `${index + 1}. ${item.textContent}`).join("\n");
      const text = `${elements.deviceGuideTitle.textContent}\n${steps}`;
      try {
        await navigator.clipboard.writeText(text);
        showToast(tr("Gateway steps copied"));
      } catch (_) {
        showToast(tr("Copy is unavailable in this browser"));
      }
    });
  }

  async function loadCatalog() {
    const response = await fetch("/assets/router-catalog.json?v=20261201-5", { cache: "no-store" });
    if (!response.ok) throw new Error("Catalog could not be loaded");
    const catalog = await response.json();
    if (!["countryCodes", "providers", "brands", "gateways"].every((key) => Array.isArray(catalog?.[key]))) {
      throw new Error("Catalog is not available");
    }
    state.catalog = catalog;
    createCountryOptions();
    const total = state.catalog.providers.length + state.catalog.brands.length + state.catalog.gateways.length;
    elements.catalogCount.textContent = `${total.toLocaleString()}+`;
    renderQuickPicks();
    renderDirectory();
    [elements.country, elements.setupSearch, elements.directorySearch, elements.directoryCountry, ...$$('[data-directory-tab]')].forEach((control) => { control.disabled = false; });
  }

  function registerServiceWorker() {
    if ("serviceWorker" in navigator && location.protocol === "https:") {
      navigator.serviceWorker.register("/sw.js").catch(() => { /* Core functionality does not depend on the worker. */ });
    }
  }

  async function init() {
    initLanguage();
    initTheme();
    initNavigation();
    detectDevice();
    detectConnection();
    initAssistant();
    initDirectory();
    initFeaturedProviders();
    initCopyGuide();
    registerServiceWorker();

    try {
      await loadCatalog();
      await detectRegion();
    } catch (_) {
      elements.directorySummary.textContent = tr("The catalog is temporarily unavailable. Common gateways remain available below.");
      elements.regionValue.textContent = tr("Choose manually");
      elements.setupHint.textContent = tr("Use a common gateway below or refresh to load personalized guidance.");
      elements.country.options[0].textContent = tr("Directory unavailable");
      elements.catalogCount.textContent = "—";
    }
  }

  init();
})();
