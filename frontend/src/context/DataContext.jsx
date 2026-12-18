import { createContext, useContext, useEffect, useState } from "react";

const DataContext = createContext();

// Flask Backend URL
const API_URL = "http://127.0.0.1:5000/api";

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

// Initial Halls
const initialHalls = [
  {
    id: 1,
    hallNo: "HALL-01",
    building: "Main Block",
    floor: "Ground Floor",
    capacity: 60
  },
  {
    id: 2,
    hallNo: "HALL-02",
    building: "Main Block",
    floor: "First Floor",
    capacity: 50
  }
];

// Initial Allocations
const initialAllocations = [];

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
  const [halls, setHalls] = useState(() =>
    getStoredData("seatwise_halls", initialHalls)
  );

  // EXAMINATIONS
  const [exams, setExams] = useState([]);
  const [examsLoading, setExamsLoading] = useState(true);
  const [examsError, setExamsError] = useState("");

  // SEATING ALLOCATIONS
  const [allocations, setAllocations] = useState(() =>
    getStoredData("seatwise_allocations", initialAllocations)
  );

  // =====================================
  // FETCH EXAMINATIONS FROM FLASK BACKEND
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

      // Convert Flask snake_case to React camelCase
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

  // FETCH EXAMS WHEN APPLICATION STARTS
  useEffect(() => {
    fetchExams();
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
  // LOCAL STORAGE - HALLS
  // =====================================

  useEffect(() => {
    localStorage.setItem(
      "seatwise_halls",
      JSON.stringify(halls)
    );
  }, [halls]);

  // =====================================
  // LOCAL STORAGE - ALLOCATIONS
  // =====================================

  useEffect(() => {
    localStorage.setItem(
      "seatwise_allocations",
      JSON.stringify(allocations)
    );
  }, [allocations]);

  return (
    <DataContext.Provider
      value={{
        students,
        setStudents,

        halls,
        setHalls,

        exams,
        setExams,
        fetchExams,
        examsLoading,
        examsError,

        allocations,
        setAllocations
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

// CUSTOM HOOK
export function useData() {

  const context = useContext(DataContext);

  if (!context) {
    throw new Error("useData must be used inside DataProvider");
  }

  return context;
}