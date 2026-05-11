function createEventAtLastBusinessDay() {
  const calendar = CalendarApp.getDefaultCalendar()
  const title = "Work Report Submission"

  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()

  let lastDay = new Date(year, month + 1, 0)

  while (isHolidayOrWeekend(lastDay)) {
    lastDay.setDate(lastDay.getDate() - 1)
  }

  const event = calendar.createAllDayEvent(title, lastDay)
  event.removeAllReminders()
  event.addPopupReminder(900)
}

/**
 * @param {Date} date The date to check
 * @returns {boolean} True if the date is a weekend or a public holiday
 */
function isHolidayOrWeekend(date) {
  const day = date.getDay()

  if (day === 0 || day === 6) return true

  const holidayCalendar = CalendarApp.getCalendarById(
    "ja.japanese#holiday@group.v.calendar.google.com",
  )
  const holidays = holidayCalendar.getEventsForDay(date)
  return holidays.length > 0
}
