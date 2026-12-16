import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Circle,
  Pencil,
  Plus,
  Search,
  Share2,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import AppShell from '../layouts/AppShell';
import { defaultKanbanTasks } from '../data/mockData';

const columns = [
  { key: 'todo', label: 'To Do', color: 'bg-[#5B4FE9]' },
  { key: 'inProgress', label: 'In Progress', color: 'bg-[#F59E0B]' },
  { key: 'review', label: 'Review', color: 'bg-[#F97316]' },
];

const priorityStyles = {
  High: 'border-red-100 bg-red-50 text-red-600',
  Medium: 'border-amber-100 bg-amber-50 text-amber-700',
  Low: 'border-emerald-100 bg-emerald-50 text-emerald-700',
};

const taskMeta = [
  { label: 'Design', dueDate: 'Dec 18', assignees: ['KM', 'SA'] },
  { label: 'Development', dueDate: 'Dec 20', assignees: ['RK'] },
  { label: 'Design', dueDate: 'Dec 21', assignees: ['SA', 'MR'] },
  { label: 'Development', dueDate: 'Dec 22', assignees: ['KM', 'RK'] },
  { label: 'Feature', dueDate: 'Dec 24', assignees: ['SA'] },
  { label: 'Polish', dueDate: 'Dec 26', assignees: ['MR', 'KM'] },
  { label: 'Testing', dueDate: 'Dec 27', assignees: ['RK', 'SA'] },
  { label: 'Presentation', dueDate: 'Dec 30', assignees: ['KM'] },
];

const initialTasks = defaultKanbanTasks.map((task, index) => ({
  ...task,
  ...taskMeta[index % taskMeta.length],
}));

