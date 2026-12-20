import { useCallback, useEffect, useRef, useState } from 'react';
import { submitProjectEnquiry } from '../services/enquiryService.js';
import { validateEnquiryField, validateEnquiryValues } from './useFieldValidation.js';

const ENQUIRY_FIELDS = [
  'firstName',
  'lastName',
  'email',
  'company',
  'message',
];

function createInitialValues() {
  return {
    firstName: '',
    lastName: '',
    email: '',
    company: '',
    message: '',
  };
}

function markAllEnquiryFieldsTouched() {
  return Object.fromEntries(ENQUIRY_FIELDS.map((field) => [field, true]));
}

/**
 * Manage state, live validation, touched tracking,
 * double-submit protection, and submission for Schiray project enquiries.
 */
export function useEnquiryForm() {
  const [values, setValues] = useState(createInitialValues);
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
          const fieldError = validateEnquiryField(field, value);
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

  const handleChange = useCallback(
    (event) => {
      const target = event?.target;
      if (!target || !target.name) return;
      setFieldValue(target.name, target.value);
    },
    [setFieldValue]
  );

  const handleBlur = useCallback(
    (event) => {
      const target = event?.target;
      if (!target || !target.name) return;

      const field = target.name;
      const nextValue = target.value !== undefined ? target.value : values[field];

      setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
      const fieldError = validateEnquiryField(field, nextValue);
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
    setValues(createInitialValues());
    setErrors({});
    setTouched({});
    setSubmitAttempts(0);
    setSending(false);
    setDone(false);
    setError(null);
    setResult(null);
  }, []);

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

      const validationErrors = validateEnquiryValues(values);
      if (Object.keys(validationErrors).length > 0) {
        setTouched(markAllEnquiryFieldsTouched());
        setErrors(validationErrors);
        setError(null);
        setSubmitAttempts((count) => count + 1);
        return null;
      }

      const submittedSummary = {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        company: values.company.trim(),
      };

      sendingRef.current = true;
      setSending(true);
      setDone(false);
      setResult(null);
      setErrors({});
      setError(null);

      try {
        const response = await submitProjectEnquiry(values);
        if (!mountedRef.current) return response;
        setResult({ ...response, submittedSummary });
        setDone(true);
        setValues(createInitialValues());
        setErrors({});
        setTouched({});
        setSubmitAttempts(0);
        return response;
      } catch (err) {
        if (!mountedRef.current) return null;
        if (err?.fields && typeof err.fields === 'object') {
          setTouched(markAllEnquiryFieldsTouched());
          setErrors(err.fields);
          setSubmitAttempts((count) => count + 1);
        }
        setError(err?.message || 'Unable to submit enquiry. Please try again.');
        setDone(false);
        return null;
      } finally {
        sendingRef.current = false;
        if (mountedRef.current) {
          setSending(false);
        }
      }
    },
    [values]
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
    handleSubmit,
    resetForm,
    dismissConfirmation,
  };
}

export default useEnquiryForm;
