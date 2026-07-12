const CONFIG = {
  TITLE: "Work Report Submission",
  HOLIDAY_CALENDAR_ID: "ja.japanese#holiday@group.v.calendar.google.com",
  POPUP_REMINDER_MINUTES: 900,
}

/**
 * @returns {void}
 */
function createEventAtLastBusinessDay() {
  const calendarApp = CalendarApp
  const calendar = calendarApp.getDefaultCalendar()

  const holidayCalendar = calendarApp.getCalendarById(
    CONFIG.HOLIDAY_CALENDAR_ID,
  )
  if (!holidayCalendar) {
    throw new Error("Holiday calendar not found")
  }

  const now = new Date()

  createReportSubmissionEvent({
    calendar,
    holidayCalendar,
    now,
    title: CONFIG.TITLE,
    popupReminderMinutes: CONFIG.POPUP_REMINDER_MINUTES,
  })
}

/**
 * @param {object} params
 * @param {GoogleAppsScript.Calendar.Calendar} params.calendar
 * @param {GoogleAppsScript.Calendar.Calendar} params.holidayCalendar
 * @param {GoogleAppsScript.Base.Date} params.now
 * @param {string} params.title
 * @param {number} params.popupReminderMinutes
 * @returns {void}
 */
function createReportSubmissionEvent({
  calendar,
  holidayCalendar,
  now,
  title,
  popupReminderMinutes,
}) {
  const year = now.getFullYear()
  const month = now.getMonth()

  const monthStart = new Date(year, month, 1)
  const monthEnd = new Date(year, month + 1, 1)

  const holidaySet = buildHolidayDateSet(holidayCalendar, monthStart, monthEnd)
  const monthEvents = calendar.getEvents(monthStart, monthEnd)

  const date = getLastBusinessDayOfMonth(year, month, (d) =>
    isHolidayOrWeekend(d, holidaySet),
  )

  if (hasAllDayEventInList(monthEvents, title, date)) return

  const event = calendar.createAllDayEvent(title, date)
  event.removeAllReminders()
  event.addPopupReminder(popupReminderMinutes)
}

/**
 * @param {GoogleAppsScript.Calendar.Calendar} holidayCalendar
 * @param {GoogleAppsScript.Base.Date} start
 * @param {GoogleAppsScript.Base.Date} end
 * @returns {Set<string>}
 */
function buildHolidayDateSet(holidayCalendar, start, end) {
  const events = holidayCalendar.getEvents(start, end)

  const set = new Set()
  for (const e of events) {
    if (e.isAllDayEvent()) {
      set.add(toDateKey(e.getStartTime()))
    }
  }
  return set
}

/**
 * @param {GoogleAppsScript.Base.Date} date
 * @param {Set<string>} holidaySet
 * @returns {boolean}
 */
function isHolidayOrWeekend(date, holidaySet) {
  const day = date.getDay()
  if (day === 0 || day === 6) return true
  return holidaySet.has(toDateKey(date))
}

/**
 * @param {GoogleAppsScript.Base.Date} date
 * @returns {string}
 */
function toDateKey(date) {
  return Utilities.formatDate(date, Session.getScriptTimeZone(), "yyyy-MM-dd")
}

/**
 * @param {number} year
 * @param {number} monthZeroBased
 * @param {(date: GoogleAppsScript.Base.Date) => boolean} isNonBusinessDay
 * @returns {GoogleAppsScript.Base.Date}
 */
function getLastBusinessDayOfMonth(year, monthZeroBased, isNonBusinessDay) {
  let d = new Date(year, monthZeroBased + 1, 0)
  while (isNonBusinessDay(d)) {
    d = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1)
  }
  return d
}

/**
 * @param {GoogleAppsScript.Calendar.CalendarEvent[]} events
 * @param {string} title
 * @param {GoogleAppsScript.Base.Date} date
 * @returns {boolean}
 */
function hasAllDayEventInList(events, title, date) {
  const key = toDateKey(date)
  return events.some(
    (e) =>
      e.isAllDayEvent() &&
      e.getTitle() === title &&
      toDateKey(e.getStartTime()) === key,
  )
}
