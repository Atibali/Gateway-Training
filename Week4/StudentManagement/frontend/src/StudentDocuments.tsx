import { memo, useCallback, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { StudentDocumentResponse } from "./models/Student";
import { studentService } from "./services/studentService";
import { getFriendlyErrorMessage } from "./utils/errorMessage";
import { useToast } from "./components/useToast";

interface StudentDocumentsProps {
  studentId: string;
  studentName: string;
}

function StudentDocuments({ studentId, studentName }: StudentDocumentsProps) {
  const [expanded, setExpanded] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const queryKey = ["student-documents", studentId];
  const documentsQuery = useQuery({
    queryKey,
    queryFn: () => studentService.getDocuments(studentId),
    enabled: expanded,
    staleTime: 30_000,
  });
  const uploadMutation = useMutation({
    mutationFn: (file: File) => studentService.uploadDocument(studentId, file),
    onSuccess: async () => {
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      showToast("Document uploaded successfully.");
      await queryClient.invalidateQueries({ queryKey });
    },
  });
  const uploadDocument = uploadMutation.mutate;

  const handleFileChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setSelectedFile(event.target.files?.[0] ?? null);
  }, []);

  const handleUpload = useCallback((event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (selectedFile) uploadDocument(selectedFile);
  }, [selectedFile, uploadDocument]);

  const handleDownload = useCallback(async (document: StudentDocumentResponse) => {
    try {
      const blob = await studentService.downloadDocument(studentId, document._id);
      const url = URL.createObjectURL(blob);
      const link = window.document.createElement("a");
      link.href = url;
      link.download = document.originalName;
      window.document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
    } catch (error) {
      showToast(getFriendlyErrorMessage(error, "Failed to download document."), "error");
    }
  }, [showToast, studentId]);

  return (
    <section aria-label={`Documents for ${studentName}`}>
      <button type="button" onClick={() => setExpanded((open) => !open)}>
        {expanded ? "Hide documents" : "Documents"}
      </button>
      {expanded && (
        <div>
          <form onSubmit={handleUpload}>
            <label>
              Add a document (PDF, JPEG, or PNG; max 5 MB)
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
              />
            </label>
            <button type="submit" disabled={!selectedFile || uploadMutation.isPending}>
              {uploadMutation.isPending ? "Uploading..." : "Upload"}
            </button>
          </form>
          {uploadMutation.isError && (
            <p role="alert">{getFriendlyErrorMessage(uploadMutation.error, "Failed to upload document.")}</p>
          )}
          {documentsQuery.isPending && <p>Loading documents...</p>}
          {documentsQuery.isError && (
            <p role="alert">{getFriendlyErrorMessage(documentsQuery.error, "Failed to load documents.")}</p>
          )}
          {!documentsQuery.isPending && !documentsQuery.isError && (
            <ul>
              {(documentsQuery.data ?? []).map((document) => (
                <li key={document._id}>
                  <button type="button" onClick={() => void handleDownload(document)}>
                    Download {document.originalName}
                  </button>
                </li>
              ))}
              {documentsQuery.data?.length === 0 && <li>No documents uploaded.</li>}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

export default memo(StudentDocuments);
