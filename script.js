// Global variables
let array = [];
let searchValue = 42;
let isRunning = false;
const results = {
    linear: { time: 0, steps: 0 },
    binary: { time: 0, steps: 0 },
    jump: { time: 0, steps: 0 },
    interpolation: { time: 0, steps: 0 }
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeControls();
    generateArray();
    initializeVisualizations();
});

function initializeControls() {
    const arraySizeSlider = document.getElementById('arraySize');
    const arraySizeValue = document.getElementById('arraySizeValue');
    const searchValueInput = document.getElementById('searchValue');
    const generateBtn = document.getElementById('generateArray');
    const runAllBtn = document.getElementById('runAll');

    arraySizeSlider.addEventListener('input', function() {
        arraySizeValue.textContent = this.value;
    });

    arraySizeSlider.addEventListener('change', function() {
        generateArray();
    });

    searchValueInput.addEventListener('change', function() {
        searchValue = parseInt(this.value);
    });

    generateBtn.addEventListener('click', generateArray);
    runAllBtn.addEventListener('click', runAllAlgorithms);
}

function generateArray() {
    const size = parseInt(document.getElementById('arraySize').value);
    array = [];

    // Generate sorted array with some random values
    for (let i = 0; i < size; i++) {
        array.push(Math.floor(Math.random() * 100) + 1);
    }
    array.sort((a, b) => a - b);

    // Update search value to be within range
    searchValue = array[Math.floor(Math.random() * array.length)];
    document.getElementById('searchValue').value = searchValue;
    document.getElementById('searchValue').max = Math.max(...array);

    displayArray();
    initializeVisualizations();
    resetResults();
}

function displayArray() {
    const container = document.getElementById('arrayContainer');
    container.innerHTML = '';

    array.forEach((value, index) => {
        const item = document.createElement('div');
        item.className = 'array-item';
        item.textContent = value;
        item.id = `array-${index}`;
        container.appendChild(item);
    });
}

function initializeVisualizations() {
    const visualizations = ['linearVis', 'binaryVis', 'jumpVis', 'interpolationVis'];
    visualizations.forEach(visId => {
        const container = document.getElementById(visId);
        container.innerHTML = '';

        array.forEach((value, index) => {
            const item = document.createElement('div');
            item.className = 'vis-item';
            item.textContent = value;
            item.id = `${visId}-${index}`;
            container.appendChild(item);
        });
    });
}

function resetResults() {
    Object.keys(results).forEach(key => {
        results[key] = { time: 0, steps: 0 };
        document.getElementById(`${key}Time`).textContent = '-';
        document.getElementById(`${key}Steps`).textContent = '-';
    });
    clearChart();
}

// Linear Search Algorithm
async function linearSearch(visualize = true) {
    const steps = [];
    let comparisons = 0;

    for (let i = 0; i < array.length; i++) {
        comparisons++;
        steps.push({ index: i, found: array[i] === searchValue, checking: true });

        if (array[i] === searchValue) {
            return { found: true, index: i, steps: comparisons, path: steps };
        }
    }

    return { found: false, index: -1, steps: comparisons, path: steps };
}

// Binary Search Algorithm
async function binarySearch(visualize = true) {
    const steps = [];
    let left = 0;
    let right = array.length - 1;
    let comparisons = 0;

    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        comparisons++;

        steps.push({
            index: mid,
            found: array[mid] === searchValue,
            checking: true,
            range: { left, right }
        });

        if (array[mid] === searchValue) {
            return { found: true, index: mid, steps: comparisons, path: steps };
        } else if (array[mid] < searchValue) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    return { found: false, index: -1, steps: comparisons, path: steps };
}