export default function Tasks() {
  const [tasks, setTasks] = useState(initialTasks);
  const [search, setSearch] = useState('');
  const [addingTo, setAddingTo] = useState(null);
  const [draftTitle, setDraftTitle] = useState('');

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tasks.filter((task) => !query || task.title.toLowerCase().includes(query));
  }, [tasks, search]);

  const moveTask = (taskId, direction) => {
    const order = columns.map((column) => column.key);
    setTasks((current) =>
      current.map((task) => {
        if (task.id !== taskId) return task;
        const index = order.indexOf(task.column);
        const nextIndex = Math.max(0, Math.min(order.length - 1, index + direction));
        return { ...task, column: order[nextIndex] };
      })
    );
  };

  const addTask = (event, column) => {
    event.preventDefault();
    if (!draftTitle.trim()) return;
    setTasks((current) => [
      ...current,
      {
        id: `task-${Date.now()}`,
        title: draftTitle.trim(),
        priority: 'Medium',
        column,
        label: 'New task',
        dueDate: 'Dec 30',
        assignees: ['RK'],
      },
    ]);
    setDraftTitle('');
    setAddingTo(null);
  };

  return (
    <AppShell pageTitle="Tasks">
      <div className="space-y-5">
        <div className="rounded-2xl border border-[#E6E8F0] bg-white px-4 pt-4 sm:px-6 sm:pt-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <Link
                to="/projects"
                className="mb-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#85889A] hover:text-[#5B4FE9]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Projects
              </Link>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-extrabold tracking-tight text-[#1E202C] sm:text-2xl">
                  UniRide
                </h1>
                <span className="rounded-full bg-[#E6F7ED] px-2.5 py-1 text-[10px] font-semibold text-[#16A34A]">
                  Active
                </span>
              </div>
              <p className="mt-1 text-xs text-[#6E7180]">
                Bus tracking and travel assistance app
              </p>
            </div>

            <div className="flex items-center gap-2 self-start">
              <div className="hidden items-center -space-x-2 sm:flex">
                {['KM', 'SA', 'RK'].map((member, index) => (
                  <span
                    key={member}
                    className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[8px] font-bold ${
                      index === 0
                        ? 'bg-[#E8E5FF] text-[#5B4FE9]'
                        : index === 1
                          ? 'bg-[#DFF4EA] text-[#16835A]'
                          : 'bg-[#FFE9DE] text-[#C45A2A]'
                    }`}
                  >
                    {member}
                  </span>
                ))}
              </div>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E8F0] px-3 py-2 text-[11px] font-semibold text-[#626575] hover:bg-[#F8F8FC]"
              >
                <Share2 className="h-3.5 w-3.5" />
                Share
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#5B4FE9] px-3 py-2 text-[11px] font-semibold text-white hover:bg-[#4A3ED6]"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Project
              </button>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#F0F1F6]">
            <div className="flex min-w-0 items-center gap-1 overflow-x-auto pt-2">
              {['Board', 'List', 'Timeline', 'Files', 'Settings'].map((tab, index) => (
                <button
                  type="button"
                  key={tab}
                  className={`shrink-0 rounded-t-lg border-b-2 px-3 py-2.5 text-[11px] font-semibold ${
                    index === 0
                      ? 'border-[#5B4FE9] text-[#5B4FE9]'
                      : 'border-transparent text-[#85889A] hover:text-[#323444]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="hidden items-center gap-2 pb-1 sm:flex">
              <label className="relative">
                <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9699A8]" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search tasks"
                  className="w-36 rounded-lg border border-[#E6E8F0] bg-[#FAFAFC] py-1.5 pl-8 pr-2 text-[10px] outline-none focus:border-[#5B4FE9]"
                />
              </label>
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded-lg border border-[#E6E8F0] px-2.5 py-1.5 text-[10px] font-semibold text-[#6E7180]"
              >
                Filter <ChevronDown className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 sm:hidden">
          <label className="relative min-w-0 flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9699A8]" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks"
              className="w-full rounded-lg border border-[#E6E8F0] bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#5B4FE9]"
            />
          </label>
          <button
            type="button"
            onClick={() => setAddingTo('todo')}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#5B4FE9] px-3 py-2 text-[11px] font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add task
          </button>
        </div>

        <div className="grid items-start gap-3.5 md:grid-cols-3">
          {columns.map((column) => {
            const columnTasks = visibleTasks.filter((task) => task.column === column.key);
            return (
              <section key={column.key} className="min-w-0 rounded-xl bg-[#EFF0F8] p-3 sm:p-3.5">
                <div className="mb-3 flex items-center justify-between px-0.5">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${column.color}`} />
                    <h2 className="text-xs font-bold text-[#292B3A]">{column.label}</h2>
                    <span className="rounded-full bg-white px-1.5 py-0.5 text-[9px] font-semibold text-[#85889A]">
                      {columnTasks.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAddingTo(column.key)}
                    aria-label={`Add task to ${column.label}`}
                    className="rounded-md p-1 text-[#777A8A] hover:bg-white hover:text-[#5B4FE9]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="space-y-2.5">
                  {addingTo === column.key && (
                    <form
                      onSubmit={(event) => addTask(event, column.key)}
                      className="rounded-lg border border-[#DCD9FF] bg-white p-3"
                    >
                      <input
                        autoFocus
                        value={draftTitle}
                        onChange={(event) => setDraftTitle(event.target.value)}
                        placeholder="Task name..."
                        aria-label="New task title"
                        className="w-full text-[11px] outline-none placeholder:text-[#A0A2AF]"
                      />
                      <div className="mt-2 flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setAddingTo(null);
                            setDraftTitle('');
                          }}
                          className="rounded p-1.5 text-[#85889A] hover:bg-[#F5F6FA]"
                          aria-label="Cancel adding task"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 rounded-md bg-[#5B4FE9] px-2.5 py-1.5 text-[10px] font-semibold text-white"
                        >
                          <Check className="h-3 w-3" />
                          Save
                        </button>
                      </div>
                    </form>
                  )}

                  {columnTasks.map((task) => (
                    <article
                      key={task.id}
                      className="rounded-lg border border-[#E8E9F0] bg-white p-3 shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition hover:border-[#D9D6FF]"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="truncate rounded bg-[#F0EEFF] px-1.5 py-0.5 text-[9px] font-semibold text-[#5B4FE9]">
                          {task.label}
                        </span>
                        <span
                          className={`shrink-0 rounded border px-1.5 py-0.5 text-[8px] font-bold ${
                            priorityStyles[task.priority] || priorityStyles.Medium
                          }`}
                        >
                          {task.priority}
                        </span>
                      </div>
                      <h3 className="text-[11px] font-bold leading-relaxed text-[#292B3A]">
                        {task.title}
                      </h3>
                      <div className="mt-3 flex items-center justify-between border-t border-[#F1F2F6] pt-2.5">
                        <div className="flex items-center gap-2 text-[9px] text-[#85889A]">
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="h-3 w-3" />
                            {task.dueDate}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {task.assignees.length}
                          </span>
                        </div>
                        <div className="flex items-center -space-x-1.5">
                          {task.assignees.map((member, index) => (
                            <span
                              key={`${task.id}-${member}`}
                              className={`flex h-5 w-5 items-center justify-center rounded-full border border-white text-[7px] font-bold ${
                                index % 2 === 0
                                  ? 'bg-[#E8E5FF] text-[#5B4FE9]'
                                  : 'bg-[#DFF4EA] text-[#16835A]'
                              }`}
                            >
                              {member}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => moveTask(task.id, -1)}
                            disabled={column.key === columns[0].key}
                            aria-label={`Move ${task.title} to previous column`}
                            className="rounded p-1 text-[#9295A3] hover:bg-[#F5F6FA] hover:text-[#5B4FE9] disabled:invisible"
                          >
                            <ArrowLeft className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveTask(task.id, 1)}
                            disabled={column.key === columns[columns.length - 1].key}
                            aria-label={`Move ${task.title} to next column`}
                            className="rounded p-1 text-[#9295A3] hover:bg-[#F5F6FA] hover:text-[#5B4FE9] disabled:invisible"
                          >
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}

                  {columnTasks.length === 0 && addingTo !== column.key && (
                    <div className="rounded-lg border border-dashed border-[#DADCE6] bg-white/60 px-3 py-6 text-center">
                      <Circle className="mx-auto mb-2 h-4 w-4 text-[#B0B2BE]" />
                      <p className="text-[10px] text-[#85889A]">No tasks in this column</p>
                    </div>
                  )}
                  {addingTo !== column.key && (
                    <button
                      type="button"
                      onClick={() => setAddingTo(column.key)}
                      className="flex w-full items-center justify-center gap-1 rounded-lg py-2 text-[10px] font-semibold text-[#85889A] transition hover:bg-white hover:text-[#5B4FE9]"
                    >
                      <Plus className="h-3 w-3" />
                      Add Task
                    </button>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
