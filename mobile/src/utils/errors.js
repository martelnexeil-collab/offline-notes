// Helpers to turn Axios / Laravel JSON errors into UI-friendly messages.

/** No response at all => no internet, wrong IP, or server is down. */
export const isNetworkError = (e) => !!e && !e.response;

/** Laravel validation failure (HTTP 422). */
export const isValidationError = (e) => e?.response?.status === 422;

/** { field: ['msg1','msg2'] }  ->  { field: 'msg1' } */
export function getFieldErrors(e) {
  const raw = e?.response?.data?.errors || {};
  const out = {};
  Object.keys(raw).forEach((key) => {
    out[key] = Array.isArray(raw[key]) ? raw[key][0] : String(raw[key]);
  });
  return out;
}

export function getErrorMessage(e) {
  if (!e) return 'Something went wrong.';
  if (!e.response) {
    return 'Cannot reach the server. Check your internet connection and the API URL.';
  }
  const data = e.response.data;
  if (data?.message) return data.message;
  return `Request failed (${e.response.status}).`;
}
