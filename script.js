let display = document.getElementById('display');
let history = document.getElementById('history');
let historyListModal = document.getElementById('historyListModal');
let memoryDisplay = document.getElementById('memoryDisplay');

let currentInput = '';
let previousInput = '';
let operator = null;
let shouldResetDisplay = false;
let memoryValue = 0;
let calculationHistory = JSON.parse(localStorage.getItem('calcHistory')) || [];
let isMinimized = false;
let isScientific = false;

// Sound effects toggle
const enableSounds = true;

// Conversion factors
const conversionFactors = {
    length: {
        'km': 1000,
        'm': 1,
        'cm': 0.01,
        'mm': 0.001,
        'mile': 1609.34,
        'yard': 0.9144,
        'foot': 0.3048,
        'inch': 0.0254
    },
    weight: {
        'kg': 1,
        'g': 0.001,
        'lb': 0.453592,
        'oz': 0.0283495
    },
    temperature: null,
    volume: {
        'L': 1,
        'ml': 0.001,
        'gal': 3.78541,
        'pt': 0.473176
    }
};

function playSound(type = 'click') {
    if (!enableSounds) return;
    
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    if (type === 'click') {
        oscillator.frequency.value = 800;
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    } else if (type === 'success') {
        oscillator.frequency.value = 1200;
        gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.15);
    }
}

function appendNumber(num) {
    playSound('click');
    
    if (shouldResetDisplay) {
        currentInput = num;
        shouldResetDisplay = false;
    } else {
        if (currentInput === '0' && num !== '.') {
            currentInput = num;
        } else if (num === '.' && currentInput.includes('.')) {
            return;
        } else {
            currentInput += num;
        }
    }
    updateDisplay();
}

function appendOperator(op) {
    playSound('click');
    
    if (currentInput === '' && previousInput === '') return;

    if (currentInput === '' && operator) {
        operator = op;
        updateHistoryDisplay();
        return;
    }

    if (previousInput && currentInput && operator) {
        calculate();
    } else if (currentInput) {
        previousInput = currentInput;
        currentInput = '';
    }

    operator = op;
    shouldResetDisplay = true;
    updateHistoryDisplay();
}

function calculate() {
    if (!operator || currentInput === '' || previousInput === '') return;

    playSound('success');
    
    let result;
    const prev = parseFloat(previousInput);
    const current = parseFloat(currentInput);

    switch (operator) {
        case '+':
            result = prev + current;
            break;
        case '-':
            result = prev - current;
            break;
        case '*':
            result = prev * current;
            break;
        case '/':
            result = current !== 0 ? prev / current : 'Error';
            break;
        case '^':
            result = Math.pow(prev, current);
            break;
        default:
            return;
    }

    if (result !== 'Error') {
        result = Math.round(result * 100000000) / 100000000;
    }

    // Save to history
    const operatorSymbol = operator === '*' ? '×' : operator === '/' ? '÷' : operator === '^' ? '^' : operator;
    const calculation = `${previousInput} ${operatorSymbol} ${currentInput} = ${result}`;
    addToHistory(calculation, result);

    currentInput = result.toString();
    previousInput = '';
    operator = null;
    shouldResetDisplay = true;
    updateDisplay();
    history.textContent = '';
}

function clearDisplay() {
    playSound('click');
    currentInput = '';
    previousInput = '';
    operator = null;
    shouldResetDisplay = false;
    updateDisplay();
    history.textContent = '';
}

function deleteLast() {
    if (shouldResetDisplay) return;
    playSound('click');
    currentInput = currentInput.toString().slice(0, -1);
    updateDisplay();
}

function updateDisplay() {
    display.value = currentInput || '0';
    display.style.animation = 'none';
    setTimeout(() => {
        display.style.animation = 'slideIn 0.2s ease';
    }, 10);
}

function updateHistoryDisplay() {
    if (previousInput && operator) {
        const opSymbol = operator === '*' ? '×' : operator === '/' ? '÷' : operator === '^' ? '^' : operator;
        history.textContent = `${previousInput} ${opSymbol}`;
    } else {
        history.textContent = '';
    }
}

// Memory Functions
function memoryAdd() {
    playSound('click');
    memoryValue += parseFloat(currentInput) || 0;
    updateMemoryDisplay();
}

