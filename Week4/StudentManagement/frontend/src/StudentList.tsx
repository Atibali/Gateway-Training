import { useEffect, useState } from "react";
import { studentService } from "./services/studentService";
import type { StudentResponse } from "./models/Student";
import { authStorage } from "./auth/authStorage";
import AddStudent from "./AddStudent";
import { getFriendlyErrorMessage } from "./utils/errorMessage";
import { formatStudentCreationDate } from "./utils/studentDate";

const PAGE_SIZE = 10;

function StudentList() {
  const [students, setStudents] = useState<StudentResponse[]>([]);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPage = (nextPage: number, refresh = false) => {
    setLoading(true);
    setError("");
    setPage(nextPage);
    if (refresh) setRefreshKey((current) => current + 1);
  };

  useEffect(() => {
    let active = true;
    studentService.getPage(page, PAGE_SIZE)
      .then((data) => {
        if (active) {
          setStudents(data.students);
          setHasNextPage(data.hasNextPage);
        }
      })
      .catch((requestError: unknown) => {
        if (active) setError(getFriendlyErrorMessage(requestError, "Failed to load students."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, refreshKey]);

  const role = authStorage.getUser()?.role;

  return (
    <main>
      <h2>Students</h2>
      {(role === "Admin" || role === "Teacher") && (
        <AddStudent onCreated={() => loadPage(1, true)} />
      )}

      {loading && <p>Loading students...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && students.length === 0 && <p>No students yet.</p>}
      <ul className="student-list">
        {students.map((student) => (
          <li key={student._id}>
            <h3>{student.name}</h3>
            <p>{student.email}</p>
            <p>{student.course}</p>
            <p>Created {formatStudentCreationDate(student.createdAt)}</p>
          </li>
        ))}
      </ul>
      {!loading && !error && students.length > 0 && (
        <nav aria-label="Student list pagination">
          <p>Page {page}</p>
          <button type="button" disabled={page <= 1} onClick={() => loadPage(page - 1)}>
            Previous
          </button>
          <button
            type="button"
            disabled={!hasNextPage}
            onClick={() => loadPage(page + 1)}
          >
            Next
          </button>
        </nav>
      )}
    </main>
  );
}

export default StudentList;