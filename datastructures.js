/**
 * DSA Chat App – Data Structures Module
 * Implements: Array, Stack, LinkedList, HashMap, HashSet
 * Each class exposes toArray() / toJSON() for the live visualizer.
 */

/* ════════════════════════════════════════════════════════════
   1. DYNAMIC ARRAY
   Wraps a native JS array with Big-O annotations for display.
   ════════════════════════════════════════════════════════════ */
class DynamicArray {
  constructor() {
    this._data = [];
    this.opLog = [];
  }

  push(item) {
    this._data.push(item);
    this._log('push', `O(1) amortized — pushed "${item.content ?? item}"`, 'green');
    return this._data.length - 1;
  }

  get(index) {
    this._log('get', `O(1) — access index ${index}`, 'cyan');
    return this._data[index];
  }

  remove(index) {
    const removed = this._data.splice(index, 1)[0];
    this._log('remove', `O(n) — removed index ${index}, shifted ${this._data.length - index} elements`, 'red');
    return removed;
  }

  size() { return this._data.length; }

  toArray() { return [...this._data]; }

  _log(op, detail, color) {
    this.opLog.unshift({ op, detail, color, time: Date.now() });
    if (this.opLog.length > 5) this.opLog.pop();
  }

  getLastOp() { return this.opLog[0] || null; }
}


/* ════════════════════════════════════════════════════════════
   2. STACK  (LIFO)
   Used for navigation history and undo operations.
   ════════════════════════════════════════════════════════════ */
class Stack {
  constructor(maxSize = 20) {
    this._items = [];
    this.maxSize = maxSize;
    this.opLog = [];
  }

  push(item) {
    if (this._items.length >= this.maxSize) {
      this._items.shift(); // drop oldest
    }
    this._items.push(item);
    this._log('push', `O(1) — pushed "${item.label ?? item}"`, 'green');
  }

  pop() {
    if (this.isEmpty()) {
      this._log('pop', 'O(1) — stack empty!', 'orange');
      return null;
    }
    const item = this._items.pop();
    this._log('pop', `O(1) — popped "${item.label ?? item}"`, 'red');
    return item;
  }

  peek() { return this._items[this._items.length - 1] || null; }

  isEmpty() { return this._items.length === 0; }

  size() { return this._items.length; }

  toArray() { return [...this._items].reverse(); } // top first

  _log(op, detail, color) {
    this.opLog.unshift({ op, detail, color, time: Date.now() });
    if (this.opLog.length > 5) this.opLog.pop();
  }

  getLastOp() { return this.opLog[0] || null; }
}


/* ════════════════════════════════════════════════════════════
   3. SINGLY LINKED LIST
   Each message is a Node; conversations are linked chains.
   ════════════════════════════════════════════════════════════ */
