Suppose we have a class:

```java
public class Foo {
    public void first()  { print("first"); }
    public void second() { print("second"); }
    public void third()  { print("third"); }
}
```

The same instance of `Foo` will be passed to three different threads. Thread A will call `first()`, Thread B will call `second()`, and Thread C will call `third()`. Design a mechanism that guarantees that `second()` is executed after `first()`, and `third()` is executed after `second()`.

## Example

**Input:** `[1,2,3]` (execution order of threads)  
**Output:** `"firstsecondthird"`

**Input:** `[1,3,2]`  
**Output:** `"firstsecondthird"` (regardless of thread scheduling)

## Constraints
- All three functions will be called exactly once.
- Each function is called by a unique thread.

## Java Concepts Tested
- `CountDownLatch`, `Semaphore`, `volatile` + busy-wait, `ReentrantLock` + `Condition`
