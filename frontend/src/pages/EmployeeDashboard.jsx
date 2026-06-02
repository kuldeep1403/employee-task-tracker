import React, { useState, useEffect } from "react";
import { format, isPast, parseISO } from "date-fns";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import StatusBadge from "../components/StatusBadge";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const NEXT_STATUS = {
  pending: "in_progress",
  in_progress: "completed",
};

const NEXT_LABEL = {
  pending: "Start Task",
  in_progress: "Mark Complete",
};

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    const fetchTasks = async () => {
      setLoading(true);
      try {
        const params = statusFilter ? { status: statusFilter } : {};
        const { data } = await api.get(`/users/${user.id}/tasks`, { params });
        setTasks(data);
      } catch {
        toast.error("Failed to load your tasks");
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, [user.id, statusFilter]);

  const handleStatusUpdate = async (task) => {
    const nextStatus = NEXT_STATUS[task.status];
    if (!nextStatus) return;

    setUpdatingId(task.id);
    try {
      const { data } = await api.put(`/tasks/${task.id}`, {
        status: nextStatus,
      });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? data : t)));
      toast.success(`Task moved to "${nextStatus.replace("_", " ")}"`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setUpdatingId(null);
    }
  };

  const stats = {
    total: tasks.length,
    pending: tasks.filter((t) => t.status === "pending").length,
    in_progress: tasks.filter((t) => t.status === "in_progress").length,
    completed: tasks.filter((t) => t.status === "completed").length,
  };

  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1>My Tasks</h1>
            <p className="page-subtitle">
              Hey {user.name}, here's what's on your plate
            </p>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Assigned</div>
          </div>
          <div className="stat-card pending">
            <div className="stat-value">{stats.pending}</div>
            <div className="stat-label">Pending</div>
          </div>
          <div className="stat-card progress">
            <div className="stat-value">{stats.in_progress}</div>
            <div className="stat-label">In Progress</div>
          </div>
          <div className="stat-card complete">
            <div className="stat-value">{stats.completed}</div>
            <div className="stat-label">Completed</div>
          </div>
        </div>

        <div className="panel">
          <div className="filter-bar">
            <label>Filter by status:</label>
            {["", "pending", "in_progress", "completed"].map((s) => (
              <button
                key={s}
                className={`filter-chip ${statusFilter === s ? "active" : ""}`}
                onClick={() => setStatusFilter(s)}
              >
                {s ? s.replace("_", " ") : "All"}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="loading-state">Loading your tasks...</div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              {statusFilter
                ? `No ${statusFilter.replace("_", " ")} tasks.`
                : "No tasks assigned yet."}
            </div>
          ) : (
            <div className="task-cards">
              {tasks.map((task) => {
                const overdue =
                  task.status !== "completed" &&
                  isPast(parseISO(task.due_date));
                const canProgress = !!NEXT_STATUS[task.status];
                return (
                  <div
                    key={task.id}
                    className={`task-card ${overdue ? "card-overdue" : ""}`}
                  >
                    <div className="task-card-header">
                      <h3 className="task-card-title">{task.title}</h3>
                      <StatusBadge status={task.status} />
                    </div>
                    {task.description && (
                      <p className="task-card-desc">{task.description}</p>
                    )}
                    <div className="task-card-footer">
                      <div className="task-due">
                        <span className={overdue ? "date-overdue" : ""}>
                          Due {format(parseISO(task.due_date), "MMM d, yyyy")}
                        </span>
                        {overdue && (
                          <span className="overdue-tag">Overdue</span>
                        )}
                      </div>
                      {canProgress && (
                        <button
                          className={`btn-progress ${task.status === "in_progress" ? "btn-complete" : ""}`}
                          onClick={() => handleStatusUpdate(task)}
                          disabled={updatingId === task.id}
                        >
                          {updatingId === task.id
                            ? "..."
                            : NEXT_LABEL[task.status]}
                        </button>
                      )}
                      {task.status === "completed" && (
                        <span className="done-check">✓ Done</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default EmployeeDashboard;