// Jump Search Algorithm
async function jumpSearch(visualize = true) {
    const steps = [];
    const n = array.length;
    const jump = Math.floor(Math.sqrt(n));
    let prev = 0;
    let comparisons = 0;

    // Jump to find the block
    while (array[Math.min(jump, n) - 1] < searchValue) {
        comparisons++;
        steps.push({
            index: Math.min(jump, n) - 1,
            checking: true,
            type: 'jump'
        });

        prev = jump;
        jump += Math.floor(Math.sqrt(n));

        if (prev >= n) {
            return { found: false, index: -1, steps: comparisons, path: steps };
        }
    }

    // Linear search in the block
    while (array[prev] < searchValue) {
        comparisons++;
        steps.push({ index: prev, checking: true, type: 'linear' });
        prev++;

        if (prev === Math.min(jump, n)) {
            return { found: false, index: -1, steps: comparisons, path: steps };
        }
    }

    // Check if element is found
    comparisons++;
    steps.push({ index: prev, found: array[prev] === searchValue, checking: true });

    if (array[prev] === searchValue) {
        return { found: true, index: prev, steps: comparisons, path: steps };
    }

    return { found: false, index: -1, steps: comparisons, path: steps };
}

// Interpolation Search Algorithm
async function interpolationSearch(visualize = true) {
    const steps = [];
    let left = 0;
    let right = array.length - 1;
    let comparisons = 0;

    while (left <= right && searchValue >= array[left] && searchValue <= array[right]) {
        comparisons++;

        if (left === right) {
            steps.push({ index: left, found: array[left] === searchValue, checking: true });
            if (array[left] === searchValue) {
                return { found: true, index: left, steps: comparisons, path: steps };
            }
            return { found: false, index: -1, steps: comparisons, path: steps };
        }

        // Interpolation formula
        const pos = left + Math.floor(
            ((searchValue - array[left]) * (right - left)) /
            (array[right] - array[left])
        );

        steps.push({
            index: pos,
            found: array[pos] === searchValue,
            checking: true,
            range: { left, right }
        });

        if (array[pos] === searchValue) {
            return { found: true, index: pos, steps: comparisons, path: steps };
        }

        if (array[pos] < searchValue) {
            left = pos + 1;
        } else {
            right = pos - 1;
        }
    }

    return { found: false, index: -1, steps: comparisons, path: steps };
}

