
import { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  Sparkles,
  Headphones,
  Clock3,
  Timer,
  RotateCcw,
  Target,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  ListTodo,
  TrendingUp
} from "lucide-react";

import "./FocusMode.css";

const DAILY_GOAL_MINUTES = 180;

// ========================================
// HELPERS
// ========================================

const getTodayKey = () => {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const readStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

// ========================================
// FOCUS MODE COMPONENT
// ========================================

function FocusMode() {
  // ========================================
  // FOCUS STATISTICS
  // ========================================

  const [stats, setStats] = useState(() =>
    readStorage("vibewave-focus-stats", {
      date: getTodayKey(),
      totalSeconds: 0,
      completedSessions: 0
    })
  );

  useEffect(() => {
    if (stats.date !== getTodayKey()) {
      setStats({
        date: getTodayKey(),
        totalSeconds: 0,
        completedSessions: 0
      });
    }
  }, [stats.date]);

  useEffect(() => {
    try {
      localStorage.setItem(
        "vibewave-focus-stats",
        JSON.stringify(stats)
      );
    } catch (error) {
      console.error("Could not save focus statistics:", error);
    }
  }, [stats]);

  // ========================================
  // TO-DO LIST
  // ========================================

  const [tasks, setTasks] = useState(() =>
    readStorage("vibewave-focus-tasks", [])
  );

  const [newTask, setNewTask] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(
        "vibewave-focus-tasks",
        JSON.stringify(tasks)
      );
    } catch (error) {
      console.error("Could not save focus tasks:", error);
    }
  }, [tasks]);

  const addTask = (event) => {
    event.preventDefault();

    const title = newTask.trim();

    if (!title) return;

    const task = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      title,
      completed: false,
      createdAt: new Date().toISOString()
    };

    setTasks((previous) => [task, ...previous]);
    setNewTask("");
  };

  const toggleTask = (taskId) => {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === taskId
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };

  const deleteTask = (taskId) => {
    setTasks((previous) =>
      previous.filter((task) => task.id !== taskId)
    );
  };

  const completedTasks = tasks.filter(
    (task) => task.completed
  ).length;

  const pendingTasks = tasks.length - completedTasks;

  // ========================================
  // TIMER STATE
  // ========================================

  const [selectedMinutes, setSelectedMinutes] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);

  const completedSessionRef = useRef(false);

  // ========================================
  // TIMER COUNTDOWN
  // ========================================

  useEffect(() => {
    if (!timerRunning) return undefined;

    const intervalId = window.setInterval(() => {
      setTimeLeft((previous) =>
        Math.max(previous - 1, 0)
      );
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [timerRunning]);

  // ========================================
  // COMPLETE FOCUS SESSION
  // ========================================

  useEffect(() => {
    if (timeLeft !== 0 || !timerRunning) return;

    setTimerRunning(false);
    setTimerFinished(true);

    if (completedSessionRef.current) return;

    completedSessionRef.current = true;

    setStats((previous) => {
      const today = getTodayKey();

      const current =
        previous.date === today
          ? previous
          : {
              date: today,
              totalSeconds: 0,
              completedSessions: 0
            };

      return {
        ...current,
        totalSeconds:
          current.totalSeconds + selectedMinutes * 60,
        completedSessions:
          current.completedSessions + 1
      };
    });
  }, [timeLeft, timerRunning, selectedMinutes]);

  // ========================================
  // TIMER CONTROLS
  // ========================================

  const startTimer = () => {
    if (timeLeft <= 0) {
      setTimeLeft(selectedMinutes * 60);
      setTimerFinished(false);
    }

    completedSessionRef.current = false;
    setTimerRunning(true);
  };

  const pauseTimer = () => {
    setTimerRunning(false);
  };

  const resetTimer = () => {
    setTimerRunning(false);
    setTimerFinished(false);
    completedSessionRef.current = false;
    setTimeLeft(selectedMinutes * 60);
  };

  const changeTimerDuration = (minutes) => {
    setSelectedMinutes(minutes);
    setTimeLeft(minutes * 60);
    setTimerRunning(false);
    setTimerFinished(false);
    completedSessionRef.current = false;
  };

  // ========================================
  // TIMER FORMATTING
  // ========================================

  const formatTimer = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  const timerProgress =
    selectedMinutes > 0
      ? ((selectedMinutes * 60 - timeLeft) /
          (selectedMinutes * 60)) *
        100
      : 0;

  // ========================================
  // DISPLAY STATISTICS
  // ========================================

  const focusHours = Math.floor(stats.totalSeconds / 3600);

  const focusMinutes = Math.floor(
    (stats.totalSeconds % 3600) / 60
  );

  const goalProgress = Math.min(
    (stats.totalSeconds / (DAILY_GOAL_MINUTES * 60)) * 100,
    100
  );

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="focus-dashboard">

      {/* HERO */}

      <section className="focus-hero">
        <div className="focus-hero-content">
          <span className="focus-eyebrow">
            <Sparkles size={16} />
            YOUR PRODUCTIVITY SPACE
          </span>

          <h1>
            Find your <span>flow.</span>
          </h1>

          <p>
            Block out distractions, put on your favourite
            music, and make every minute count.
          </p>

          <div className="focus-hero-tags">
            <span>
              <Headphones size={15} />
              Your music
            </span>

            <span>
              <Clock3 size={15} />
              Focus timer
            </span>
          </div>
        </div>

        <div className="focus-hero-art">
          <div className="focus-orbit orbit-one" />
          <div className="focus-orbit orbit-two" />

          <div className="focus-hero-circle">
            <Headphones size={75} />
          </div>

          <span className="focus-floating-star star-one">✦</span>
          <span className="focus-floating-star star-two">✧</span>
        </div>
      </section>

      {/* ====================================
          FOCUS OVERVIEW
      ==================================== */}

      <section className="focus-stats-section">
        <div className="focus-section-heading">
          <div>
            <p className="focus-section-label">
              YOUR PRODUCTIVITY
            </p>

            <h2>Focus Overview</h2>

            <p>Keep track of your progress today.</p>
          </div>

          <span className="focus-playlist-count">
            TODAY
          </span>
        </div>

        <div className="focus-stats-grid">

          {/* FOCUS TIME */}

          <div className="focus-stat-card">
            <span className="focus-stat-icon">
              <Clock3 size={23} />
            </span>

            <p>Focus Time</p>

            <h3>
              {focusHours > 0 ? `${focusHours}h ` : ""}
              {focusMinutes}m
            </h3>

            <span>Time spent focusing today</span>
          </div>

          {/* COMPLETED SESSIONS */}

          <div className="focus-stat-card">
            <span className="focus-stat-icon">
              <CheckCircle2 size={23} />
            </span>

            <p>Completed Sessions</p>

            <h3>{stats.completedSessions}</h3>

            <span>Focus sessions completed</span>
          </div>

          {/* COMPLETED TASKS */}

          <div className="focus-stat-card">
            <span className="focus-stat-icon">
              <ListTodo size={23} />
            </span>

            <p>Tasks Completed</p>

            <h3>{completedTasks}</h3>

            <span>{pendingTasks} tasks remaining</span>
          </div>

          {/* DAILY GOAL */}

          <div className="focus-stat-card">
            <span className="focus-stat-icon">
              <Target size={23} />
            </span>

            <p>Daily Focus Goal</p>

            <h3>{Math.round(goalProgress)}%</h3>

            <span>
              {DAILY_GOAL_MINUTES / 60} hours daily goal
            </span>
          </div>

        </div>

        {/* GOAL PROGRESS */}

        <div className="focus-goal-card">
          <div className="focus-goal-heading">
            <div>
              <h3>
                <TrendingUp size={19} />
                Daily Focus Goal
              </h3>

              <p>
                {Math.floor(stats.totalSeconds / 60)} of{" "}
                {DAILY_GOAL_MINUTES} minutes completed
              </p>
            </div>

            <strong>{Math.round(goalProgress)}%</strong>
          </div>

          <div className="focus-goal-progress">
            <div
              className="focus-goal-progress-fill"
              style={{ width: `${goalProgress}%` }}
            />
          </div>
        </div>
      </section>

      {/* ====================================
          MY FOCUS TASKS
      ==================================== */}

      <section className="focus-tasks-section">
        <div className="focus-section-heading">
          <div>
            <p className="focus-section-label">
              PLAN YOUR PRODUCTIVE DAY
            </p>

            <h2>
              <ListTodo size={24} />
              My Focus Tasks
            </h2>

            <p>Add tasks and complete them one by one.</p>
          </div>

          <span className="focus-playlist-count">
            {pendingTasks} REMAINING
          </span>
        </div>

        <div className="focus-task-card">

          {/* ADD TASK */}

          <form
            className="focus-task-form"
            onSubmit={addTask}
          >
            <input
              type="text"
              value={newTask}
              onChange={(event) =>
                setNewTask(event.target.value)
              }
              placeholder="What do you want to accomplish today?"
              maxLength={120}
              aria-label="New focus task"
            />

            <button
              type="submit"
              disabled={!newTask.trim()}
            >
              <Plus size={18} />
              Add Task
            </button>
          </form>

          {/* TASK SUMMARY */}

          <div className="focus-task-summary">
            <span>{tasks.length} total tasks</span>
            <span>{completedTasks} completed</span>
            <span>{pendingTasks} pending</span>
          </div>

          {/* EMPTY STATE */}

          {tasks.length === 0 ? (
            <div className="focus-task-empty">
              <ListTodo size={38} />

              <h3>No tasks yet</h3>

              <p>
                Add your first task and start making progress.
              </p>
            </div>
          ) : (

            /* TASK LIST */

            <div className="focus-task-list">
              {tasks.map((task) => (
                <div
                  className={`focus-task-item ${
                    task.completed ? "completed" : ""
                  }`}
                  key={task.id}
                >
                  <button
                    type="button"
                    className="focus-task-check"
                    onClick={() => toggleTask(task.id)}
                    aria-label={
                      task.completed
                        ? "Mark task incomplete"
                        : "Complete task"
                    }
                  >
                    {task.completed ? (
                      <CheckCircle2 size={22} />
                    ) : (
                      <Circle size={22} />
                    )}
                  </button>

                  <span className="focus-task-title">
                    {task.title}
                  </span>

                  <button
                    type="button"
                    className="focus-task-delete"
                    onClick={() => deleteTask(task.id)}
                    aria-label="Delete task"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}
            </div>
          )}

        </div>
      </section>

      {/* ====================================
          TIMER AND FOCUS MESSAGE
      ==================================== */}

      <section className="focus-tools-grid">

        {/* FOCUS TIMER */}

        <div className="focus-timer-card">
          <div className="focus-card-heading">
            <div>
              <p className="focus-section-label">
                PRODUCTIVITY TOOL
              </p>

              <h2>
                <Timer size={22} />
                Focus Timer
              </h2>
            </div>

            <span className="focus-timer-icon">
              <Clock3 size={23} />
            </span>
          </div>

          {/* TIMER DISPLAY */}

          <div className="focus-timer-display">
            <div
              className="focus-timer-ring"
              style={{
                "--timer-progress": `${timerProgress}%`
              }}
            >
              <div className="focus-timer-inner">
                <strong>{formatTimer(timeLeft)}</strong>

                <span>
                  {timerFinished
                    ? "COMPLETED"
                    : timerRunning
                    ? "FOCUSING"
                    : "READY"}
                </span>
              </div>
            </div>
          </div>

          {/* TIMER PRESETS */}

          <div className="focus-timer-presets">
            {[15, 25, 45, 60].map((minutes) => (
              <button
                type="button"
                key={minutes}
                className={
                  selectedMinutes === minutes ? "active" : ""
                }
                disabled={timerRunning}
                onClick={() => changeTimerDuration(minutes)}
              >
                {minutes} min
              </button>
            ))}
          </div>

          {timerFinished && (
            <p className="focus-timer-finished">
              🎉 Focus session complete! Great work.
            </p>
          )}

          {/* TIMER BUTTONS */}

          <div className="focus-timer-actions">
            {!timerRunning ? (
              <button
                type="button"
                className="focus-timer-start"
                onClick={startTimer}
              >
                <Play size={17} fill="currentColor" />

                {timeLeft === 0
                  ? "Start Again"
                  : "Start Focus"}
              </button>
            ) : (
              <button
                type="button"
                className="focus-timer-start"
                onClick={pauseTimer}
              >
                <Pause size={17} fill="currentColor" />
                Pause
              </button>
            )}

            <button
              type="button"
              className="focus-timer-reset"
              onClick={resetTimer}
              aria-label="Reset timer"
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </div>

        {/* FOCUS QUOTE */}

        <div className="focus-quote-card">
          <div className="focus-quote-symbol">“</div>

          <p className="focus-section-label">
            A LITTLE REMINDER
          </p>

          <h2>
            One thing at a time.
            <span> One step at a time.</span>
          </h2>

          <p>
            You don't need to do everything at once.
            Just give your attention to what matters now.
          </p>

          <div className="focus-quote-decoration">
            <Sparkles size={25} />

            <span>Stay present. Keep creating.</span>
          </div>
        </div>

      </section>

      {/* ====================================
          BOTTOM MESSAGE
      ==================================== */}

      <section className="focus-bottom-banner">
        <div>
          <Sparkles size={24} />

          <div>
            <h2>Make today count.</h2>

            <p>
              Plan your tasks, start your timer,
              and get into your flow.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
}

export default FocusMode;
