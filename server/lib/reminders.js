const SHOW_WITHIN = 5; // start reminding 5 days before the due date

// How many days until the bill is due? 0 means today.
// All three are plain numbers. For example, today is the 28th, the bill is due
// on the 3rd, and this month has 31 days: 3 days left in this month + 3 more = 6
function daysUntilDue(today, dueDay, daysInMonth) {
  if (today <= dueDay) return dueDay - today;
  return daysInMonth - today + dueDay;
}

// Today in India as '2026-12-26', wherever the server is running (India is 5.5 hours ahead of UTC).
const todayInIndia = () => new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);

// What should we remind this person about today? Pure, like the report.
function buildReminders(profile, checkinDue, date) {
  const [year, month, day] = date.split('-').map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  const reminders = [];

  if (profile.billDueDay) {
    const dueDay = Math.min(profile.billDueDay, daysInMonth); // due on the 31st, but April has 30 days
    const days = daysUntilDue(day, dueDay, daysInMonth);
    if (days <= SHOW_WITHIN) {
      const when = days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`;
      reminders.push({
        type: 'bill',
        text: `Your card bill is due ${when}. Paying on time matters more than anything else.`,
      });
    }
  }

  if (checkinDue) reminders.push({ type: 'checkin', text: 'You have not added this month’s score yet.' });
  return reminders;
}

module.exports = { buildReminders, daysUntilDue, todayInIndia };
