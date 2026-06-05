import { ErrorResponse } from '@shared/models/error-response';

export function isErrorResponse(error: unknown): error is ErrorResponse {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  if (!('messages' in error)) {
    return false;
  }

  const messages = error.messages;

  return Array.isArray(messages) && messages.every(message => typeof message === 'string');
}
