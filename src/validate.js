const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_REGEX.test(value)) return false;
  const d = new Date(value + 'T00:00:00Z');
  if (isNaN(d.getTime())) return false;
  return d.toISOString().slice(0, 10) === value;
}

function validateFields(body, { partial = false } = {}) {
  const errors = [];
  const has = (key) => Object.prototype.hasOwnProperty.call(body, key);

  if (!partial || has('title')) {
    if (typeof body.title !== 'string' || body.title.trim() === '') {
      errors.push('title is required');
    }
  }

  if (!partial || has('city')) {
    if (typeof body.city !== 'string' || body.city.trim() === '') {
      errors.push('city is required');
    }
  }

  if (!partial || has('date')) {
    if (!isValidDate(body.date)) {
      errors.push('date must be in YYYY-MM-DD format');
    }
  }

  if (!partial || has('capacity')) {
    if (!Number.isInteger(body.capacity) || body.capacity <= 0) {
      errors.push('capacity must be an integer greater than 0');
    }
  }

  if (partial) {
    const known = ['title', 'city', 'date', 'capacity'];
    const anyKnown = known.some((k) => has(k));
    if (!anyKnown) {
      errors.push('at least one field is required');
    }
  }

  return errors;
}

module.exports = { validateFields };