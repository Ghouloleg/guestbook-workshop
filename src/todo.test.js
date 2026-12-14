import {
  createTask, toggleTask, addTask, removeTask, findTask, countActive,
  summarizeTasks, loadTasks, scheduleAutosave, filterActive, renameTask,
} from "./todo";

const active = Object.freeze({ title: "Хлеб", done: false });
const done = Object.freeze({ title: "Чай", done: true });
const tasks = Object.freeze([active, done]);
describe("createTask", () => {
  test("создаёт активную задачу", () => {
    expect(createTask("Хлеб")).toEqual({ title: "Хлеб", done: false });
  });

  test.each([[""], [null], [undefined]])(
    "бросает ошибку на входе %p",
    (bad) => {
      expect(() => createTask(bad)).toThrow("Название задачи обязательно");
    }
  );
});


test("createTask без аргумента", () => {
  expect(() => createTask()).toThrow("Название задачи обязательно");
});

test.each([true, false])("toggleTask меняет %s только в копии", (done) => {
  const task = { title: "Чай", done };
  const result = toggleTask(task);
  expect(result).not.toBe(task);
  expect(result).toEqual({ title: "Чай", done: !done });
  expect(task.done).toBe(done);
});

test("addTask дописывает в конец нового массива", () => {
  const result = addTask(tasks, "Сыр");
  expect(result).not.toBe(tasks);
  expect(result).toEqual([active, done, { title: "Сыр", done: false }]);
  expect(tasks).toEqual([active, done]);
});

test("addTask отклоняет пустое название", () => {
  expect(() => addTask([], "")).toThrow("Название задачи обязательно");
});

test("removeTask удаляет все совпадения без изменения входа", () => {
  const result = removeTask(tasks, "Хлеб");
  expect(result).not.toBe(tasks);
  expect(result).toEqual([done]);
  expect(tasks).toEqual([active, done]);
  expect(removeTask([active, done, active], "Хлеб")).toEqual([done]);
});

test("removeTask без совпадений тоже возвращает копию", () => {
  const copy = removeTask(tasks, "Сыр");
  expect(copy).toEqual(tasks);
  expect(copy).not.toBe(tasks);
});

test("findTask находит первую задачу или возвращает undefined", () => {
  expect(findTask(tasks, "Чай")).toBeDefined();
  expect(findTask(tasks, "Чай")).toEqual(done);
  expect(findTask(tasks, "Сыр")).toBeUndefined();
});

test.each([
  [[], 0], [[done], 0], [tasks, 1], [[active, active], 2],
])("countActive для %j возвращает %i", (list, expected) => {
  expect(countActive(list)).toBe(expected);
});

test("сводка сохраняет порядок задач", () => {
  const summary = summarizeTasks(tasks);
  expect(summary).toEqual({ total: 2, active: 1, done: 1, titles: ["Хлеб", "Чай"] });
  expect(summary).toMatchSnapshot();
});

test("сводка пустого списка", () => {
  expect(summarizeTasks([])).toEqual({ total: 0, active: 0, done: 0, titles: [] });
});
