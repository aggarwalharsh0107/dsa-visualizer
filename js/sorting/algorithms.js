function snapshot(array, { comparing = [], swapping = [], sorted = [], pivot = -1, line = -1, note = "", comparisons = 0, swaps = 0 } = {}) {
  return {
    array: array.slice(),
    comparing,
    swapping,
    sorted: sorted.slice(),
    pivot,
    line,
    note,
    comparisons,
    swaps,
  };
}

export function bubbleSortSteps(input) {
  const arr = input.slice();
  const steps = [];
  const sorted = [];
  let comparisons = 0;
  let swaps = 0;

  for (let i = 0; i < arr.length; i++) {
    let swapped = false;
    for (let j = 0; j < arr.length - i - 1; j++) {
      comparisons += 1;
      steps.push(snapshot(arr, {
        comparing: [j, j + 1],
        sorted,
        line: 3,
        note: `Compare ${arr[j]} and ${arr[j + 1]}`,
        comparisons,
        swaps,
      }));
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swaps += 1;
        swapped = true;
        steps.push(snapshot(arr, {
          swapping: [j, j + 1],
          sorted,
          line: 4,
          note: `Swap ${arr[j + 1]} and ${arr[j]}`,
          comparisons,
          swaps,
        }));
      }
    }
    sorted.push(arr.length - i - 1);
    if (!swapped) {
      for (let k = arr.length - i - 2; k >= 0; k--) sorted.push(k);
      steps.push(snapshot(arr, {
        sorted,
        line: 6,
        note: "Early exit — array is already sorted",
        comparisons,
        swaps,
      }));
      return steps;
    }
  }

  steps.push(snapshot(arr, {
    sorted: arr.map((_, idx) => idx),
    line: 6,
    note: "Sorting complete",
    comparisons,
    swaps,
  }));
  return steps;
}

export function selectionSortSteps(input) {
  const arr = input.slice();
  const steps = [];
  const sorted = [];
  let comparisons = 0;
  let swaps = 0;

  for (let i = 0; i < arr.length; i++) {
    let minIdx = i;
    for (let j = i + 1; j < arr.length; j++) {
      comparisons += 1;
      steps.push(snapshot(arr, {
        comparing: [minIdx, j],
        pivot: minIdx,
        sorted,
        line: 3,
        note: `Compare candidate ${arr[j]} with current min ${arr[minIdx]}`,
        comparisons,
        swaps,
      }));
      if (arr[j] < arr[minIdx]) {
        minIdx = j;
      }
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      swaps += 1;
      steps.push(snapshot(arr, {
        swapping: [i, minIdx],
        sorted,
        line: 5,
        note: `Place minimum ${arr[i]} at index ${i}`,
        comparisons,
        swaps,
      }));
    }
    sorted.push(i);
  }

  steps.push(snapshot(arr, {
    sorted: arr.map((_, idx) => idx),
    line: 5,
    note: "Sorting complete",
    comparisons,
    swaps,
  }));
  return steps;
}

export function insertionSortSteps(input) {
  const arr = input.slice();
  const steps = [];
  let comparisons = 0;
  let swaps = 0;

  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    steps.push(snapshot(arr, {
      pivot: i,
      line: 1,
      note: `Select key = ${key} at index ${i}`,
      comparisons,
      swaps,
    }));

    while (j >= 0) {
      comparisons += 1;
      steps.push(snapshot(arr, {
        comparing: [j, j + 1],
        pivot: i,
        line: 2,
        note: `Compare ${arr[j]} > ${key}`,
        comparisons,
        swaps,
      }));
      if (arr[j] > key) {
        arr[j + 1] = arr[j];
        swaps += 1;
        steps.push(snapshot(arr, {
          swapping: [j, j + 1],
          line: 3,
          note: `Shift ${arr[j]} right to index ${j + 1}`,
          comparisons,
          swaps,
        }));
        j -= 1;
      } else {
        break;
      }
    }
    arr[j + 1] = key;
    steps.push(snapshot(arr, {
      swapping: [j + 1],
      line: 5,
      note: `Insert key ${key} at index ${j + 1}`,
      comparisons,
      swaps,
    }));
  }

  steps.push(snapshot(arr, {
    sorted: arr.map((_, idx) => idx),
    line: 5,
    note: "Sorting complete",
    comparisons,
    swaps,
  }));
  return steps;
}

