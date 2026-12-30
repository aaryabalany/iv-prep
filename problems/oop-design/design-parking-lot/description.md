Design a parking lot system. The parking lot has multiple floors, and each floor has a fixed number of spots of three sizes: **Small**, **Medium**, and **Large**.

Implement the `ParkingLot` class:
- `ParkingLot(int floors, int spotsPerFloor)` — initializes the parking lot. Distribute spots evenly: 1/3 Small, 1/3 Medium, 1/3 Large per floor (assume `spotsPerFloor` is divisible by 3).
- `String park(String vehicleSize)` — parks a vehicle of the given size (`"Small"`, `"Medium"`, `"Large"`). A vehicle can only park in a spot of its exact size. Returns `"FULL"` if no spot is available, otherwise returns the spot ID in format `"F<floor>-S<spot>"` (1-indexed).
- `boolean leave(String spotId)` — frees the given spot. Returns `true` if successful, `false` if the spot was already empty or doesn't exist.
- `int available(String vehicleSize)` — returns the number of available spots for the given size.

## Example

```
ParkingLot lot = new ParkingLot(2, 6);
// Floor 1: spots 1-2 Small, 3-4 Medium, 5-6 Large
// Floor 2: spots 1-2 Small, 3-4 Medium, 5-6 Large

lot.park("Small")   → "F1-S1"
lot.park("Small")   → "F1-S2"
lot.park("Small")   → "F2-S1"
lot.available("Small") → 1
lot.leave("F1-S1")  → true
lot.available("Small") → 2
lot.park("Large")   → "F1-S5"
```

## What interviewers look for
- Clean separation of `ParkingLot`, `Floor`, `Spot` classes
- Enum for vehicle/spot size
- First-fit allocation strategy
- `available()` is O(1) — maintain counts, don't scan
