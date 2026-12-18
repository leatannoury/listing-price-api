//reusable helper functions
//we need to validate dates when reading dates from csv and when users put dates in query parameters

//date validation function
export function isValidDate(value: unknown): value is string {
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;//regular expression to match YYYY-MM-DD format

  if (
    typeof value !== "string" ||
    value.length !== 10 ||
    !datePattern.test(value)
  ) {
    return false;
  }

  //calendar date validation
  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}
