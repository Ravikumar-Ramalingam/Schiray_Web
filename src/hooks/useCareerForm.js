import { useCallback, useEffect, useRef, useState } from 'react';
import { submitCareerApplication } from '../services/careerService.js';
import {
  validateCareerField,
  validateCareerValues,
  validateResumeName,
} from './useFieldValidation.js';

const MAX_RESUME_FILE_BYTES = 5 * 1024 * 1024;
const CAREER_FIELDS = [
  'firstName',
  'lastName',
  'email',
  'position',
  'portfolioUrl',
  'resumeName',
  'message',
];

function createInitialValues(initialRole = '') {
  return {
    firstName: '',
    lastName: '',
    email: '',
    position: initialRole || '',
    portfolioUrl: '',
    resumeName: '',
    message: '',
  };
}

function markAllCareerFieldsTouched() {
  return Object.fromEntries(CAREER_FIELDS.map((field) => [field, true]));
}

/**
 * Manage state, live validation, touched tracking, double-submit protection,
 * and submission for Schiray career applications.
 * @param {string} [initialRole='']
 */
export function useCareerForm(initialRole = '') {
  const [values, setValues] = useState(() => createInitialValues(initialRole));
  const [prevInitialRole, setPrevInitialRole] = useState(initialRole);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitAttempts, setSubmitAttempts] = useState(0);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const sendingRef = useRef(false);
  const confirmationRef = useRef(null);
  const mountedRef = useRef(true);

  if (initialRole !== prevInitialRole) {
    setPrevInitialRole(initialRole);
    setValues((prev) => ({ ...prev, position: initialRole || '' }));
    if (initialRole) {
      setDone(false);
      setError(null);
      setResult(null);
      setErrors((prev) => {
        if (!prev.position) return prev;
        const next = { ...prev };
        delete next.position;
        return next;
      });
    }
  }

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (done && confirmationRef.current) {
      confirmationRef.current.focus?.({ preventScroll: true });
    }
  }, [done]);

  const setFieldValue = useCallback(
    (field, value) => {
      setValues((prev) => ({ ...prev, [field]: value }));
      setError(null);
      setErrors((prev) => {
        if (touched[field]) {
          const fieldError = validateCareerField(field, value);
          if (fieldError) {
            return prev[field] === fieldError ? prev : { ...prev, [field]: fieldError };
          }
        }
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      });
    },
    [touched]
  );

  const validateResumeFile = useCallback((file) => {
    if (!file) {
      return true;
    }

    setTouched((prev) => (prev.resumeName ? prev : { ...prev, resumeName: true }));
    setError(null);

    const nameError = validateResumeName(file.name);
    if (nameError) {
      setErrors((prev) => ({ ...prev, resumeName: nameError }));
      return false;
    }

    if (typeof file.size === 'number' && file.size > MAX_RESUME_FILE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        resumeName: 'Resume file must be 5 MB or smaller.',
      }));
      return false;
    }

    setValues((prev) => ({ ...prev, resumeName: file.name }));
    setErrors((prev) => {
      if (!prev.resumeName) return prev;
      const next = { ...prev };
      delete next.resumeName;
      return next;
    });
    return true;
  }, []);

  const handleChange = useCallback(
    (event) => {
      const target = event?.target;
      if (!target || !target.name) return;

      if (target.type === 'file') {
        const pickedFile = target.files?.[0];
        if (pickedFile) {
          validateResumeFile(pickedFile);
        } else {
          setFieldValue(target.name === 'resume' ? 'resumeName' : target.name, '');
        }
        return;
      }

      setFieldValue(target.name, target.value);
    },
    [setFieldValue, validateResumeFile]
  );

  const handleBlur = useCallback(
    (event) => {
      const target = event?.target;
      if (!target || !target.name) return;

      const field = target.name === 'resume' ? 'resumeName' : target.name;
      const nextValue =
        target.type === 'file' || target.value === undefined ? values[field] : target.value;

      setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
      const fieldError = validateCareerField(field, nextValue);
      setErrors((prev) => {
        if (fieldError) {
          return prev[field] === fieldError ? prev : { ...prev, [field]: fieldError };
        }
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      });
    },
    [values]
  );

  const resetForm = useCallback(() => {
    sendingRef.current = false;
    setValues(createInitialValues(initialRole));
    setErrors({});
    setTouched({});
    setSubmitAttempts(0);
    setSending(false);
    setDone(false);
    setError(null);
    setResult(null);
  }, [initialRole]);

  const dismissConfirmation = useCallback(() => {
    setDone(false);
    setResult(null);
  }, []);

  const handleSubmit = useCallback(
    async (event) => {
      event?.preventDefault?.();
      if (sendingRef.current) {
        return null;
      }

      const validationErrors = validateCareerValues(values);
      if (Object.keys(validationErrors).length > 0) {
        setTouched(markAllCareerFieldsTouched());
        setErrors(validationErrors);
        setError(null);
        setSubmitAttempts((count) => count + 1);
        return null;
      }

      const submittedSummary = {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        position: values.position,
        resumeName: values.resumeName,
      };

      sendingRef.current = true;
      setSending(true);
      setDone(false);
      setResult(null);
      setErrors({});
      setError(null);

      try {
        const response = await submitCareerApplication(values);
        if (!mountedRef.current) return response;
        setResult({ ...response, submittedSummary });
        setDone(true);
        setValues(createInitialValues(initialRole));
        setErrors({});
        setTouched({});
        setSubmitAttempts(0);
        return response;
      } catch (err) {
        if (!mountedRef.current) return null;
        if (err?.fields && typeof err.fields === 'object') {
          setTouched(markAllCareerFieldsTouched());
          setErrors(err.fields);
          setSubmitAttempts((count) => count + 1);
        }
        setError(err?.message || 'Unable to submit application. Please try again.');
        setDone(false);
        return null;
      } finally {
        sendingRef.current = false;
        if (mountedRef.current) {
          setSending(false);
        }
      }
    },
    [values, initialRole]
  );

  return {
    values,
    errors,
    touched,
    submitAttempts,
    sending,
    done,
    error,
    result,
    confirmationRef,
    handleChange,
    handleBlur,
    setFieldValue,
    validateResumeFile,
    handleSubmit,
    resetForm,
    dismissConfirmation,
  };
}

export default useCareerForm;
