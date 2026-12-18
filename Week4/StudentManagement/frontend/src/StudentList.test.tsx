import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import StudentList from "./StudentList";
import { studentService } from "./services/studentService";

describe("StudentList XSS protection", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("escapes HTML and script payloads in student fields via JSX", async () => {
    const xssPayload = '<script>alert("xss")</script><img src=x onerror=alert(1)>';
    vi.spyOn(studentService, "getPage").mockResolvedValue({
      students: [
        {
          _id: "507f1f77bcf86cd799439011",
          name: xssPayload,
          email: "alice@example.com",
          course: "Security 101",
          createdAt: "2026-01-01T00:00:00.000Z",
        },
      ],
      hasNextPage: false,
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    const { container } = render(
      <QueryClientProvider client={queryClient}>
        <StudentList />
      </QueryClientProvider>
    );

    expect(await screen.findByText(xssPayload)).toBeInTheDocument();
    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
  });
});