// Visualization function
async function visualizeSearch(algorithmName, result) {
    const visPrefix = algorithmName + 'Vis';
    const delay = 300;

    // Clear previous visualization
    array.forEach((_, index) => {
        const item = document.getElementById(`${visPrefix}-${index}`);
        if (item) {
            item.className = 'vis-item';
        }
    });

    // Animate each step
    for (let i = 0; i < result.path.length; i++) {
        const step = result.path[i];

        // Show range if applicable (binary/interpolation search)
        if (step.range) {
            for (let j = 0; j < array.length; j++) {
                const item = document.getElementById(`${visPrefix}-${j}`);
                if (item) {
                    if (j >= step.range.left && j <= step.range.right) {
                        item.classList.add('range');
                    } else {
                        item.classList.remove('range');
                    }
                }
            }
        }

        // Highlight checking element
        const item = document.getElementById(`${visPrefix}-${step.index}`);
        if (item) {
            item.classList.add('checking');

            await sleep(delay);

            item.classList.remove('checking');

            if (step.found) {
                item.classList.add('found');
            } else {
                item.classList.add('not-match');
            }
        }
    }
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Run individual algorithm
async function runAlgorithm(type) {
    if (isRunning) return;

    isRunning = true;
    disableButtons(true);

    let searchFunc;
    switch(type) {
        case 'linear':
            searchFunc = linearSearch;
            break;
        case 'binary':
            searchFunc = binarySearch;
            break;
        case 'jump':
            searchFunc = jumpSearch;
            break;
        case 'interpolation':
            searchFunc = interpolationSearch;
            break;
    }

    // Measure performance
    const startTime = performance.now();
    const result = await searchFunc();
    const endTime = performance.now();

    const timeTaken = (endTime - startTime).toFixed(4);

    // Update results
    results[type].time = parseFloat(timeTaken);
    results[type].steps = result.steps;

    document.getElementById(`${type}Time`).textContent = `${timeTaken} ms`;
    document.getElementById(`${type}Steps`).textContent = result.steps;

    // Visualize
    await visualizeSearch(type, result);

    isRunning = false;
    disableButtons(false);

    updateChart();
}

// Run all algorithms
async function runAllAlgorithms() {
    if (isRunning) return;

    const algorithms = ['linear', 'binary', 'jump', 'interpolation'];

    for (let algo of algorithms) {
        await runAlgorithm(algo);
        await sleep(500);
    }

    updateChart();
}

function disableButtons(disable) {
    const buttons = document.querySelectorAll('.btn-run, #runAll, #generateArray');
    buttons.forEach(btn => {
        btn.disabled = disable;
    });
}

// Chart functionality
let chartCanvas = null;
let chartContext = null;

function clearChart() {
    if (!chartCanvas) {
        chartCanvas = document.getElementById('comparisonChart');
        chartContext = chartCanvas.getContext('2d');
    }
    chartContext.clearRect(0, 0, chartCanvas.width, chartCanvas.height);
}

function updateChart() {
    if (!chartCanvas) {
        chartCanvas = document.getElementById('comparisonChart');
        chartContext = chartCanvas.getContext('2d');
    }

    const canvas = chartCanvas;
    const ctx = chartContext;

    // Set canvas size
    canvas.width = canvas.offsetWidth;
    canvas.height = 300;

    const padding = 60;
    const chartWidth = canvas.width - padding * 2;
    const chartHeight = canvas.height - padding * 2;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Get data
    const algorithms = ['linear', 'binary', 'jump', 'interpolation'];
    const labels = ['Linear', 'Binary', 'Jump', 'Interpolation'];
    const stepsData = algorithms.map(algo => results[algo].steps);
    const hasData = stepsData.some(val => val > 0);

    if (!hasData) {
        ctx.fillStyle = '#666';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Chạy các thuật toán để xem biểu đồ so sánh', canvas.width / 2, canvas.height / 2);
        return;
    }

    const maxSteps = Math.max(...stepsData, 1);
    const barWidth = chartWidth / algorithms.length / 1.5;
    const spacing = chartWidth / algorithms.length;

    // Draw bars
    const colors = ['#667eea', '#28a745', '#ffc107', '#17a2b8'];

    algorithms.forEach((algo, index) => {
        const steps = results[algo].steps;
        const barHeight = (steps / maxSteps) * chartHeight;
        const x = padding + spacing * index + (spacing - barWidth) / 2;
        const y = padding + chartHeight - barHeight;

        // Draw bar
        ctx.fillStyle = colors[index];
        ctx.fillRect(x, y, barWidth, barHeight);

        // Draw value on top of bar
        ctx.fillStyle = '#333';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(steps, x + barWidth / 2, y - 10);

        // Draw label
        ctx.fillStyle = '#666';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        const labelX = x + barWidth / 2;
        const labelY = padding + chartHeight + 20;
        ctx.fillText(labels[index], labelX, labelY);

        // Draw time
        if (results[algo].time > 0) {
            ctx.font = '10px Arial';
            ctx.fillStyle = '#999';
            ctx.fillText(`${results[algo].time.toFixed(2)}ms`, labelX, labelY + 15);
        }
    });

    // Draw axes
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, padding + chartHeight);
    ctx.lineTo(padding + chartWidth, padding + chartHeight);
    ctx.stroke();

    // Draw Y-axis labels
    ctx.fillStyle = '#666';
    ctx.font = '12px Arial';
    ctx.textAlign = 'right';

    for (let i = 0; i <= 5; i++) {
        const value = Math.round((maxSteps / 5) * i);
        const y = padding + chartHeight - (chartHeight / 5) * i;
        ctx.fillText(value, padding - 10, y + 5);

        // Draw grid line
        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(padding + chartWidth, y);
        ctx.stroke();
    }

    // Draw title
    ctx.fillStyle = '#667eea';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Số Bước So Sánh', canvas.width / 2, 25);
}

// Resize chart on window resize
window.addEventListener('resize', () => {
    if (chartCanvas) {
        updateChart();
    }
});
