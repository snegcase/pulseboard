/**
 * Кольцевой буфер фиксированного размера (Ring Buffer).
 * Используется для хранения ограниченного количества исторических точек данных для графиков.
 * Когда буфер заполнен, добавление нового элемента удаляет самый старый.
 */
export class RingBuffer<T> {
  private buffer: (T | undefined)[];
  private head = 0;
  private _size = 0;

  constructor(private readonly capacity: number) {
    if (capacity <= 0) throw new Error("Вместимость должна быть больше 0");
    this.buffer = new Array(capacity).fill(undefined);
  }

  /**
   * Добавляет новый элемент в буфер.
   * Если буфер заполнен, самый старый элемент перезаписывается.
   */
  push(item: T): void {
    this.buffer[this.head] = item;
    this.head = (this.head + 1) % this.capacity;
    if (this._size < this.capacity) {
      this._size++;
    }
  }

  /**
   * Возвращает элементы в буфере в хронологическом порядке (от старых к новым).
   */
  toArray(): T[] {
    if (this._size === 0) return [];

    if (this._size < this.capacity) {
      return this.buffer.slice(0, this._size) as T[];
    }

    // Если буфер полон, самый старый элемент находится в позиции 'head' (которая вот-вот будет перезаписана)
    const tail = this.buffer.slice(this.head) as T[];
    const head = this.buffer.slice(0, this.head) as T[];
    return [...tail, ...head];
  }

  get size(): number {
    return this._size;
  }

  get limit(): number {
    return this.capacity;
  }
}