export function mergeSortSteps(input) {
  const arr = input.slice();
  const steps = [];
  let comparisons = 0;
  let swaps = 0;

  function merge(left, mid, right) {
    const leftArr = arr.slice(left, mid + 1);
    const rightArr = arr.slice(mid + 1, right + 1);
    let i = 0;
    let j = 0;
    let k = left;

    while (i < leftArr.length && j < rightArr.length) {
      comparisons += 1;
      steps.push(snapshot(arr, {
        comparing: [left + i, mid + 1 + j],
        pivot: mid,
        line: 5,
        note: `Merge compare ${leftArr[i]} and ${rightArr[j]}`,
        comparisons,
        swaps,
      }));
      if (leftArr[i] <= rightArr[j]) {
        arr[k] = leftArr[i++];
      } else {
        arr[k] = rightArr[j++];
      }
      swaps += 1;
      steps.push(snapshot(arr, {
        swapping: [k],
        pivot: mid,
        line: 5,
        note: `Write ${arr[k]} to index ${k}`,
        comparisons,
        swaps,
      }));
      k += 1;
    }

    while (i < leftArr.length) {
      arr[k] = leftArr[i++];
      swaps += 1;
      steps.push(snapshot(arr, {
        swapping: [k],
        line: 5,
        note: `Copy remaining ${arr[k]} to index ${k}`,
        comparisons,
        swaps,
      }));
      k += 1;
    }

    while (j < rightArr.length) {
      arr[k] = rightArr[j++];
      swaps += 1;
      steps.push(snapshot(arr, {
        swapping: [k],
        line: 5,
        note: `Copy remaining ${arr[k]} to index ${k}`,
        comparisons,
        swaps,
      }));
      k += 1;
    }
  }

  function sort(left, right) {
    if (left >= right) return;
    const mid = Math.floor((left + right) / 2);
    sort(left, mid);
    sort(mid + 1, right);
    merge(left, mid, right);
  }

  sort(0, arr.length - 1);
  steps.push(snapshot(arr, {
    sorted: arr.map((_, idx) => idx),
    line: 5,
    note: "Sorting complete",
    comparisons,
    swaps,
  }));
  return steps;
}

export function quickSortSteps(input) {
  const arr = input.slice();
  const steps = [];
  const fixed = new Set();
  let comparisons = 0;
  let swaps = 0;

  function partition(low, high) {
    const pivotVal = arr[high];
    let i = low - 1;
    steps.push(snapshot(arr, {
      pivot: high,
      sorted: Array.from(fixed),
      line: 2,
      note: `Choose pivot ${pivotVal} at index ${high}`,
      comparisons,
      swaps,
    }));

    for (let j = low; j < high; j++) {
      comparisons += 1;
      steps.push(snapshot(arr, {
        comparing: [j, high],
        pivot: high,
        sorted: Array.from(fixed),
        line: 2,
        note: `Compare ${arr[j]} <= pivot ${pivotVal}`,
        comparisons,
        swaps,
      }));
      if (arr[j] <= pivotVal) {
        i += 1;
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          swaps += 1;
          steps.push(snapshot(arr, {
            swapping: [i, j],
            pivot: high,
            sorted: Array.from(fixed),
            line: 2,
            note: `Swap ${arr[j]} and ${arr[i]}`,
            comparisons,
            swaps,
          }));
        }
      }
    }

    if (i + 1 !== high) {
      [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
      swaps += 1;
      steps.push(snapshot(arr, {
        swapping: [i + 1, high],
        sorted: Array.from(fixed),
        line: 2,
        note: `Move pivot ${pivotVal} to index ${i + 1}`,
        comparisons,
        swaps,
      }));
    }
    fixed.add(i + 1);
    return i + 1;
  }

  function sort(low, high) {
    if (low < high) {
      const p = partition(low, high);
      sort(low, p - 1);
      sort(p + 1, high);
    } else if (low === high && low >= 0 && low < arr.length) {
      fixed.add(low);
    }
  }

  sort(0, arr.length - 1);
  steps.push(snapshot(arr, {
    sorted: arr.map((_, idx) => idx),
    line: 4,
    note: "Sorting complete",
    comparisons,
    swaps,
  }));
  return steps;
}

export function heapSortSteps(input) {
  const arr = input.slice();
  const steps = [];
  const sorted = [];
  let comparisons = 0;
  let swaps = 0;

  function siftDown(root, size) {
    let largest = root;
    const left = 2 * root + 1;
    const right = 2 * root + 2;

    if (left < size) {
      comparisons += 1;
      steps.push(snapshot(arr, {
        comparing: [largest, left],
        sorted,
        line: 3,
        note: `Compare left child ${arr[left]} with ${arr[largest]}`,
        comparisons,
        swaps,
      }));
      if (arr[left] > arr[largest]) largest = left;
    }

    if (right < size) {
      comparisons += 1;
      steps.push(snapshot(arr, {
        comparing: [largest, right],
        sorted,
        line: 3,
        note: `Compare right child ${arr[right]} with ${arr[largest]}`,
        comparisons,
        swaps,
      }));
      if (arr[right] > arr[largest]) largest = right;
    }

    if (largest !== root) {
      [arr[root], arr[largest]] = [arr[largest], arr[root]];
      swaps += 1;
      steps.push(snapshot(arr, {
        swapping: [root, largest],
        sorted,
        line: 3,
        note: `Sift swap ${arr[largest]} and ${arr[root]}`,
        comparisons,
        swaps,
      }));
      siftDown(largest, size);
    }
  }

  for (let i = Math.floor(arr.length / 2) - 1; i >= 0; i--) {
    siftDown(i, arr.length);
  }

  for (let end = arr.length - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    swaps += 1;
    sorted.push(end);
    steps.push(snapshot(arr, {
      swapping: [0, end],
      sorted,
      line: 2,
      note: `Extract max ${arr[end]} to index ${end}`,
      comparisons,
      swaps,
    }));
    siftDown(0, end);
  }

  steps.push(snapshot(arr, {
    sorted: arr.map((_, idx) => idx),
    line: 3,
    note: "Sorting complete",
    comparisons,
    swaps,
  }));
  return steps;
}

export const SORTING_ALGORITHMS = {
  bubble: bubbleSortSteps,
  selection: selectionSortSteps,
  insertion: insertionSortSteps,
  merge: mergeSortSteps,
  quick: quickSortSteps,
  heap: heapSortSteps,
};
