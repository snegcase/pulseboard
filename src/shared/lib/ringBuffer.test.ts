import { describe, it, expect } from "vitest";
import { RingBuffer } from "./ringBuffer";

describe("RingBuffer", () => {
  it("должен возвращать пустой массив при инициализации", () => {
    const rb = new RingBuffer<number>(3);
    expect(rb.toArray()).toEqual([]);
    expect(rb.size).toBe(0);
  });

  it("должен сохранять порядок вставки, пока не достигнута вместимость", () => {
    const rb = new RingBuffer<number>(3);
    rb.push(1);
    rb.push(2);
    expect(rb.toArray()).toEqual([1, 2]);
    expect(rb.size).toBe(2);
  });

  it("должен перезаписывать самый старый элемент при достижении вместимости", () => {
    const rb = new RingBuffer<number>(3);
    rb.push(1);
    rb.push(2);
    rb.push(3);
    rb.push(4); // Перезаписывает 1

    expect(rb.toArray()).toEqual([2, 3, 4]);
    expect(rb.size).toBe(3); // Размер не превышает вместимость
  });

  it("должен корректно обрабатывать множественные перезаписи", () => {
    const rb = new RingBuffer<number>(3);
    rb.push(1);
    rb.push(2);
    rb.push(3);
    rb.push(4);
    rb.push(5);
    rb.push(6);

    expect(rb.toArray()).toEqual([4, 5, 6]);
    expect(rb.size).toBe(3);
  });
});
