function toggleTopSearch(e) {
      if (e) e.stopPropagation();
      var searchBox = document.getElementById("topSearchContainer");
      var inputField = document.getElementById("siteSearchInput");
      if (!searchBox || !inputField) return;

      var isOpen = searchBox.classList.contains("is-open");
      if (!isOpen) {
        searchBox.classList.add("is-open");
        inputField.focus();
      } else {
        closeTopSearch();
      }
    }

    function closeTopSearch() {
      var searchBox = document.getElementById("topSearchContainer");
      var inputField = document.getElementById("siteSearchInput");
      if (searchBox) searchBox.classList.remove("is-open");
      if (inputField) inputField.value = "";
      applyServiceFilter("");
    }

    function handleSearchKey(e) {
      if (e.key === "Enter") {
        e.preventDefault();
        applyServiceFilter(document.getElementById("siteSearchInput").value, true);
      } else if (e.key === "Escape") {
        closeTopSearch();
      }
    }

    function filterPageServices() {
      var inputField = document.getElementById("siteSearchInput");
      if (!inputField) return;
      applyServiceFilter(inputField.value, false);
    }

    function applyServiceFilter(rawQuery, shouldScroll) {
      var query = (rawQuery || "").toLowerCase().trim();
      var cards = document.querySelectorAll(".filters-content .grid > div");
      var matchedClasses = [];

      cards.forEach(function(card, idx) {
        var text = card.innerText.toLowerCase();
        var match = query === "" || text.includes(query);
        var uniqueClass = "search-match-" + idx;
        card.classList.remove(uniqueClass);
        if (match) {
          card.classList.add(uniqueClass);
          matchedClasses.push("." + uniqueClass);
        }
      });

      var filterValue = query === "" ? "*" : (matchedClasses.length > 0 ? matchedClasses.join(", ") : ".no-such-service-match");

      if (window.jQuery && jQuery(".grid").data("isotope")) {
        jQuery(".grid").isotope({ filter: filterValue });
      } else {
        cards.forEach(function(card) {
          var text = card.innerText.toLowerCase();
          card.style.display = (query === "" || text.includes(query)) ? "" : "none";
        });
      }

      if (shouldScroll && query.length > 0) {
        var serviceSection = document.querySelector(".food_section");
        if (serviceSection) {
          serviceSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    }

    document.addEventListener("click", function(e) {
      var searchBox = document.getElementById("topSearchContainer");
      var searchBtn = document.querySelector(".nav_search-btn");
      if (!searchBox || !searchBox.classList.contains("is-open")) return;

      var clickedInsideBox = searchBox.contains(e.target);
      var clickedSearchBtn = searchBtn && searchBtn.contains(e.target);
      if (!clickedInsideBox && !clickedSearchBtn) {
        closeTopSearch();
      }
    });

document.addEventListener("DOMContentLoaded", function () {
  var searchButton = document.querySelector(".nav_search-btn");
  var closeButton = document.querySelector("#topSearchContainer [aria-label='Close search']");
  var searchInput = document.getElementById("siteSearchInput");
  if (searchButton) searchButton.addEventListener("click", toggleTopSearch);
  if (closeButton) closeButton.addEventListener("click", closeTopSearch);
  if (searchInput) {
    searchInput.addEventListener("input", filterPageServices);
    searchInput.addEventListener("keydown", handleSearchKey);
  }
});



/* Service search with live suggestions and reliable card filtering */
document.addEventListener("DOMContentLoaded", function () {
  var input = document.getElementById("serviceSearchInput");
  var button = document.getElementById("serviceSearchButton");
  var wrap = document.querySelector(".service-search");
  var more = document.getElementById("viewMoreServices");
  var grid = document.querySelector(".filters-content .grid");
  if (!input || !grid) return;

  var cards = Array.prototype.slice.call(grid.children);
  var expanded = false, category = "*", selectedCard = null;
  var panel = document.createElement("div");
  panel.className = "service-suggestions";
  panel.setAttribute("role", "listbox");
  panel.setAttribute("aria-label", "Suggested services");
  wrap.appendChild(panel);

  function norm(s) {
    return (s || "").toLowerCase().replace(/&amp;/g, "and").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  }
  function tokens(q) { return norm(q).split(" ").filter(Boolean); }
  function getTitle(card) {
    var h = card.querySelector(".detail-box h5");
    return h ? h.textContent.trim() : card.innerText.trim().split("\n")[0];
  }
  function cardText(card) { return norm(card.innerText + " " + card.className); }
  function matches(card, q) {
    var text = cardText(card), words = tokens(q);
    if (!words.length) return true;
    var aliases = {"ac":["air conditioner","air conditioning"],"geyser":["water heater"],"fridge":["refrigerator"],"service":["servicing","repair","maintenance"]};
    return words.every(function(w) {
      if (text.indexOf(w) >= 0) return true;
      return (aliases[w] || []).some(function(a){return text.indexOf(a)>=0;});
    });
  }
  function matchesCategory(card) {
    return category === "*" || card.matches(category);
  }
  function closePanel() { panel.classList.remove("is-open"); panel.innerHTML = ""; }
  function showSuggestions(found) {
    panel.innerHTML = "";
    if (!found.length) {
      var empty = document.createElement("div");
      empty.className = "service-suggestion-empty";
      empty.textContent = "No matching services found";
      panel.appendChild(empty);
    } else {
      found.slice(0, 6).forEach(function(card) {
        var item = document.createElement("button");
        item.type = "button";
        item.className = "service-suggestion-item";
        item.setAttribute("role", "option");
        var title = document.createElement("span");
        title.textContent = getTitle(card);
        var type = document.createElement("small");
        type.textContent = (card.className.match(/\b(AC|Geyser|Refrigerator|Oven)\b/) || ["","Service"])[1];
        item.appendChild(title); item.appendChild(type);
        item.addEventListener("click", function() {
          input.value = getTitle(card);
          selectedCard = card;
          expanded = true;
          update();
          closePanel();
          window.setTimeout(function(){card.scrollIntoView({behavior:"smooth",block:"center"});}, 60);
        });
        panel.appendChild(item);
      });
    }
    panel.classList.add("is-open");
  }
  function update() {
    var q = input.value.trim();
    var found = cards.filter(function(card){return matchesCategory(card) && matches(card,q);});
    cards.forEach(function(card) {
      var visible = found.indexOf(card) !== -1;
      if (!q && !expanded) visible = visible && cards.indexOf(card) < 3;
      card.hidden = !visible;
      card.style.removeProperty("display");
      if (!visible) card.style.setProperty("display","none","important");
      else card.style.removeProperty("display");
    });
    if (more) {
      more.hidden = !!q || found.length <= 3;
      more.textContent = expanded ? "View Less" : "View More";
    }
    if (q) showSuggestions(found); else closePanel();
  }
  input.addEventListener("input", function(){expanded=false;selectedCard=null;update();});
  input.addEventListener("focus", function(){if(input.value.trim()) update();});
  input.addEventListener("keydown", function(e){
    if(e.key==="Escape"){closePanel();input.blur();}
    if(e.key==="Enter"){
      e.preventDefault();
      var first=panel.querySelector(".service-suggestion-item");
      if(first) first.click();
      else {expanded=true;update();}
    }
  });
  if(button) button.addEventListener("click", function(){input.focus();update();});
  if(more) more.addEventListener("click", function(){expanded=!expanded;update();});
  document.querySelectorAll(".filters_menu li").forEach(function(item){
    item.addEventListener("click", function(){
      category=item.getAttribute("data-filter")||"*";
      expanded=false;
      window.setTimeout(update, 30);
    });
  });
  document.addEventListener("click", function(e){if(!wrap.contains(e.target)) closePanel();});
  update();
});
(function ($) {
  const LIMIT = 3;

  function getCardCategory($card) {
    // আপনার কার্ডে যেভাবে ক্যাটাগরি দেওয়া আছে তা ধরার চেষ্টা করবে
    const dataCat = ($card.attr("data-category") || $card.attr("data-filter") || "").toLowerCase().trim();
    if (dataCat) return dataCat;

    const classList = ($card.attr("class") || "").toLowerCase().split(/\s+/);
    const knownCats = ["ac", "fridge", "oven", "geyser"];
    for (const c of classList) {
      if (knownCats.includes(c)) return c;
    }
    return "all";
  }

  function updateServiceGrid(expandAll = false) {
    const $section = $(".service_section");
    const $grid = $section.find(".filters-content .grid");
    const $items = $grid.children("div");
    const $viewMoreWrap = $section.find(".view-more-wrap");
    const $viewMoreBtn = $section.find(".view-more-btn");

    if (!$items.length) return;

    // বর্তমান অ্যাক্টিভ ফিল্টার বের করা
    let activeFilter = $(".service_section .filters_menu li.active").attr("data-filter") || "all";
    activeFilter = activeFilter.replace(/^\./, "").toLowerCase().trim();
    if (!activeFilter || activeFilter === "*") activeFilter = "all";

    // সার্চ ইনপুটে কিছু লেখা থাকলে তা নেওয়া
    const searchText = ($(".service-search input").val() || "").toLowerCase().trim();

    // যেসব কার্ড বর্তমান ফিল্টার ও সার্চের সাথে মেলে
    const $matching = $items.filter(function () {
      const $el = $(this);
      const cat = getCardCategory($el);
      const text = $el.text().toLowerCase();

      const matchFilter = activeFilter === "all" || cat === activeFilter || $el.hasClass(activeFilter);
      const matchSearch = !searchText || text.includes(searchText);
      return matchFilter && matchSearch;
    });

    // যেগুলো মিলছে না সেগুলো পুরোপুরি হাইড
    $items.not($matching).attr("hidden", true).hide();

    // ম্যাচ হওয়া আইটেমগুলোর ওপর লুপ
    $matching.each(function (index) {
      const $el = $(this);
      if (expandAll || searchText || index < LIMIT) {
        $el.removeAttr("hidden").show();
      } else {
        $el.attr("hidden", true).hide();
      }
    });

    // ৩টার বেশি থাকলে View More দেখাবে, ৩টা বা কম থাকলে লুকাবে
    if (!searchText && $matching.length > LIMIT) {
      $viewMoreWrap.show();
      $viewMoreBtn.text(expandAll ? "Show Less" : "View More");
    } else {
      $viewMoreWrap.hide();
    }

    // Isotope চালু থাকলে লেআউট রিফ্রেশ
    if ($grid.data("isotope")) {
      $grid.isotope("arrange");
    }
  }

  $(document).ready(function () {
    let isExpanded = false;

    // শুরুতে ৩টার বেশি হাইড করা
    updateServiceGrid(false);

    // ফিল্টার মেনুতে ক্লিক করলে আবার প্রথম ৩টা দেখাবে
    $(".service_section .filters_menu li").on("click", function () {
      isExpanded = false;
      setTimeout(function () {
        updateServiceGrid(false);
      }, 30);
    });

    // View More বাটনে ক্লিক করলে
    $(document).on("click", ".service_section .view-more-btn", function (e) {
      e.preventDefault();
      isExpanded = !isExpanded;
      updateServiceGrid(isExpanded);
    });

    // সার্চ বক্সে লিখলে
    $(".service-search input").on("input", function () {
      updateServiceGrid(isExpanded);
    });
  });
})(jQuery);
(function ($) {
  function applySearchTopPriority() {
    const $section = $(".service_section");
    const $grid = $section.find(".filters-content .grid");
    const $items = $grid.children("div");
    const $input = $(".service-search input");
    const $suggestions = $(".service-suggestions");
    const query = ($input.val() || "").toLowerCase().trim();

    if (!$items.length) return;

    // সার্চ খালি থাকলে আগের অবস্থা
    if (!query) {
      $items.removeClass("is-search-match");
      $suggestions.removeClass("is-open");
      return;
    }

    const matches = [];
    const nonMatches = [];

    $items.each(function () {
      const $card = $(this);
      const text = $card.text().toLowerCase();
      if (text.includes(query)) {
        $card.addClass("is-search-match").removeAttr("hidden").show();
        matches.push($card);
      } else {
        $card.removeClass("is-search-match").attr("hidden", true).hide();
        nonMatches.push($card);
      }
    });

    // DOM-এ ম্যাচ হওয়া কার্ডগুলো সবার ওপরে সাজানো
    matches.forEach(function ($card) {
      $grid.prepend($card);
    });

    // সাজেশন লিস্ট আপডেট ও জটলা ছাড়া প্রদর্শন
    if ($suggestions.length) {
      $suggestions.empty();
      if (matches.length) {
        matches.forEach(function ($card) {
          const title = ($card.find("h5").first().text() || $card.text().trim().split("\n")[0] || "").trim();
          const cat = ($card.attr("data-category") || "").trim();
          const $btn = $('<button type="button" class="service-suggestion-item"></button>')
            .text(title)
            .append(cat ? $("<small></small>").text(cat) : "");

          $btn.on("click", function () {
            $input.val(title);
            $suggestions.removeClass("is-open");
            applySearchTopPriority();
          });

          $suggestions.append($btn);
        });
      } else {
        $suggestions.append('<div class="service-suggestion-empty">কোনো সার্ভিস পাওয়া যায়নি</div>');
      }
      $suggestions.addClass("is-open");
    }

    if ($grid.data("isotope")) {
      $grid.isotope("reloadItems").isotope({ sortBy: "original-order" });
    }
  }

  $(document).ready(function () {
    $(".service-search input").on("input focus", applySearchTopPriority);

    $(document).on("click", function (e) {
      if (!$(e.target).closest(".service-search-wrap").length) {
        $(".service-suggestions").removeClass("is-open");
      }
    });
  });
})(jQuery);
