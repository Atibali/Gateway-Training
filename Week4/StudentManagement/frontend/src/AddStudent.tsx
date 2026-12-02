import { useState, type ChangeEvent, type FormEvent } from "react";
import { studentService } from "./services/studentService";
import type { CreateStudentRequest, StudentResponse } from "./models/Student";
import axios from "axios";
import { getFriendlyErrorMessage } from "./utils/errorMessage";
import { useToast } from "./components/useToast";

interface AddStudentProps {
  onCreated: (student: StudentResponse) => void;
}

function AddStudent({ onCreated }: AddStudentProps) {
  const [form, setForm] = useState<CreateStudentRequest>({
    name: "",
    email: "",
    course: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const handleChange = (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setErrors({});

    try {
      setLoading(true);

      const student = await studentService.create(form);

      showToast("Student added successfully.");
      onCreated(student);

      setForm({
        name: "",
        email: "",
        course: "",
      });
    } catch (err) {
      const responseErrors = axios.isAxiosError(err) ? err.response?.data?.errors : undefined;
      const fieldErrors = toFieldErrors(responseErrors);
      setErrors(fieldErrors);
      const message = Object.keys(fieldErrors).length
        ? "Please check the highlighted fields."
        : getFriendlyErrorMessage(err, "Failed to add student. Please try again.");
      if (!Object.keys(fieldErrors).length) {
        setErrors({ general: message });
      }
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Add Student</h2>

      <label>
      Student name
      <input
        name="name"
        placeholder="Student Name"
        value={form.name}
        onChange={handleChange}
        required
      />
      </label>
      {errors.name && <p role="alert">{errors.name}</p>}

      <label>
      Email
      <input
        type="email"
        name="email"
        placeholder="Email"
        value={form.email}
        onChange={handleChange}
        required
      />
      </label>
      {errors.email && <p role="alert">{errors.email}</p>}

      <label>
      Course
      <input
        name="course"
        placeholder="Course"
        value={form.course}
        onChange={handleChange}
        required
      />
      </label>
      {errors.course && <p role="alert">{errors.course}</p>}

      {errors.general && <p role="alert">{errors.general}</p>}

      <button disabled={loading}>
        {loading ? "Saving..." : "Add Student"}
      </button>
    </form>
  );
}

function toFieldErrors(errors: unknown): Record<string, string> {
  if (Array.isArray(errors)) {
    return Object.fromEntries(
      errors.flatMap((error) =>
        typeof error === "object" &&
        error !== null &&
        "field" in error &&
        "message" in error &&
        typeof error.field === "string" &&
        typeof error.message === "string"
          ? [[error.field, error.message]]
          : []
      )
    );
  }

  if (typeof errors === "object" && errors !== null) {
    return Object.fromEntries(
      Object.entries(errors).filter((entry): entry is [string, string] => typeof entry[1] === "string")
    );
  }

  return {};
}

export default AddStudent;