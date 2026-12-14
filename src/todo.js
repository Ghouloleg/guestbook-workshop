export function createTask(title) {
  if (!title) {
    throw new Error("Название задачи обязательно");
  }
  return { title, done: false };
}

export function toggleTask(task) {
  return { ...task, done: !task.done };
}

export function addTask(tasks, title) {
  return [...tasks, createTask(title)];
}

export function removeTask(tasks, title) {
  return tasks.filter(task => task.title !== title);
}

export function findTask(tasks, title) {
  return tasks.find(task => task.title === title);
}

export function countActive(tasks) {
  return tasks.filter(task => !task.done).length;
}

export function summarizeTasks(tasks) {
  const total = tasks.length;
  const active = countActive(tasks);
  return { total, active, done: total - active, titles: tasks.map(task => task.title) };
}
export async function loadTasks(api) {
  throw new Error("Не реализовано");
}

// TODO: запланировать storage.save(tasks) через delay мс (по умолчанию 1000).
// Вернуть id таймера.
export function scheduleAutosave(storage, tasks, delay = 1000) {
  throw new Error("Не реализовано");
}

