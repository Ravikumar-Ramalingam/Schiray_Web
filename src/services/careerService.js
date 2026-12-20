import { careerMock } from '../mocks/index.js';
import { validateCareerValues } from '../hooks/useFieldValidation.js';
import {
  createReferenceId,
  isLiveApiConfigured,
  postJson,
  postToUrl,
  sanitizeText,
} from './apiClient.js';

const API_URL = 'https://localhost:44332/api/Career';

const cachedCareerConfig = Object.freeze({
  roles: careerMock.roles,
  departments: careerMock.departments,
  responseTemplate: careerMock.responseTemplate,
});

/**
 * Return cached career roles, departments, and response template synchronously.
 */
export function getCareerConfig() {
  return cachedCareerConfig;
}

/**
 * Sanitize, validate, and submit a career application to the live Career API.
 * @param {Record<string, unknown>} rawInput
 */
export async function submitCareerApplication(rawInput = {}) {
  const sanitized = {
    firstName: sanitizeText(rawInput.firstName, 80),
    lastName: sanitizeText(rawInput.lastName, 80),
    email: sanitizeText(rawInput.email, 254),
    position: sanitizeText(rawInput.position, 120),
    resumeName: sanitizeText(rawInput.resumeName, 180),
    message: sanitizeText(rawInput.message, 2000),
  };

  const validationErrors = validateCareerValues(sanitized);
  const firstError = Object.values(validationErrors)[0];
  if (firstError) {
    const err = new Error(firstError);
    err.fields = validationErrors;
    throw err;
  }

  const payload = {
    firstName: sanitized.firstName,
    lastName: sanitized.lastName,
    email: sanitized.email,
    position: sanitized.position,
    message: sanitized.message || 'NA',
    resume: sanitized.resumeName || 'NA',
  };

  const data = isLiveApiConfigured()
    ? await postJson('/api/Career', payload)
    : await postToUrl(import.meta.env?.VITE_CAREER_API_URL || API_URL, payload);

  return {
    statusCode: 1,
    mode: 'live',
    referenceId: sanitizeText(data.referenceId, 64) || createReferenceId('SCH-CAR'),
    response: sanitizeText(data.response, 300) || careerMock.responseTemplate.response,
    sla: sanitizeText(data.sla, 80) || careerMock.responseTemplate.sla,
    submittedAt: sanitizeText(data.submittedAt, 64) || new Date().toISOString(),
  };
}