function memorySub() {
    playSound('click');
    memoryValue -= parseFloat(currentInput) || 0;
    updateMemoryDisplay();
}

function memoryRecall() {
    playSound('click');
    currentInput = memoryValue.toString();
    shouldResetDisplay = true;
    updateDisplay();
}

function memoryClear() {
    playSound('click');
    memoryValue = 0;
    updateMemoryDisplay();
}

function updateMemoryDisplay() {
    if (memoryValue !== 0) {
        memoryDisplay.textContent = `M: ${memoryValue.toFixed(2)}`;
        memoryDisplay.style.animation = 'slideIn 0.3s ease';
    } else {
        memoryDisplay.textContent = '';
    }
}

// History Management
function addToHistory(calculation, result) {
    const historyItem = {
        calculation: calculation,
        result: result,
        timestamp: new Date().toLocaleTimeString()
    };
    calculationHistory.push(historyItem);
    localStorage.setItem('calcHistory', JSON.stringify(calculationHistory));
    renderHistory();
}

function renderHistory() {
    historyListModal.innerHTML = '';
    calculationHistory.forEach((item, index) => {
        // Modal history
        const modalDiv = document.createElement('div');
        modalDiv.className = 'history-item-modal';
        modalDiv.innerHTML = `<strong>${item.calculation}</strong><small>${item.timestamp}</small>`;
        modalDiv.onclick = () => {
            currentInput = item.result.toString();
            shouldResetDisplay = true;
            updateDisplay();
            playSound('click');
            toggleHistoryModal();
        };
        historyListModal.appendChild(modalDiv);
    });
}

function clearHistory() {
    if (confirm('Clear all history?')) {
        calculationHistory = [];
        localStorage.removeItem('calcHistory');
        playSound('click');
    }
}

// Dark Mode Toggle
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
    playSound('click');
}

// Initialize theme from localStorage
function initTheme() {
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
    }
}

// Keyboard support
document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') appendNumber(e.key);
    if (e.key === '.') appendNumber('.');
    if (e.key === '+' || e.key === '-') appendOperator(e.key);
    if (e.key === '*') {
        e.preventDefault();
        appendOperator('*');
    }
    if (e.key === '/') {
        e.preventDefault();
        appendOperator('/');
    }
    if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        calculate();
    }
    if (e.key === 'Backspace') {
        e.preventDefault();
        deleteLast();
    }
    if (e.key === 'Escape') {
        e.preventDefault();
        clearDisplay();
    }
});

// Mouse ripple effect
document.addEventListener('mousedown', (e) => {
    if (e.target.classList.contains('btn') || e.target.classList.contains('mem-btn')) {
        const ripple = document.createElement('span');
        const rect = e.target.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        ripple.style.width = ripple.style.height = '20px';
        ripple.style.left = x - 10 + 'px';
        ripple.style.top = y - 10 + 'px';
        ripple.style.position = 'absolute';
        ripple.style.borderRadius = '50%';
        ripple.style.backgroundColor = 'rgba(255, 255, 255, 0.5)';
        ripple.style.pointerEvents = 'none';
        ripple.style.animation = 'ripple 0.6s ease-out';
        
        e.target.style.position = 'relative';
        e.target.style.overflow = 'hidden';
        e.target.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    }
});

// Initialize on page load
window.addEventListener('load', () => {
    initTheme();
    renderHistory();
    updateDisplay();
    updateMemoryDisplay();
    initializeConverter();
});

// Modal Functions
function toggleHistoryModal() {
    const modal = document.getElementById('historyModal');
    modal.classList.toggle('show');
    if (modal.classList.contains('show')) {
        renderHistory();
    }
    playSound('click');
}

function toggleConverter() {
    const modal = document.getElementById('converterModal');
    modal.classList.toggle('show');
    playSound('click');
}

function toggleMinimize() {
    const calculator = document.querySelector('.calculator');
    calculator.classList.toggle('minimized');
    isMinimized = !isMinimized;
    playSound('click');
}

// Scientific Calculator Functions
function toggleScientific() {
    isScientific = !isScientific;
    const scientificButtons = document.getElementById('scientificButtons');
    const normalButtons = document.getElementById('normalButtons');
    const header = document.querySelector('.header-btn[title="Scientific Mode"]');
    
    if (isScientific) {
        scientificButtons.style.display = 'grid';
        normalButtons.style.display = 'none';
        header.style.background = 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';
    } else {
        scientificButtons.style.display = 'none';
        normalButtons.style.display = 'grid';
        header.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    }
    
    playSound('click');
}

