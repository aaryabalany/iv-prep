A phrase is a **palindrome** if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward.

Given a string `s`, return `true` if it is a palindrome, or `false` otherwise.

## Examples

**Example 1:**
```
Input: s = "A man, a plan, a canal: Panama"
Output: true
```
After cleaning: "amanaplanacanalpanama" — palindrome.

**Example 2:**
```
Input: s = "race a car"
Output: false
```
After cleaning: "raceacar" — not a palindrome.

**Example 3:**
```
Input: s = " "
Output: true
```
Empty string after cleaning is a palindrome.

## Constraints
- `1 <= s.length <= 2 * 10^5`
- `s` consists only of printable ASCII characters.
