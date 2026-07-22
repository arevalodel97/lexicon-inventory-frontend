import type { ErrorResponse, ValidationErrorDetail, ErrorCode } from 'api-contracts';

export interface ValidationErrors {
  [field: string]: string;
}

export interface MappedError {
  code: ErrorCode | 'NETWORK' | 'SERVER' | 'GENERIC';
  message: string;
  status: number;
  fieldErrors: ValidationErrors;
  i18nKey: string;
}

export function mapApiError(error: ErrorResponse): MappedError {
  const fieldErrors = mapValidationDetails(error.details);
  return {
    code: error.errorCode as ErrorCode,
    message: error.message || '',
    status: error.status,
    fieldErrors,
    i18nKey: `errors.${error.errorCode || 'GENERIC'}`,
  };
}

export function mapHttpError(status: number, body?: unknown): MappedError {
  if (body && typeof body === 'object' && 'errorCode' in body) {
    return mapApiError(body as ErrorResponse);
  }

  let code: ErrorCode | 'NETWORK' | 'SERVER' | 'GENERIC';
  let i18nKey: string;

  switch (status) {
    case 0:
      code = 'NETWORK';
      i18nKey = 'errors.NETWORK';
      break;
    case 400:
      code = 'VALIDATION_ERROR';
      i18nKey = 'errors.VALIDATION_ERROR';
      break;
    case 401:
      code = 'AUTHENTICATION_REQUIRED';
      i18nKey = 'errors.UNAUTHORIZED';
      break;
    case 403:
      code = 'ACCESS_DENIED';
      i18nKey = 'errors.FORBIDDEN';
      break;
    case 404:
      code = 'RESOURCE_NOT_FOUND';
      i18nKey = 'errors.NOT_FOUND';
      break;
    case 409:
      code = 'VALIDATION_ERROR' as ErrorCode;
      i18nKey = 'errors.CONFLICT';
      break;
    case 500:
    case 502:
    case 503:
      code = 'INTERNAL_ERROR';
      i18nKey = 'errors.SERVER';
      break;
    default:
      code = 'GENERIC';
      i18nKey = 'errors.GENERIC';
  }

  return {
    code,
    message: '',
    status,
    fieldErrors: {},
    i18nKey,
  };
}

function mapValidationDetails(details: ValidationErrorDetail[] | null | undefined): ValidationErrors {
  if (!details || !Array.isArray(details)) return {};
  const errors: ValidationErrors = {};
  for (const detail of details) {
    errors[detail.field] = detail.message;
  }
  return errors;
}
