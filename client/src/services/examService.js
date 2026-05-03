import api from "./api";

export const fetchAllExams = async () => (await api.get("/exam/all")).data;
export const fetchExamById = async (id) => (await api.get(`/exam/${id}`)).data;
export const createExam = async (payload) => (await api.post("/exam/create", payload)).data;
export const addQuestion = async (payload) => (await api.post("/question/add", payload)).data;
export const fetchQuestionsByExam = async (examId, options = {}) =>
  (
    await api.get(`/question/exam/${examId}`, {
      headers: options.accessPassword ? { "x-access-password": options.accessPassword } : {}
    })
  ).data;
export const fetchQuestionPaperIntegrity = async (examId) => (await api.get(`/question/integrity/${examId}`)).data;
export const submitExam = async (payload) => (await api.post("/result/submit", payload)).data;
export const fetchStudentResults = async (id) => (await api.get(`/result/student/${id}`)).data;
export const fetchAllResults = async () => (await api.get("/result/all")).data;
export const fetchStudents = async () => (await api.get("/result/students")).data;
export const fetchAdminDashboard = async () => (await api.get("/result/dashboard/admin")).data;
export const verifyIntegrity = async () => (await api.get("/integrity/verify")).data;
export const fetchLogs = async () => (await api.get("/logs")).data;