function scientificFunction(func) {
    playSound('click');
    const num = parseFloat(currentInput) || 0;
    let result;
    
    switch(func) {
        case 'sin':
            result = Math.sin(num * Math.PI / 180);
            break;
        case 'cos':
            result = Math.cos(num * Math.PI / 180);
            break;
        case 'tan':
            result = Math.tan(num * Math.PI / 180);
            break;
        case 'sqrt':
            result = Math.sqrt(num);
            break;
        case 'log':
            result = Math.log10(num);
            break;
        case 'ln':
            result = Math.log(num);
            break;
        case 'exp':
            result = Math.exp(num);
            break;
        case 'factorial':
            result = factorial(Math.floor(num));
            break;
        case 'reciprocal':
            result = num !== 0 ? 1 / num : 'Error';
            break;
        default:
            return;
    }
    
    currentInput = result.toString();
    shouldResetDisplay = true;
    updateDisplay();
}

function factorial(n) {
    if (n < 0) return 'Error';
    if (n === 0 || n === 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) {
        result *= i;
    }
    return result;
}

// Unit Converter Functions
function initializeConverter() {
    updateConverterType();
}

function updateConverterType() {
    const converterType = document.getElementById('converterType').value;
    const unitFrom = document.getElementById('unitFrom');
    const unitTo = document.getElementById('unitTo');
    
    unitFrom.innerHTML = '';
    unitTo.innerHTML = '';
    
    let units = [];
    if (converterType === 'length') {
        units = ['km', 'm', 'cm', 'mm', 'mile', 'yard', 'foot', 'inch'];
    } else if (converterType === 'weight') {
        units = ['kg', 'g', 'lb', 'oz'];
    } else if (converterType === 'temperature') {
        units = ['°C', '°F', 'K'];
    } else if (converterType === 'volume') {
        units = ['L', 'ml', 'gal', 'pt'];
    }
    
    units.forEach((unit, index) => {
        const option1 = document.createElement('option');
        option1.value = unit;
        option1.textContent = unit;
        if (index === 0) option1.selected = true;
        unitFrom.appendChild(option1);
        
        const option2 = document.createElement('option');
        option2.value = unit;
        option2.textContent = unit;
        if (index === 1) option2.selected = true;
        unitTo.appendChild(option2);
    });
    
    document.getElementById('converterFrom').value = '';
    document.getElementById('converterTo').value = '';
}

function convertUnit() {
    const converterType = document.getElementById('converterType').value;
    const fromValue = parseFloat(document.getElementById('converterFrom').value);
    const fromUnit = document.getElementById('unitFrom').value;
    const toUnit = document.getElementById('unitTo').value;
    const resultField = document.getElementById('converterTo');
    
    if (isNaN(fromValue) || fromValue === '') {
        resultField.value = '';
        return;
    }
    
    let result;
    
    if (converterType === 'temperature') {
        result = convertTemperature(fromValue, fromUnit, toUnit);
    } else {
        const factors = conversionFactors[converterType];
        const baseValue = fromValue * factors[fromUnit];
        result = baseValue / factors[toUnit];
    }
    
    resultField.value = result.toFixed(6).replace(/\.?0+$/, '');
}

function convertTemperature(value, fromUnit, toUnit) {
    let celsius;
    
    // Convert to Celsius first
    if (fromUnit === '°C') {
        celsius = value;
    } else if (fromUnit === '°F') {
        celsius = (value - 32) * 5/9;
    } else if (fromUnit === 'K') {
        celsius = value - 273.15;
    }
    
    // Convert from Celsius to target unit
    if (toUnit === '°C') {
        return celsius;
    } else if (toUnit === '°F') {
        return celsius * 9/5 + 32;
    } else if (toUnit === 'K') {
        return celsius + 273.15;
    }
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    const historyModal = document.getElementById('historyModal');
    const converterModal = document.getElementById('converterModal');
    
    if (e.target === historyModal) {
        historyModal.classList.remove('show');
    }
    if (e.target === converterModal) {
        converterModal.classList.remove('show');
    }
});
