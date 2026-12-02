import axios from "axios";

type ApiErrorResponse = {
  message?: unknown;
};

export function getFriendlyErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return fallback;
  }

  if (!error.response) {
    return "Could not connect to the server. Please try again.";
  }

  const { status, data } = error.response;
  if (status === 401) {
    return typeof data?.message === "string" ? data.message : "Please sign in again.";
  }
  if (status === 403) {
    return "You do not have permission to do that.";
  }
  if (status === 404) {
    return "The requested item could not be found.";
  }
  if (status === 409 && typeof data?.message === "string") {
    return data.message;
  }
  if (status === 400 || status === 422) {
    return "Please check the highlighted information and try again.";
  }
  if (status >= 500) {
    return "Something went wrong on our end. Please try again.";
  }
  return typeof data?.message === "string" ? data.message : fallback;
}
