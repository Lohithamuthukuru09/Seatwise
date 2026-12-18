import {
  Users,
  Building2,
  BookOpen,
  Armchair,
  ArrowUpRight
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useData } from "../context/DataContext";

function Dashboard() {

  const navigate = useNavigate();

  const {
    students = [],
    halls = [],
    exams = [],
    allocations = []
  } = useData();

  // Dashboard Statistics
  const stats = [
    {
      title: "Total Students",
      value: students.length,
      icon: Users,
      color: "blue",
      path: "/students"
    },
    {
      title: "Examination Halls",
      value: halls.length,
      icon: Building2,
      color: "purple",
      path: "/halls"
    },
    {
      title: "Total Examinations",
      value: exams.length,
      icon: BookOpen,
      color: "orange",
      path: "/exams"
    },
    {
      title: "Allocated Seats",
      value: allocations.length,
      icon: Armchair,
      color: "green",
      path: "/allocations"
    }
  ];

  // Recent Activities
  const recentActivities = [...allocations].reverse().slice(0, 5);

  // Quick Actions
  const quickActions = [
    {
      name: "+ Add Student",
      path: "/students"
    },
    {
      name: "+ Add Examination Hall",
      path: "/halls"
    },
    {
      name: "+ Create Examination",
      path: "/exams"
    },
    {
      name: "+ Allocate Seats",
      path: "/allocations"
    }
  ];

  return (
    <div className="dashboard">

      {/* Welcome Section */}

      <div className="welcome-section">

        <div>
          <h1>Dashboard</h1>

          <p>
            Welcome back, Administrator! Here's your overview.
          </p>
        </div>

        <button
          className="primary-btn"
          onClick={() => navigate("/exams")}
        >
          + New Examination
        </button>

      </div>


      {/* Statistics Cards */}

      <div className="stats-grid">

        {stats.map((stat) => {

          const Icon = stat.icon;

          return (

            <div
              className="stat-card"
              key={stat.title}
              onClick={() => navigate(stat.path)}
              style={{ cursor: "pointer" }}
            >

              <div className={`stat-icon ${stat.color}`}>
                <Icon size={25} />
              </div>

              <div className="stat-info">

                <p>{stat.title}</p>

                <h2>{stat.value}</h2>

              </div>

              <ArrowUpRight
                className="stat-arrow"
                size={20}
              />

            </div>

          );

        })}

      </div>


      {/* Dashboard Content */}

      <div className="dashboard-grid">


        {/* Recent Activities */}

        <div className="content-card">

          <h3>Recent Activities</h3>

          {recentActivities.length === 0 ? (

            <p className="empty-message">
              No activities available yet.
            </p>

          ) : (

            <div className="recent-activities">

              {recentActivities.map((activity, index) => (

                <div
                  className="activity-item"
                  key={activity.id || index}
                >

                  <div className="activity-icon">
                    <Armchair size={20} />
                  </div>

                  <div className="activity-info">

                    <h4>
                      {activity.studentName}
                    </h4>

                    <p>
                      Roll No: {activity.roll}
                    </p>

                    <p>
                      Exam: {activity.examName}
                    </p>

                    <p>
                      Hall: {activity.hallNo} |
                      Seat: {activity.seatNumber}
                    </p>

                  </div>

                </div>

              ))}

            </div>

          )}

        </div>


        {/* Quick Actions */}

        <div className="content-card">

          <h3>Quick Actions</h3>

          <div className="quick-actions">

            {quickActions.map((action) => (

              <button
                key={action.name}
                onClick={() => navigate(action.path)}
              >
                {action.name}
              </button>

            ))}

          </div>

        </div>

      </div>

    </div>
  );
}

export default Dashboard;