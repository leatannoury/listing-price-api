//reusable helper functions
//we need to validate dates when reading dates from csv and when validating the since parameter provided by an API user

//date validation function

export function isValidDate(value: unknown): value is string {
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;

  if (
    typeof value !== "string" ||
    value.length !== 10 ||
    !datePattern.test(value)
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}
