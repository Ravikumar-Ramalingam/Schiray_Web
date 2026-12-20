import { enquiryMock } from '../mocks/index.js';
import { validateEnquiryValues } from '../hooks/useFieldValidation.js';
import {
  createReferenceId,
  isLiveApiConfigured,
  postJson,
  postToUrl,
  sanitizeText,
} from './apiClient.js';

const API_URL = 'https://localhost:44332/api/Enquiry';

const cachedEnquiryConfig = Object.freeze({
  budgets: enquiryMock.budgets,
  responseTemplate: enquiryMock.responseTemplate,
});

/**
 * Return cached enquiry budgets and response template.
 */
export function getEnquiryConfig() {
  return cachedEnquiryConfig;
}

/**
 * Sanitize, validate, and submit a project enquiry to the live Enquiry API.
 * @param {Record<string, unknown>} rawInput
 */
export async function submitProjectEnquiry(rawInput = {}) {
  const sanitized = {
    firstName: sanitizeText(rawInput.firstName, 80),
    lastName: sanitizeText(rawInput.lastName, 80),
    email: sanitizeText(rawInput.email, 254),
    company: sanitizeText(rawInput.company, 120),
    message: sanitizeText(rawInput.message, 2000),
  };

  const validationErrors = validateEnquiryValues(sanitized);
  const firstError = Object.values(validationErrors)[0];
  if (firstError) {
    const err = new Error(firstError);
    err.fields = validationErrors;
    throw err;
  }

  const payload = {
    firstName: sanitized.firstName,
    lastName: sanitized.lastName,
    emailId: sanitized.email,
    organizationName: sanitized.company,
    reason: sanitized.message,
  };

  const data = isLiveApiConfigured()
    ? await postJson('/api/Enquiry', payload)
    : await postToUrl(import.meta.env?.VITE_ENQUIRY_API_URL || API_URL, payload);

  return {
    statusCode: 1,
    mode: 'live',
    referenceId: sanitizeText(data.referenceId, 64) || createReferenceId('SCH-ENQ'),
    response: sanitizeText(data.response, 300) || enquiryMock.responseTemplate.response,
    sla: sanitizeText(data.sla, 80) || enquiryMock.responseTemplate.sla,
    submittedAt: sanitizeText(data.submittedAt, 64) || new Date().toISOString(),
  };
}
