function getArgentineDate(dateStr) {
    const d = new Date(dateStr);
    return new Date(d.getTime() + (d.getTimezoneOffset() - 180) * 60 * 1000);
}

function shouldSendReminder(reservationStartTimeUTC, nowUTC) {
    const start = new Date(reservationStartTimeUTC);
    if (start.getTime() < nowUTC.getTime()) return false;

    const startArg = getArgentineDate(start);
    const startHour = startArg.getHours();

    const diffMs = start.getTime() - nowUTC.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);

    let reason = "";

    if (startHour === 10) {
        if (diffHours <= 11) {
            reason = "10:00 AM Reservation - <= 11 hours (23:59 day before)";
            return { send: true, reason };
        }
    }

    if (startHour === 19) {
        if (diffHours <= 10) {
            reason = "19:00 PM Reservation - <= 10 hours (09:00 AM same day)";
            return { send: true, reason };
        }
    }

    if (diffHours <= 1.5) {
        reason = "Last minute booking - <= 1.5 hours remaining";
        return { send: true, reason };
    }

    return { send: false, reason: "Too early" };
}

// SIMULATIONS

// 1. Morning Reservation at 10:00 AM arg time
// Let's say it's tomorrow exactly at 10:00 Arg Time. Tomorrow is 5th March.
const morningResUTC = new Date("2026-03-05T13:00:00Z"); // 13:00 UTC = 10:00 ART

// Let's test different "now" times
console.log("--- MORNING (10:00 AM) RESERVATIONS ---");
console.log(
    "Check at 20:00 Day Before:",
    shouldSendReminder(morningResUTC.toISOString(), new Date("2026-03-04T23:00:00Z")) // 20:00 ART -> 14 hrs away -> too early
);
console.log(
    "Check at 23:00 Day Before:",
    shouldSendReminder(morningResUTC.toISOString(), new Date("2026-03-05T02:00:00Z")) // 23:00 ART -> 11 hrs away -> SEND
);
console.log(
    "Check at 00:00 Day Of:",
    shouldSendReminder(morningResUTC.toISOString(), new Date("2026-03-05T03:00:00Z")) // 00:00 ART -> 10 hrs away -> SEND
);

console.log("\n--- EVENING (19:00 PM) RESERVATIONS ---");
const eveningResUTC = new Date("2026-03-05T22:00:00Z"); // 22:00 UTC = 19:00 ART

console.log(
    "Check at 08:00 Same Day:",
    shouldSendReminder(eveningResUTC.toISOString(), new Date("2026-03-05T11:00:00Z")) // 08:00 ART -> 11 hrs away -> too early
);
console.log(
    "Check at 09:00 Same Day:",
    shouldSendReminder(eveningResUTC.toISOString(), new Date("2026-03-05T12:00:00Z")) // 09:00 ART -> 10 hrs away -> SEND
);
console.log(
    "Check at 10:00 Same Day:",
    shouldSendReminder(eveningResUTC.toISOString(), new Date("2026-03-05T13:00:00Z")) // 10:00 ART -> 9 hrs away -> SEND
);

console.log("\n--- LAST MINUTE RESERVATIONS (e.g. booked at 17:00 for 18:00) ---");
const randomResUTC = new Date("2026-03-05T21:00:00Z"); // 18:00 ART
console.log(
    "Check at 16:00 Same Day:",
    shouldSendReminder(randomResUTC.toISOString(), new Date("2026-03-05T19:00:00Z")) // 16:00 ART -> 2 hrs away -> too early
);
console.log(
    "Check at 17:00 Same Day:",
    shouldSendReminder(randomResUTC.toISOString(), new Date("2026-03-05T20:00:00Z")) // 17:00 ART -> 1 hr away -> SEND
);
