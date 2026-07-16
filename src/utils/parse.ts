export function parseDuration(durationString: string) {
  const regex = /^(\d+)(ms|s|m|h)$/;
  const match = durationString.match(regex);
  if (!match) return null;
  const value = parseInt(match[1], 10);
  const unit = match[2];
  switch (unit) {
    case "ms":
      return value;
    case "s":
      return value * 1000;
    case "m":
      return value * 60000;
    case "h":
      return value * 3600000;
    default:
      return null;
  }
}

export function parseFeedDate(dateStr: string | null | undefined): Date {
  if (!dateStr) {
    return new Date(0);
  }

  const parsed = Date.parse(dateStr);

  if (isNaN(parsed)) {
    console.warn(`Could not parse the date: "${dateStr}". Fallback to 1970`);
    return new Date(0);
  }

  return new Date(parsed);
}
