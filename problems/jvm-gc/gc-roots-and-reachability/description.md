This is a **concept problem** — no code to run. Answer the questions below in your notes.

---

## Questions

**Q1.** What are GC roots in the JVM? Name at least 4 types.

**Q2.** Explain the difference between Minor GC, Major GC, and Full GC.

**Q3.** What is the difference between **Serial**, **Parallel**, **CMS**, and **G1** garbage collectors? Which is the default in Java 17+?

**Q4.** What is a **memory leak** in a GC-managed language like Java? Give a concrete example using a static collection.

**Q5.** What does `System.gc()` actually do? Should you call it in production code?

---

## Key Concepts

| Term | Meaning |
|---|---|
| GC Root | Object that is always reachable — active thread stacks, static fields, JNI references |
| Minor GC | Collects Young Generation (Eden + Survivor spaces) — fast, frequent |
| Major GC | Collects Old Generation — slower, less frequent |
| Full GC | Collects entire heap — stop-the-world, expensive |
| Stop-the-World | All application threads paused during GC |
| G1 GC | Default since Java 9 — divides heap into regions, concurrent marking, predictable pauses |

---

## Sample Answers

**Q1 — GC Roots:**
1. Local variables and parameters on active thread stacks
2. Static fields of loaded classes
3. JNI (native) references
4. Active Java threads themselves
5. System class loader and its loaded classes

**Q4 — Memory Leak Example:**
```java
// Cache that grows forever — entries are never removed
static Map<String, byte[]> cache = new HashMap<>();
void process(String key) {
    cache.put(key, loadData(key)); // GC can't collect — cache holds a strong reference
}
```
Fix: use `WeakHashMap`, `SoftReference`, or a bounded cache (Guava `CacheBuilder`).
