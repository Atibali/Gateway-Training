import { memo, useCallback, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { studentService } from "./services/studentService";
import type { StudentResponse } from "./models/Student";
import { authStorage } from "./auth/authStorage";
import AddStudent from "./AddStudent";
import StudentDocuments from "./StudentDocuments";
import { getFriendlyErrorMessage } from "./utils/errorMessage";
import { formatStudentCreationDate } from "./utils/studentDate";

const PAGE_SIZE = 10;

const StudentRow = memo(function StudentRow({
  student,
  canManage,
}: {
  student: StudentResponse;
  canManage: boolean;
}) {
  return (
    <li>
      <h3>{student.name}</h3>
      <p>{student.email}</p>
      <p>{student.course}</p>
      <p>Created {formatStudentCreationDate(student.createdAt)}</p>
      {canManage && <StudentDocuments studentId={student._id} studentName={student.name} />}
    </li>
  );
});

function StudentList() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();
  const studentsQuery = useQuery({
    queryKey: ["students", page, PAGE_SIZE],
    queryFn: () => studentService.getPage(page, PAGE_SIZE),
    staleTime: 30_000,
  });

  const visibleStudents = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return (studentsQuery.data?.students ?? []).filter((student) =>
      `${student.name} ${student.email} ${student.course}`.toLowerCase().includes(normalizedSearch)
    );
  }, [search, studentsQuery.data?.students]);

  const handleStudentCreated = useCallback((_student: StudentResponse) => {
    setPage(1);
    void queryClient.invalidateQueries({ queryKey: ["students"] });
  }, [queryClient]);

  const handlePageChange = useCallback((nextPage: number) => {
    setPage(nextPage);
  }, []);

  const role = authStorage.getUser()?.role;
  const canManage = role === "Admin" || role === "Teacher";
  const students = studentsQuery.data?.students ?? [];

  return (
    <main>
      <h2>Students</h2>
      {canManage && <AddStudent onCreated={handleStudentCreated} />}

      <label>
        Search this page
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Name, email, or course"
        />
      </label>

      {studentsQuery.isPending && <p>Loading students...</p>}
      {studentsQuery.isError && (
        <p role="alert">{getFriendlyErrorMessage(studentsQuery.error, "Failed to load students.")}</p>
      )}
      {studentsQuery.isFetching && studentsQuery.data && <p>Refreshing students...</p>}
      {!studentsQuery.isPending && !studentsQuery.isError && students.length === 0 && (
        <p>No students yet.</p>
      )}
      {!studentsQuery.isPending && !studentsQuery.isError && students.length > 0 && visibleStudents.length === 0 && (
        <p>No students match this search on the current page.</p>
      )}

      <ul className="student-list">
        {visibleStudents.map((student) => (
          <StudentRow key={student._id} student={student} canManage={canManage} />
        ))}
      </ul>
      {studentsQuery.data && (
        <nav aria-label="Student list pagination">
          <p>Page {page}</p>
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => handlePageChange(page - 1)}
          >
            Previous
          </button>
          <button
            type="button"
            disabled={!studentsQuery.data.hasNextPage}
            onClick={() => handlePageChange(page + 1)}
          >
            Next
          </button>
        </nav>
      )}
    </main>
  );
}

export default StudentList;
