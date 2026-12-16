//reusable helper functions
//we need to validate dates when reading dates from csv and when validating the since parameter provided by an API user

//date validation function
export function isValidDate(value: string): boolean {
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;//regex

  if (!datePattern.test(value)) { //check if the format of value matches 
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`); //create object

  return ( //check if the date exists (ex 30 feb does not exist)
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}
