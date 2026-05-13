/**
 * Parse natural language time expressions into a deadline Date
 * Examples:
 *   "2 hours" -> Date + 2h
 *   "tomorrow" -> tomorrow same time
 *   "3 days" -> Date + 3d
 *   "next week" -> Date + 7d
 *   "in 1 hour" -> Date + 1h
 *   "tonight" -> today 11:59pm
 *   "friday" -> next friday
 */
export function parseNaturalTime(input: string): Date | null {
  const now = new Date();
  const lower = input.toLowerCase().trim();

  // "tonight" -> 11:59 PM today
  if (lower.includes('tonight')) {
    const d = new Date(now);
    d.setHours(23, 59, 0, 0);
    return d;
  }

  // "tomorrow" -> +24h
  if (lower.includes('tomorrow')) {
    return new Date(now.getTime() + 24 * 60 * 60 * 1000);
  }

  // "next week" -> +7d
  if (lower.includes('next week')) {
    return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  }

  // "next month" -> +30d
  if (lower.includes('next month')) {
    return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  }

  // "X hours" or "X h" -> +Xh
  const hourMatch = lower.match(/(\d+)\s*(?:hours?|hrs?|h)/);
  if (hourMatch) {
    const hours = parseInt(hourMatch[1]);
    return new Date(now.getTime() + hours * 60 * 60 * 1000);
  }

  // "X minutes" or "X min" -> +Xmin
  const minMatch = lower.match(/(\d+)\s*(?:minutes?|mins?|m)/);
  if (minMatch) {
    const mins = parseInt(minMatch[1]);
    return new Date(now.getTime() + mins * 60 * 1000);
  }

  // "X days" or "X d" -> +Xd
  const dayMatch = lower.match(/(\d+)\s*(?:days?|d)/);
  if (dayMatch) {
    const days = parseInt(dayMatch[1]);
    return new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  }

  // Day names
  const daysOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  for (let i = 0; i < daysOfWeek.length; i++) {
    if (lower.includes(daysOfWeek[i])) {
      const targetDay = i;
      const currentDay = now.getDay();
      let diff = targetDay - currentDay;
      if (diff <= 0) diff += 7;
      const result = new Date(now.getTime() + diff * 24 * 60 * 60 * 1000);
      result.setHours(9, 0, 0, 0);
      return result;
    }
  }

  return null;
}

/**
 * Parse a command like:
 *   "add Buy groceries in 2 hours"
 *   "add Finish report tomorrow"
 *   "add Call mom in 30 minutes"
 *   "create Buy groceries in 2 hours"
 * Returns { title, deadline } or null
 */
export function parseTaskCommand(message: string): { title: string; deadline: Date } | null {
  const lower = message.toLowerCase().trim();

  // Must start with "add" or "create"
  const prefixes = ['add ', 'create '];
  let matchedPrefix = '';
  for (const p of prefixes) {
    if (lower.startsWith(p)) {
      matchedPrefix = p;
      break;
    }
  }
  if (!matchedPrefix) return null;

  // Remove prefix
  const withoutPrefix = message.slice(matchedPrefix.length).trim();

  // Look for " in " as the separator between title and time
  const inIndex = withoutPrefix.toLowerCase().lastIndexOf(' in ');
  if (inIndex === -1) return null;

  const title = withoutPrefix.slice(0, inIndex).trim();
  const timeExpr = withoutPrefix.slice(inIndex + 4).trim();

  if (!title || !timeExpr) return null;

  const deadline = parseNaturalTime(timeExpr);
  if (!deadline) return null;

  return { title, deadline };
}

/**
 * Get a friendly response for the chatbot
 */
export function getBotResponse(userMessage: string): string | null {
  const lower = userMessage.toLowerCase().trim();

  // Help
  if (lower.includes('help') || lower === 'hi' || lower === 'hello') {
    return `Hey! I'm your tuduyu assistant. Here's what I can do:

- Say **"add [task] in [time]"** to create a task
  Examples: "add Buy groceries in 2 hours", "add Meeting tomorrow"

- **"how many tasks"** — see your stats
- **"help"** — show this message`;
  }

  // Greetings
  if (lower === 'hey' || lower === 'yo' || lower === 'sup') {
    return "Hey! What's on your mind? Say 'help' to see what I can do.";
  }

  // Task count
  if (lower.includes('how many') || lower.includes('task count') || lower.includes('stats')) {
    return null; // Will be filled dynamically
  }

  return null;
}
