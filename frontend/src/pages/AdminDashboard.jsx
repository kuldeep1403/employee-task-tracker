import React, { useState, useEffect, useCallback } from "react";
import { format, isPast, parseISO } from "date-fns";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import StatusBadge from "../components/StatusBadge";
import CreateTaskModal from "../components/CreateTaskModal";
import EditTaskModal from "../components/EditTaskModal";
import api from "../services/api";

const STATUSES = ["", "pending", "in_progress", "completed"];

const AdminDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [activeTab, setActiveTab] = useState("tasks"); // tasks | employees | activity
  const [filters, setFilters] = useState({ status: "", due_date: "", page: 1 });
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 20,
  });

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.due_date) params.due_date = filters.due_date;
      params.page = filters.page;

      const { data } = await api.get("/tasks", { params });
      setTasks(data.tasks);
      setPagination({ total: data.total, page: data.page, limit: data.limit });
    } catch {
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    api.get("/users").then(({ data }) => setUsers(data));
    api.get("/users/activity").then(({ data }) => setActivityLogs(data));
  }, []);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value, page: 1 });
  };

  const handleTaskCreated = (task) => {
    setTasks((prev) => [task, ...prev]);
  };

  const handleTaskUpdated = (updated) => {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  const totalPages = Math.ceil(pagination.total / pagination.limit);

  const stats = {
    total: pagination.total,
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
            <h1>Admin Dashboard</h1>
            <p className="page-subtitle">
              Manage your team's tasks and progress
            </p>
          </div>
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            + New Task
          </button>
        </div>

        {/* stat cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{pagination.total}</div>
            <div className="stat-label">Total Tasks</div>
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
          <div className="stat-card employees">
            <div className="stat-value">
              {users.filter((u) => u.role === "employee").length}
            </div>
            <div className="stat-label">Employees</div>
          </div>
        </div>

        {/* tabs */}
        <div className="tabs">
          {["tasks", "employees", "activity"].map((tab) => (
            <button
              key={tab}
              className={`tab ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {activeTab === "tasks" && (
          <div className="panel">
            {/* filters */}
            <div className="filter-bar">
              <select
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
              >
                <option value="">All statuses</option>
                {STATUSES.filter(Boolean).map((s) => (
                  <option key={s} value={s}>
                    {s.replace("_", " ")}
                  </option>
                ))}
              </select>
              <input
                type="date"
                name="due_date"
                value={filters.due_date}
                onChange={handleFilterChange}
                placeholder="Filter by due date"
              />
              <button
                className="btn-secondary btn-sm"
                onClick={() =>
                  setFilters({ status: "", due_date: "", page: 1 })
                }
              >
                Clear
              </button>
            </div>

            {loading ? (
              <div className="loading-state">Loading tasks...</div>
            ) : tasks.length === 0 ? (
              <div className="empty-state">
                No tasks found. Create one to get started.
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Assigned To</th>
                      <th>Status</th>
                      <th>Due Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tasks.map((task) => {
                      const overdue =
                        task.status !== "completed" &&
                        isPast(parseISO(task.due_date));
                      return (
                        <tr
                          key={task.id}
                          className={overdue ? "row-overdue" : ""}
                        >
                          <td>
                            <div className="task-title">{task.title}</div>
                            {task.description && (
                              <div className="task-desc">
                                {task.description.slice(0, 60)}...
                              </div>
                            )}
                          </td>
                          <td>
                            <div className="assignee">
                              <span className="assignee-avatar">
                                {task.assignee_name?.charAt(0)}
                              </span>
                              {task.assignee_name}
                            </div>
                          </td>
                          <td>
                            <StatusBadge status={task.status} />
                          </td>
                          <td>
                            <span className={overdue ? "date-overdue" : ""}>
                              {format(parseISO(task.due_date), "MMM d, yyyy")}
                            </span>
                            {overdue && (
                              <span className="overdue-tag">Overdue</span>
                            )}
                          </td>
                          <td>
                            <button
                              className="btn-icon"
                              onClick={() => setEditTask(task)}
                              title="Edit task"
                            >
                              ✎
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {totalPages > 1 && (
              <div className="pagination">
                <button
                  className="btn-secondary btn-sm"
                  disabled={filters.page <= 1}
                  onClick={() =>
                    setFilters({ ...filters, page: filters.page - 1 })
                  }
                >
                  Previous
                </button>
                <span>
                  Page {filters.page} of {totalPages}
                </span>
                <button
                  className="btn-secondary btn-sm"
                  disabled={filters.page >= totalPages}
                  onClick={() =>
                    setFilters({ ...filters, page: filters.page + 1 })
                  }
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === "employees" && (
          <div className="panel">
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div className="assignee">
                          <span className="assignee-avatar">
                            {u.name?.charAt(0)}
                          </span>
                          {u.name}
                        </div>
                      </td>
                      <td>{u.email}</td>
                      <td>
                        <span className="role-pill">{u.role}</span>
                      </td>
                      <td>{format(parseISO(u.created_at), "MMM d, yyyy")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "activity" && (
          <div className="panel">
            <div className="activity-feed">
              {activityLogs.length === 0 ? (
                <div className="empty-state">No activity yet.</div>
              ) : (
                activityLogs.map((log) => (
                  <div key={log.id} className="activity-item">
                    <div className="activity-avatar">
                      {log.user_name?.charAt(0)}
                    </div>
                    <div className="activity-body">
                      <strong>{log.user_name}</strong> {log.action} task{" "}
                      <em>{log.task_title || `#${log.task_id}`}</em>
                      {log.details && (
                        <span className="activity-details">
                          {" "}
                          — {log.details}
                        </span>
                      )}
                      <div className="activity-time">
                        {format(parseISO(log.created_at), "MMM d, h:mm a")}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      {showCreate && (
        <CreateTaskModal
          onClose={() => setShowCreate(false)}
          onCreated={handleTaskCreated}
        />
      )}
      {editTask && (
        <EditTaskModal
          task={editTask}
          onClose={() => setEditTask(null)}
          onUpdated={handleTaskUpdated}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
