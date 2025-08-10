const isWeekend = (date) => {
  const day = date.getDay();
  return day === 0 || day === 6;
};

const getWorkingDaysBetween = (fromDate, toDate) => {
  let count = 0;
  let current = new Date(fromDate);
  while (current <= new Date(toDate)) {
    if (!isWeekend(current)) count++;
    current.setDate(current.getDate() + 1);
  }
  return count;
};

module.exports = { isWeekend, getWorkingDaysBetween };
