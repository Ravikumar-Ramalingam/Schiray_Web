const EMAIL_PATTERN =
  /^[^\s@<>()[\]\\,;:\s@"]+@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,63}$/;

const DISALLOWED_URL_SCHEMES = /^(?:javascript|data|vbscript|file):/i;
const PERSON_NAME_PATTERN = /^[\p{L}][\p{L}\s'.\u2019-]*$/u;
const REPEATED_NAME_PUNCTUATION = /([.\u2019'-])\1/;
const ALLOWED_RESUME_EXTENSION = /\.(pdf|docx?)$/i;

function toTrimmedString(value) {
  if (value === null || value === undefined) return '';
  return typeof value === 'string' ? value.trim() : String(value).trim();
}

/**
 * Validate an email address format and length.
 * @param {string} value
 * @returns {string} Error message, or empty string when valid.
 */
export function validateEmail(value) {
  const trimmed = toTrimmedString(value);
  if (!trimmed) {
    return 'Email address is required.';
  }
  if (trimmed.length > 254 || !EMAIL_PATTERN.test(trimmed)) {
    return 'Enter a valid email address.';
  }
  return '';
}

/**
 * Validate an optional HTTP/HTTPS URL (allows empty values).
 * @param {string} value
 * @returns {string} Error message, or empty string when valid.
 */
export function validateOptionalUrl(value) {
  const trimmed = toTrimmedString(value);
  if (!trimmed) {
    return '';
  }
  if (trimmed.length > 500 || DISALLOWED_URL_SCHEMES.test(trimmed) || /\s/.test(trimmed)) {
    return 'Enter a valid http(s) URL.';
  }

  try {
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return 'URL must use http or https.';
    }
    if (!parsed.hostname || !parsed.hostname.includes('.') || parsed.hostname.length < 4) {
      return 'Enter a valid URL with a domain name.';
    }
    return '';
  } catch {
    return 'Enter a valid http(s) URL.';
  }
}

/**
 * Validate optional text length bounds after trimming.
 * @param {string} value
 * @param {string} [fieldLabel]
 * @param {{ max?: number }} [bounds]
 * @returns {string} Error message, or empty string when valid.
 */
export function validateOptionalText(value, fieldLabel = 'Field', { max = 1000 } = {}) {
  const trimmed = toTrimmedString(value);
  if (!trimmed) {
    return '';
  }
  if (trimmed.length > max) {
    return `${fieldLabel} must be ${max} characters or fewer.`;
  }
  return '';
}

/**
 * Validate required text length bounds after trimming.
 * @param {string} value
 * @param {string} [fieldLabel]
 * @param {{ min?: number, max?: number }} [bounds]
 * @returns {string} Error message, or empty string when valid.
 */
export function validateRequiredText(value, fieldLabel = 'Field', { min = 2, max = 1000 } = {}) {
  const trimmed = toTrimmedString(value);
  if (!trimmed) {
    return `${fieldLabel} is required.`;
  }
  if (trimmed.length < min) {
    return `${fieldLabel} must be at least ${min} character${min === 1 ? '' : 's'}.`;
  }
  if (trimmed.length > max) {
    return `${fieldLabel} must be ${max} characters or fewer.`;
  }
  return '';
}

/**
 * Validate a person's name (letters, spaces, hyphens, apostrophes, and periods).
 * @param {string} value
 * @param {string} [label]
 * @param {{ min?: number, max?: number }} [bounds]
 * @returns {string} Error message, or empty string when valid.
 */
export function validatePersonName(value, label = 'Name', { min = 2, max = 80 } = {}) {
  const trimmed = toTrimmedString(value);
  if (!trimmed) {
    return `${label} is required.`;
  }
  if (trimmed.length < min) {
    return `${label} must be at least ${min} character${min === 1 ? '' : 's'}.`;
  }
  if (trimmed.length > max) {
    return `${label} must be ${max} characters or fewer.`;
  }
  if (!PERSON_NAME_PATTERN.test(trimmed) || REPEATED_NAME_PUNCTUATION.test(trimmed)) {
    return `${label} must contain valid name characters (letters, spaces, hyphens, apostrophes, or periods).`;
  }
  return '';
}

/**
 * Validate an optional resume filename (no path traversal, allowed document extensions).
 * @param {string} value
 * @returns {string} Error message, or empty string when valid.
 */
export function validateResumeName(value) {
  const trimmed = toTrimmedString(value);
  if (!trimmed) {
    return '';
  }
  if (trimmed.length > 180) {
    return 'Resume file name must be 180 characters or fewer.';
  }
  if (/[/\\]/.test(trimmed) || trimmed.includes('..')) {
    return 'Resume file name must not include folder paths or "..".';
  }
  if (!ALLOWED_RESUME_EXTENSION.test(trimmed) || /^\.(pdf|docx?)$/i.test(trimmed)) {
    return 'Resume must be a .pdf, .doc, or .docx file.';
  }
  return '';
}

const CAREER_FIELD_VALIDATORS = {
  firstName: (value) => validatePersonName(value, 'First name', { min: 2, max: 80 }),
  lastName: (value) => validatePersonName(value, 'Last name', { min: 1, max: 80 }),
  email: (value) => validateEmail(value),
  position: (value) => validateRequiredText(value, 'Position', { min: 2, max: 120 }),
  portfolioUrl: (value) => validateOptionalUrl(value),
  resumeName: (value) => validateResumeName(value),
  message: (value) => validateOptionalText(value, 'Experience summary', { max: 2000 }),
};

const ENQUIRY_FIELD_VALIDATORS = {
  firstName: (value) => validatePersonName(value, 'First name', { min: 2, max: 80 }),
  lastName: (value) => validatePersonName(value, 'Last name', { min: 1, max: 80 }),
  email: (value) => validateEmail(value),
  company: (value) => validateRequiredText(value, 'Company', { min: 2, max: 120 }),
  message: (value) => validateRequiredText(value, 'Project brief', { min: 10, max: 2000 }),
};

function validateFieldsWithMap(validators, values = {}) {
  const errors = {};
  for (const [field, validate] of Object.entries(validators)) {
    const message = validate(values[field]);
    if (message) {
      errors[field] = message;
    }
  }
  return errors;
}

/**
 * Validate a single career application field for live feedback.
 * @param {string} field
 * @param {unknown} value
 * @returns {string} Error message, or empty string when valid.
 */
export function validateCareerField(field, value) {
  const validate = CAREER_FIELD_VALIDATORS[field];
  return validate ? validate(value) : '';
}

/**
 * Validate a single project enquiry field for live feedback.
 * @param {string} field
 * @param {unknown} value
 * @returns {string} Error message, or empty string when valid.
 */
export function validateEnquiryField(field, value) {
  const validate = ENQUIRY_FIELD_VALIDATORS[field];
  return validate ? validate(value) : '';
}

/**
 * Validate career application form values.
 * @param {Record<string, unknown>} [values]
 * @returns {Record<string, string>} Map of field errors.
 */
export function validateCareerValues(values = {}) {
  return validateFieldsWithMap(CAREER_FIELD_VALIDATORS, values);
}

/**
 * Validate project enquiry form values.
 * @param {Record<string, unknown>} [values]
 * @returns {Record<string, string>} Map of field errors.
 */
export function validateEnquiryValues(values = {}) {
  return validateFieldsWithMap(ENQUIRY_FIELD_VALIDATORS, values);
}
