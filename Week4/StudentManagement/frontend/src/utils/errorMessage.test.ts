import { describe, expect, it } from "vitest";
import { getFriendlyErrorMessage } from "./errorMessage";

describe("getFriendlyErrorMessage", () => {
  it("uses a friendly message for server failures instead of exposing details", () => {
    const error = {
      isAxiosError: true,
      response: { status: 500, data: { message: "Database connection string leaked" } },
    };

    expect(getFriendlyErrorMessage(error, "Try again.")).toBe(
      "Something went wrong on our end. Please try again.",
    );
  });

  it("explains when the API cannot be reached", () => {
    const error = { isAxiosError: true };

    expect(getFriendlyErrorMessage(error, "Try again.")).toBe(
      "Could not connect to the server. Please try again.",
    );
  });
});
