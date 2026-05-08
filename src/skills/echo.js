export function echo(value) {
  if (typeof value !== "string") {
    throw new TypeError("echo expects a string")
  }
  return value
}

// 1. no-var — 已改為 const
const oldStyleVariable = "hello"

// 2. prefer-const — 已改為 const
const neverReassigned = 42

// 3. no-unused-vars — 已移除未使用變數

// 4. no-console — 已移除 console.log
// 將上述兩個 const 透過 export 提供出去，避免變成未使用
export const demoValues = { oldStyleVariable, neverReassigned }

// 5. eqeqeq — 已改為 === / !==
export function loosyComparison(a, b) {
  if (a === b) {
    return true
  }
  if (a === null) {
    return false
  }
  return a !== b
}

// 6. no-unused-vars (參數) — 已移除未使用參數
export function unusedParam(used) {
  return used * 2
}

// 7. no-undef — 改為以參數注入
export function usingUndeclared(value) {
  return value + 1
}

// 8. 組合錯誤：var / console / == 已全部修正
export function allInOne(input) {
  let result = 0
  if (input === 0) {
    result = -1
  }
  return result
}