class ListNode {
  constructor(data) {
    this.data = data;
    this.next = null;
    this.id = `node_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  }
}

class LinkedList {
  constructor() {
    this.head = null;
    this.tail = null;
    this._size = 0;
    this.opLog = [];
  }

  append(data) {
    const node = new ListNode(data);
    if (!this.head) {
      this.head = node;
      this.tail = node;
    } else {
      this.tail.next = node;
      this.tail = node;
    }
    this._size++;
    this._log('append', `O(1) — appended node "${data.content ?? data}"`, 'green');
    return node;
  }

  prepend(data) {
    const node = new ListNode(data);
    node.next = this.head;
    this.head = node;
    if (!this.tail) this.tail = node;
    this._size++;
    this._log('prepend', `O(1) — prepended node "${data.content ?? data}"`, 'cyan');
    return node;
  }

  deleteByValue(matchFn) {
    if (!this.head) return false;
    if (matchFn(this.head.data)) {
      this.head = this.head.next;
      if (!this.head) this.tail = null;
      this._size--;
      this._log('delete', `O(1) — deleted head node`, 'red');
      return true;
    }
    let curr = this.head;
    while (curr.next) {
      if (matchFn(curr.next.data)) {
        if (curr.next === this.tail) this.tail = curr;
        curr.next = curr.next.next;
        this._size--;
        this._log('delete', `O(n) — deleted mid/tail node`, 'red');
        return true;
      }
      curr = curr.next;
    }
    return false;
  }

  size() { return this._size; }

  toArray() {
    const result = [];
    let curr = this.head;
    while (curr) {
      result.push(curr);
      curr = curr.next;
    }
    return result;
  }

  _log(op, detail, color) {
    this.opLog.unshift({ op, detail, color, time: Date.now() });
    if (this.opLog.length > 5) this.opLog.pop();
  }

  getLastOp() { return this.opLog[0] || null; }
}


/* ════════════════════════════════════════════════════════════
   4. HASH MAP
   Custom hash map with separate chaining for collision handling.
   Stores: emoji reactions, user profiles, message metadata.
   ════════════════════════════════════════════════════════════ */
class HashMap {
  constructor(capacity = 32) {
    this.capacity = capacity;
    this.buckets = new Array(capacity).fill(null).map(() => []);
    this._size = 0;
    this.opLog = [];
  }

  _hash(key) {
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
      hash = (hash * 31 + key.charCodeAt(i)) % this.capacity;
    }
    return hash;
  }

  set(key, value) {
    const idx = this._hash(key);
    const bucket = this.buckets[idx];
    const existing = bucket.find(([k]) => k === key);
    if (existing) {
      existing[1] = value;
      this._log('set', `O(1) avg — updated key "${key}" in bucket[${idx}]`, 'cyan');
    } else {
      bucket.push([key, value]);
      this._size++;
      this._log('set', `O(1) avg — inserted "${key}" → bucket[${idx}]${bucket.length > 1 ? ' (collision!)' : ''}`, 'green');
    }
  }

  get(key) {
    const idx = this._hash(key);
    const bucket = this.buckets[idx];
    const pair = bucket.find(([k]) => k === key);
    this._log('get', `O(1) avg — lookup "${key}" in bucket[${idx}]`, 'cyan');
    return pair ? pair[1] : undefined;
  }

  delete(key) {
    const idx = this._hash(key);
    const bucket = this.buckets[idx];
    const i = bucket.findIndex(([k]) => k === key);
    if (i !== -1) {
      bucket.splice(i, 1);
      this._size--;
      this._log('delete', `O(1) avg — deleted "${key}" from bucket[${idx}]`, 'red');
      return true;
    }
    return false;
  }

  has(key) {
    const idx = this._hash(key);
    return this.buckets[idx].some(([k]) => k === key);
  }

  size() { return this._size; }

  loadFactor() { return (this._size / this.capacity).toFixed(2); }

  toJSON() {
    const result = {};
    for (const bucket of this.buckets) {
      for (const [k, v] of bucket) {
        result[k] = v;
      }
    }
    return result;
  }

  getBuckets() {
    return this.buckets.map((b, i) => ({ index: i, chain: b }));
  }

  _log(op, detail, color) {
    this.opLog.unshift({ op, detail, color, time: Date.now() });
    if (this.opLog.length > 5) this.opLog.pop();
  }

  getLastOp() { return this.opLog[0] || null; }
}


/* ════════════════════════════════════════════════════════════
   5. HASH SET
   Built on top of HashMap. Stores unique values only.
   Used for: online users, read-receipt message IDs.
   ════════════════════════════════════════════════════════════ */
class HashSet {
  constructor(capacity = 32) {
    this._map = new HashMap(capacity);
    this.opLog = [];
  }

  add(value) {
    if (!this._map.has(value)) {
      this._map.set(String(value), true);
      this._log('add', `O(1) avg — added "${value}"`, 'green');
      return true;
    }
    this._log('add', `O(1) avg — "${value}" already exists (duplicate ignored)`, 'orange');
    return false;
  }

  delete(value) {
    const deleted = this._map.delete(String(value));
    this._log('delete', `O(1) avg — ${deleted ? 'removed' : 'not found'} "${value}"`, deleted ? 'red' : 'orange');
    return deleted;
  }

  has(value) { return this._map.has(String(value)); }

  size() { return this._map.size(); }

  toArray() { return Object.keys(this._map.toJSON()); }

  _log(op, detail, color) {
    this.opLog.unshift({ op, detail, color, time: Date.now() });
    if (this.opLog.length > 5) this.opLog.pop();
  }

  getLastOp() { return this.opLog[0] || null; }
}
