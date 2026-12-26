// The next show. It appears on the front page and TV page until two hours after the start.
// Sierra Leone is on GMT all year, so Salone time is written with a Z.
window.LV_EVENT = {
  id: "citizens-parliament",
  show: "Citizens Parliament",
  title: "NCRA: services, challenges and the way forward",
  start: "2026-12-28T15:00:00Z",
  hours: 2,
  when: "Monday 28 December 2026, 3:00 PM Salone time",
  // The same moment in other time zones. Check these for each show: America changes its clocks in March and November, the UK and Europe in March and October.
  times: [["GMT (Salone, Ghana, UK)", "3:00 PM"], ["WAT (Nigeria)", "4:00 PM"], ["CET (France, Germany, Belgium, Holland)", "4:00 PM"], ["CAT (Rwanda, South Africa)", "5:00 PM"], ["EAT (Kenya, Uganda)", "6:00 PM"], ["America, Eastern (New York)", "10:00 AM"], ["America, Pacific (Los Angeles)", "7:00 AM"]],
  poster: "events/ncra-poster.jpg",
  posterAlt: "Citizens Parliament with Leone Voice. Host Leone Voice, co-host Andrew S. Boima, guest Emmanuel Sam Kpakra of the National Civil Registration Authority. Monday 28 December 2026, 3 PM Salone time, live on TikTok.",
  people: [
    ["Guest", "Emmanuel Sam Kpakra", "Deputy Director of Information, Education and Communication, National Civil Registration Authority"],
    ["Host", "Leone Voice", ""],
    ["Co-host", "Andrew S. Boima", ""],
  ],
  about: "Birth and death certificates, national ID cards, the National Identification Number: most of us need NCRA at some point. Bring your questions and hear from the authority directly.",
  calendar: "events/ncra.ics",
  share: "ncra.html",
};
