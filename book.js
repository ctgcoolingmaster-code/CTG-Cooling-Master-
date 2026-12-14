(function () {
  "use strict";
  function byId(id) { return document.getElementById(id); }
  function initBooking() {
    var form = byId("acBookingForm");
    if (!form) return;
    var serviceInput = byId("serviceType");
    var acTypeInput = byId("acDetails");
    var suggestionList = byId("customSuggestionList");
    var params = new URLSearchParams(window.location.search);
    var selectedService = (params.get("service") || params.get("type") || "").trim();
    if (selectedService) {
      if (serviceInput) serviceInput.value = selectedService;
      if (acTypeInput) acTypeInput.value = selectedService;
    }
    if (suggestionList && serviceInput) {
      var items = Array.prototype.slice.call(suggestionList.querySelectorAll(".suggestion-item"));
      function filterSuggestions() {
        var query = serviceInput.value.toLowerCase().trim();
        var visible = 0;
        items.forEach(function (item) {
          var match = !query || item.textContent.toLowerCase().indexOf(query) !== -1;
          item.classList.toggle("is-filtered-out", !match);
          if (match) visible++;
        });
        suggestionList.classList.toggle("is-visible", visible > 0);
      }
      serviceInput.addEventListener("focus", filterSuggestions);
      serviceInput.addEventListener("input", filterSuggestions);
      items.forEach(function (item) {
        item.addEventListener("click", function () {
          serviceInput.value = item.textContent.trim();
          if (acTypeInput && !acTypeInput.value) acTypeInput.value = item.textContent.trim();
          suggestionList.classList.remove("is-visible");
        });
      });
      document.addEventListener("click", function (event) {
        if (!serviceInput.contains(event.target) && !suggestionList.contains(event.target)) {
          suggestionList.classList.remove("is-visible");
        }
      });
    }
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      var fields = {
        name: byId("custName"), phone: byId("custPhone"), service: serviceInput,
        details: acTypeInput, address: byId("custAddress"), date: byId("serviceDate"), notes: byId("custNotes")
      };
      var message = [
        "New Booking Request - CTG Cooling Master",
        "Name: " + (fields.name ? fields.name.value.trim() : ""),
        "Phone: " + (fields.phone ? fields.phone.value.trim() : ""),
        "Service: " + (fields.service ? fields.service.value.trim() : ""),
        "AC / Product Type: " + (fields.details ? fields.details.value.trim() : "Not specified"),
        "Address: " + (fields.address ? fields.address.value.trim() : ""),
        "Preferred Date: " + (fields.date ? fields.date.value : ""),
        "Notes: " + (fields.notes && fields.notes.value.trim() ? fields.notes.value.trim() : "None")
      ].join("\n");
      var whatsappUrl = "https://wa.me/8801325569764?text=" + encodeURIComponent(message);
      window.location.href = whatsappUrl;
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initBooking);
  else initBooking();
})();
