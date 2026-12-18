import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Halls from "./pages/Halls";
import Exams from "./pages/Exams";
import Allocations from "./pages/Allocations";
import SeatFinder from "./pages/SeatFinder";
import Reports from "./pages/Reports";

import { DataProvider } from "./context/DataContext";

function App() {

  return (

    <DataProvider>

      <BrowserRouter>

        <div className="app-layout">

          <Sidebar />

          <main className="main-content">

            <Navbar />

            <div className="page-content">

              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/students" element={<Students />} />
                <Route path="/halls" element={<Halls />} />
                <Route path="/exams" element={<Exams />} />
                <Route path="/allocations" element={<Allocations />} />
                <Route path="/seat-finder" element={<SeatFinder />} />
                <Route path="/reports" element={<Reports />} />
              </Routes>

            </div>

          </main>

        </div>

      </BrowserRouter>

    </DataProvider>

  );
}

export default App;