import { createContext, useContext, useEffect, useState } from "react";

const DataContext = createContext();

const API_URL = "/api";

// Initial Students
const initialStudents = [
  {
    id: 1,
    roll: "EEE001",
    name: "Rahul Kumar",
    department: "EEE",
    year: "Final Year",
    email: "rahul@gmail.com"
  },
  {
    id: 2,
    roll: "ECE001",
    name: "Priya Sharma",
    department: "ECE",
    year: "Third Year",
    email: "priya@gmail.com"
  }
];

// Local Storage Helper
function getStoredData(key, initialData) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : initialData;
  } catch {
    return initialData;
  }
}

export function DataProvider({ children }) {

  // STUDENTS
  const [students, setStudents] = useState(() =>
    getStoredData("seatwise_students", initialStudents)
  );

  // EXAM HALLS
  const [halls, setHalls] = useState([]);
  const [hallsLoading, setHallsLoading] = useState(true);
  const [hallsError, setHallsError] = useState("");

  // EXAMINATIONS
  const [exams, setExams] = useState([]);
  const [examsLoading, setExamsLoading] = useState(true);
  const [examsError, setExamsError] = useState("");

  // SEATING ALLOCATIONS
  const [allocations, setAllocations] = useState([]);

  // =====================================
  // FETCH STUDENTS
  // =====================================

  const fetchStudents = async () => {
    try {
      const response = await fetch(`${API_URL}/students`);

      if (!response.ok) {
        throw new Error("Failed to fetch students");
      }

      const data = await response.json();

      const formattedStudents = data.map(student => ({
        id: student.id,
        roll: student.roll_number,
        name: student.name,
        department: student.department,
        year: student.year,
        email: student.email
      }));

      setStudents(formattedStudents);

    } catch (error) {
      console.error("Student Fetch Error:", error);
    }
  };

  // =====================================
  // FETCH EXAM HALLS
  // =====================================

  const fetchHalls = async () => {
    try {
      setHallsLoading(true);
      setHallsError("");

      const response = await fetch(`${API_URL}/halls`);

      if (!response.ok) {
        throw new Error("Failed to fetch examination halls");
      }

      const data = await response.json();

      const formattedHalls = data.map(hall => ({
        id: hall.id,
        hallNo: hall.hall_name,
        building: hall.building,
        floor: hall.floor,
        rows: hall.rows,
        columns: hall.columns,
        capacity: hall.capacity
      }));

      setHalls(formattedHalls);

    } catch (error) {
      console.error("Hall Fetch Error:", error);
      setHallsError(error.message);
    } finally {
      setHallsLoading(false);
    }
  };

  // =====================================
  // FETCH EXAMINATIONS
  // =====================================

  const fetchExams = async () => {
    try {
      setExamsLoading(true);
      setExamsError("");

      const response = await fetch(`${API_URL}/exams`);

      if (!response.ok) {
        throw new Error("Failed to fetch examinations");
      }

      const data = await response.json();

      const formattedExams = data.map(exam => ({
        id: exam.id,
        examName: exam.exam_name,
        subject: exam.subject,
        examDate: exam.exam_date,
        session: exam.session,
        duration: exam.duration
      }));

      setExams(formattedExams);

    } catch (error) {
      console.error("Exam Fetch Error:", error);
      setExamsError(error.message);
    } finally {
      setExamsLoading(false);
    }
  };

  // =====================================
  // FETCH ALLOCATIONS
  // =====================================

  const fetchAllocations = async () => {
    try {
      const response = await fetch(`${API_URL}/allocations`);

      if (!response.ok) {
        throw new Error("Failed to fetch allocations");
      }

      const data = await response.json();

      setAllocations(data);

    } catch (error) {
      console.error("Allocation Fetch Error:", error);
    }
  };

  // =====================================
  // FETCH ALL DATA WHEN APP STARTS
  // =====================================

  useEffect(() => {
    fetchStudents();
    fetchHalls();
    fetchExams();
    fetchAllocations();
  }, []);

  // =====================================
  // LOCAL STORAGE - STUDENTS
  // =====================================

  useEffect(() => {
    localStorage.setItem(
      "seatwise_students",
      JSON.stringify(students)
    );
  }, [students]);

  // =====================================
  // CONTEXT PROVIDER
  // =====================================

  return (
    <DataContext.Provider
      value={{
        students,
        setStudents,
        fetchStudents,

        halls,
        setHalls,
        fetchHalls,
        hallsLoading,
        hallsError,

        exams,
        setExams,
        fetchExams,
        examsLoading,
        examsError,

        allocations,
        setAllocations,
        fetchAllocations
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

// =====================================
// CUSTOM HOOK
// =====================================

export function useData() {

  const context = useContext(DataContext);

  if (!context) {
    throw new Error("useData must be used inside DataProvider");
  }

  return context;
}