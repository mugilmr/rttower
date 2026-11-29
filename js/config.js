/* =====================================================================
   RT TOWER & LODGE — EDIT THIS FILE TO CHANGE CONTACT DETAILS & PRICES
   ---------------------------------------------------------------------
   • Only change the text between the quotes "..." or the numbers.
   • Keep the commas at the end of each line.
   • Prices here are the DEFAULT prices. If you connect the Google Sheet
     (see GUIDE.md), the sheet overrides these within a few minutes.
   ===================================================================== */
window.LODGE = {
  name: "RT Tower & Lodge",

  // Phone number used for Call and WhatsApp buttons (country code, no + or spaces)
  phone: "919487851687",
  phoneDisplay: "+91 94878 51687",
  email: "rttowers76@gmail.com",

  // Extra numbers shown on the page for calls (Call/WhatsApp buttons use the main number above)
  otherPhones: [
    { tel: "919042451687", display: "+91 90424 51687" },
    { tel: "919443251687", display: "+91 94432 51687" }
  ],

  // Google rating shown in the reviews section (update now and then from Google Maps)
  googleRating: "4.4",
  googleReviewCount: 27,

  address: "363/2, Sankagiri – Tiruchengode Road, opp. Pullicar Mill, Seetharampalayam, Tiruchengode, Tamil Nadu 637209",
  mapsLink: "https://maps.app.goo.gl/MGVJLJE5x1n7724S9",
  mapEmbed: "https://maps.google.com/maps?q=RT%20Tower%20%26%20Lodge%2C%20363%2F2%20Sankagiri%20Tiruchengode%20Road%2C%20Seetharampalayam%2C%20Tiruchengode%20637209&z=16&output=embed",

  // ---- Default prices (Rs per night) ----
  prices: {
    ac: 1400,
    nonac: 1100,
    economy: 500,
    extraBed: 200
  },

  // ---- Booking status ----
  //   "open"   → prices shown, WhatsApp enquiry works
  //   "call"   → prices hidden, "Call for today's rate" shown (marriage season)
  //   "closed" → "Fully booked" shown, guests asked to call
  status: "open",

  // Optional message shown in a strip at the top of the page ("" = no strip)
  notice: "",

  // Dates that are fully booked / peak. Format "YYYY-MM-DD" or "YYYY-MM-DD to YYYY-MM-DD"
  blockedDates: [
    // "2026-12-05 to 2026-12-08",
  ],

  // ---- Google Sheet control (optional, see GUIDE.md step 3) ----
  // Paste the "Publish to web → CSV" link of your settings sheet here.
  sheetCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSjzCc_uFIQ5P-WFhHTLGqHre3sA43QEEPpLUxPq_Xr4mxT3ox488l0pqkKX1voLRvxZpeVXUiQF8in/pub?gid=0&single=true&output=csv"
};
