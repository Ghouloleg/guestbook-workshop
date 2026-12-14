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

describe("loadTasks", () => {
  test("загружает один раз и сохраняет порядок", async () => {
    const api = { fetchTitles: jest.fn().mockResolvedValue(["А", "Б"]) };
    const result = await loadTasks(api);
    expect(api.fetchTitles).toHaveBeenCalledTimes(1);
    expect(result).toEqual([{ title: "А", done: false }, { title: "Б", done: false }]);
  });

  test("пустой ответ даёт пустой список", async () => {
    const api = { fetchTitles: jest.fn().mockResolvedValue([]) };
    await expect(loadTasks(api)).resolves.toEqual([]);
  });

  test("пробрасывает исходную ошибку сети", async () => {
    const error = new Error("Нет сети");
    const api = { fetchTitles: jest.fn().mockRejectedValue(error) };
    const result = loadTasks(api);
    await expect(result).rejects.toThrow("Нет сети");
    await expect(result).rejects.toBe(error);
  });
});

describe("scheduleAutosave", () => {
  let storage;

  beforeEach(() => {
    jest.useFakeTimers();
    storage = { save: jest.fn() };
  });

  afterEach(() => { jest.useRealTimers(); });

  test.each([[[], 1000], [[250], 250]])("с аргументами %j ждёт %i мс", (args, ms) => {
    scheduleAutosave(storage, tasks, ...args);
    expect(storage.save).not.toHaveBeenCalled();
    jest.advanceTimersByTime(ms - 1);
    expect(storage.save).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(storage.save).toHaveBeenCalledWith(tasks);
    jest.advanceTimersByTime(ms);
    expect(storage.save).toHaveBeenCalledTimes(1);
  });

  test("таймер можно отменить по возвращённому id", () => {
    const id = scheduleAutosave(storage, tasks);
    clearTimeout(id);
    jest.advanceTimersByTime(1000);
    expect(storage.save).not.toHaveBeenCalled();
  });
});

test("filterActive сохраняет только активные задачи", () => {
  expect(filterActive(tasks)).toEqual([active]);
  expect(filterActive([done])).toEqual([]);
});

test("renameTask сохраняет статус и оригинал", () => {
  expect(renameTask(done, "Кофе")).toEqual({ title: "Кофе", done: true });
  expect(done.title).toBe("Чай");
  expect(() => renameTask(active, "")).toThrow("Название задачи обязательно");
});
