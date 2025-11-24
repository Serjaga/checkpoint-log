/**
 * Checkpoint Log - Visitor Registration System
 * Version: 1.0.0
 * Author: Serjaga
 * Author URI: https://serjaga.github.io
 * License: Envato Regular License / Extended License
 * Copyright 2025
 */
// assets/js/main.js
let shifts = [];
let visitors = [];
let currentShift = null;
let currentShiftKey = null;
let currentViewShift = 'day';
let shiftsVisible = true;
let searchDate = '';

// DOM Elements (см. index.html)

// === УТИЛИТЫ ===
function capitalizeWords(str) {
  if (!str) return '';
  return str.trim().replace(/\s+/g, ' ')
    .split(' ')
    .map(word => word ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : '')
    .join(' ');
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function parseDateInput(str) {
  if (!str) return null;
  str = str.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  if (/^\d{1,2}\.\d{1,2}\.\d{4}$/.test(str)) {
    const [dd, mm, yyyy] = str.split('.');
    return `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`;
  }
  return null;
}

function formatDate(ds) {
  const [y, m, d] = ds.split('-');
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function getShiftKey(d, t) {
  return `${d}|||${t}`;
}

function getCurrentTime() {
  return new Date().toTimeString().slice(0, 5);
}

function minutesBetween(arrival, departure) {
  if (!arrival || !departure) return 0;
  const [ah, am] = arrival.split(':').map(Number);
  const [dh, dm] = departure.split(':').map(Number);
  let total = (dh * 60 + dm) - (ah * 60 + am);
  if (total < 0) total += 24 * 60;
  return total;
}

function formatTime(minutes) {
  if (minutes === 0) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

function formatTimeExport(minutes) {
  if (minutes === 0) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}:${m.toString().padStart(2, '0')}`;
}

function updateCurrentDate() {
  const now = new Date();
  const opts = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
  document.getElementById('currentDate').textContent = now.toLocaleDateString('en-US', opts);
}

function updateCurrentShiftHint() {
  document.getElementById('currentShiftHintText').textContent = `Mode: ${currentViewShift === 'day' ? 'Day' : 'Night'} shift`;
}

// === ВАЛИДАЦИЯ ===
const visitorIIN = document.getElementById('visitorIIN');
const visitorFIO = document.getElementById('visitorFIO');

visitorIIN.addEventListener('input', function (e) {
  this.value = this.value.replace(/\D/g, '').slice(0, 12);
});

visitorFIO.addEventListener('blur', function () {
  this.value = capitalizeWords(this.value);
});

function toggleActionButtons() {
  const fio = visitorFIO.value.trim();
  const iin = visitorIIN.value.trim();
  const valid = fio.length > 0 && iin.length === 12 && /^\d{12}$/.test(iin);
  document.getElementById('visitorActionButtons').style.display = valid ? 'flex' : 'none';
}

visitorFIO.addEventListener('input', toggleActionButtons);
visitorIIN.addEventListener('input', toggleActionButtons);

// === УПРАВЛЕНИЕ СМЕНАМИ ===
function setViewShift(type) {
  currentViewShift = type;
  document.getElementById('selectDay').classList.toggle('active-shift', type === 'day');
  document.getElementById('selectNight').classList.toggle('active-shift', type === 'night');
  updateCurrentShiftHint();
  searchDate = '';
  renderShifts();
  if (currentShift && currentShift.shift !== type) resetActiveShift();
}

function deleteShift(d, t) {
  if (!confirm('Delete shift? All visitors will be removed.')) return;
  const k = getShiftKey(d, t);
  shifts = shifts.filter(s => getShiftKey(s.date, s.shift) !== k);
  visitors = visitors.filter(v => getShiftKey(v.date, v.shift) !== k);
  saveShifts();
  saveVisitors();
  if (currentShiftKey === k) resetActiveShift();
  renderShifts();
  renderVisitors();
}

function renderShifts() {
  let list = shifts.filter(s => s.shift === currentViewShift);
  if (searchDate) {
    list = list.filter(s => s.date === searchDate);
  }
  const shiftsList = document.getElementById('shiftsList');
  if (!list.length) {
    shiftsList.innerHTML = '<li class="no-shifts">No shifts found</li>';
    return;
  }
  list.sort((a, b) => b.date.localeCompare(a.date));
  shiftsList.innerHTML = list.map(s => {
    const k = getShiftKey(s.date, s.shift);
    const isActive = currentShiftKey === k;
    const count = visitors.filter(v => v.date === s.date && v.shift === s.shift).length;
    const typeText = s.shift === 'day' ? 'Day' : 'Night';
    return `
      <li class="shift-item ${isActive ? 'active' : ''}" onclick="toggleShift('${s.date}', '${s.shift}')">
        <div class="shift-date">${formatDate(s.date)}</div>
        <div>
          <span class="shift-type-text">${typeText}</span>
          <span class="shift-count">${count} pers.</span>
        </div>
        <button class="btn-delete" onclick="event.stopPropagation(); deleteShift('${s.date}', '${s.shift}')" title="Delete shift" aria-label="Delete shift">✖</button>
      </li>`;
  }).join('');
}

function toggleShift(d, t) {
  const k = getShiftKey(d, t);
  if (currentShiftKey === k) {
    resetActiveShift();
  } else {
    activateShift(d, t);
  }
}

function activateShift(d, t) {
  currentShift = { date: d, shift: t };
  currentShiftKey = getShiftKey(d, t);
  document.getElementById('activeShiftText').textContent = `${formatDate(d)} — ${t === 'day' ? 'Day' : 'Night'}`;
  document.getElementById('activeShiftInfo').style.display = 'block';
  document.getElementById('employeesSection').classList.add('active');
  renderShifts();
  renderVisitors();
  document.getElementById('searchVisitor').value = '';
}

function resetActiveShift() {
  currentShift = null;
  currentShiftKey = null;
  document.getElementById('activeShiftInfo').style.display = 'none';
  document.getElementById('employeesSection').classList.remove('active');
  document.getElementById('visitorActionButtons').style.display = 'none';
  visitorFIO.value = '';
  visitorIIN.value = '';
  renderVisitors();
}

// === УПРАВЛЕНИЕ ПОСЕТИТЕЛЯМИ ===
function addVisitor() {
  if (!currentShift) return;
  let fio = visitorFIO.value.trim();
  const iin = visitorIIN.value.trim();
  if (!fio) { alert('Enter visitor name'); return; }
  if (!iin || iin.length !== 12 || !/^\d{12}$/.test(iin)) { alert('IIN must contain exactly 12 digits'); return; }
  fio = capitalizeWords(fio);
  const visitor = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    fio,
    iin,
    date: currentShift.date,
    shift: currentShift.shift,
    arrival: getCurrentTime(),
    departure: null,
    manualDeparture: false
  };
  visitors.push(visitor);
  saveVisitors();
  renderVisitors();
  renderShifts();
  visitorFIO.value = '';
  visitorIIN.value = '';
  document.getElementById('visitorActionButtons').style.display = 'none';
  visitorFIO.focus();
}

function addDeparted() {
  if (!currentShift) return;
  let fio = visitorFIO.value.trim();
  const iin = visitorIIN.value.trim();
  if (!fio) { alert('Enter name'); return; }
  if (!iin || iin.length !== 12 || !/^\d{12}$/.test(iin)) { alert('IIN must contain exactly 12 digits'); return; }
  const visitor = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    fio: capitalizeWords(fio),
    iin,
    date: currentShift.date,
    shift: currentShift.shift,
    arrival: null,
    departure: getCurrentTime(),
    manualDeparture: true
  };
  visitors.push(visitor);
  saveVisitors();
  renderVisitors();
  renderShifts();
  visitorFIO.value = '';
  visitorIIN.value = '';
  document.getElementById('visitorActionButtons').style.display = 'none';
  visitorFIO.focus();
}

function markDeparture(id) {
  const visitor = visitors.find(v => v.id === id);
  if (!visitor || visitor.departure) return;
  visitor.departure = getCurrentTime();
  saveVisitors();
  renderVisitors();
}

function makeEditable(element, visitorId, field, format = null) {
  const visitorIndex = visitors.findIndex(v => v.id === visitorId);
  if (visitorIndex === -1) return;
  const visitor = visitors[visitorIndex];
  const currentValue = visitor[field] || '';
  const input = document.createElement('input');
  input.type = format === 'time' ? 'time' : 'text';
  input.value = format === 'time' && currentValue ? currentValue : currentValue;
  input.className = 'visitor-name editing';
  input.style.width = 'auto';
  input.style.minWidth = '80px';
  input.style.fontSize = 'inherit';
  input.style.padding = '2px 6px';
  const parent = element.parentNode;
  parent.replaceChild(input, element);
  input.focus();
  input.select();
  const finishEdit = () => {
    let newValue = input.value.trim();
    let shouldDelete = false;
    if (format === 'time') {
      if (newValue === '' || !/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(newValue)) {
        newValue = null;
      }
      visitor[field] = newValue;
    } else if (field === 'iin') {
      newValue = newValue.replace(/\D/g, '').slice(0, 12);
      visitor.iin = newValue;
    } else if (field === 'fio') {
      if (newValue === '') shouldDelete = true;
      else visitor.fio = capitalizeWords(newValue);
    }
    if (shouldDelete) {
      visitors.splice(visitorIndex, 1);
    }
    saveVisitors();
    renderVisitors();
  };
  input.addEventListener('blur', finishEdit);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      finishEdit();
    } else if (e.key === 'Escape') {
      renderVisitors();
    }
  });
}

function toggleVisitorCard(event) {
  if (!currentShift) return;
  const li = event.currentTarget;
  const visitorId = parseInt(li.dataset.id, 10);
  const visitor = visitors.find(v => v.id === visitorId);
  if (!visitor || visitor.departure || visitor.manualDeparture) return;
  const wasOpened = li.classList.contains('opened');
  document.querySelectorAll('.visitor-item.opened').forEach(el => {
    el.classList.remove('opened');
    const btn = el.querySelector('.btn-departure');
    if (btn && !btn.classList.contains('done')) btn.style.display = 'none';
  });
  if (!wasOpened) {
    li.classList.add('opened');
    const btn = li.querySelector('.btn-departure');
    if (btn) btn.style.display = 'inline-block';
  }
}

function renderVisitors() {
  const visitorList = document.getElementById('visitorList');
  if (!currentShift) {
    visitorList.innerHTML = '<li class="no-visitors">Select a shift</li>';
    return;
  }
  let list = visitors.filter(v => v.date === currentShift.date && v.shift === currentShift.shift);
  const query = document.getElementById('searchVisitor').value.trim().toLowerCase();
  if (query) {
    list = list.filter(v => v.fio.toLowerCase().includes(query) || v.iin.includes(query));
  }
  if (!list.length) {
    const msg = query ? 'Not found' : 'No visitors added';
    visitorList.innerHTML = `<li class="no-visitors">${msg}</li>`;
    return;
  }
  list.sort((a, b) => {
    if (!a.departure && b.departure) return -1;
    if (a.departure && !b.departure) return 1;
    return 0;
  });
  visitorList.innerHTML = list.map((v, i) => {
    const isDone = !!v.departure || v.manualDeparture;
    const timeOnSite = v.arrival && v.departure ? formatTime(minutesBetween(v.arrival, v.departure)) : '';
    return `
      <li class="visitor-item${isDone ? ' visitor-departed' : ''}" data-id="${v.id}">
        <div class="visitor-header">
          <div>
            <div class="visitor-name">${i + 1}. ${capitalizeWords(v.fio)}</div>
            <div class="visitor-iin">IIN: <span>${v.iin || '—'}</span></div>
            <div class="visitor-times">
              Arrived: <span data-field="arrival">${v.arrival || '—'}</span> |
              Departed: <span data-field="departure">${v.departure || '—'}</span>
              ${timeOnSite ? ` | On site: ${timeOnSite}` : ''}
            </div>
          </div>
          <button class="btn btn-departure ${isDone ? 'done' : ''}"
              ${!isDone ? `onclick="markDeparture(${v.id})"` : 'disabled'} aria-label="${isDone ? 'Departed' : 'Mark visitor departure'}">
            ${isDone ? `Departed${v.departure ? ' at ' + v.departure : ''}` : 'Mark Departure'}
          </button>
        </div>
      </li>`;
  }).join('');
}

// === ЭКСПОРТ / ИМПОРТ ===
function toggleExportPanel() {
  const panel = document.getElementById('exportPanel');
  const visible = panel.style.display === 'block';
  panel.style.display = visible ? 'none' : 'block';
  if (!visible) {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 7);
    document.getElementById('exportStart').value = start.toISOString().split('T')[0];
    document.getElementById('exportEnd').value = end.toISOString().split('T')[0];
  }
}

function exportToExcel() {
  const s = document.getElementById('exportStart').value;
  const e = document.getElementById('exportEnd').value;
  if (!s || !e || s > e) {
    alert('Check dates');
    return;
  }
  const filteredShifts = shifts.filter(x => x.date >= s && x.date <= e);
  const filteredVisitors = visitors.filter(x => x.date >= s && x.date <= e);
  const rows = [['Date', 'Shift', 'Full Name', 'IIN', 'Arrived', 'Departed', 'Time on Site']];
  filteredShifts.forEach(shift => {
    const vs = filteredVisitors.filter(v => v.date === shift.date && v.shift === shift.shift);
    if (vs.length === 0) {
      rows.push([shift.date, shift.shift === 'day' ? 'Day' : 'Night', '', '', '', '', '']);
    } else {
      vs.forEach((v, i) => {
        const mins = minutesBetween(v.arrival, v.departure);
        rows.push([
          i === 0 ? shift.date : '',
          i === 0 ? (shift.shift === 'day' ? 'Day' : 'Night') : '',
          capitalizeWords(v.fio),
          v.iin,
          v.arrival || '—',
          v.departure || '',
          formatTimeExport(mins)
        ]);
      });
    }
  });
  const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Checkpoint_Log_${s}_to_${e}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  document.getElementById('exportPanel').style.display = 'none';
}

function toggleImportPanel() {
  const panel = document.getElementById('importPanel');
  const visible = panel.style.display === 'block';
  panel.style.display = visible ? 'none' : 'block';
  if (visible) document.getElementById('csvFile').value = '';
}

function parseCSV(text) {
  const lines = text.split(/\r\n|\n|\r/);
  return lines.map(line => {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim().replace(/^"(.*)"$/, '$1'));
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim().replace(/^"(.*)"$/, '$1'));
    return result;
  });
}

function importFromCSV() {
  const file = document.getElementById('csvFile').files[0];
  if (!file) return alert('Select CSV file');
  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const lines = parseCSV(e.target.result);
      if (lines.length < 2) throw new Error('Empty file');
      const headers = lines[0];
      const idx = {
        date: headers.indexOf('Date'),
        shift: headers.indexOf('Shift'),
        fio: headers.indexOf('Full Name'),
        iin: headers.indexOf('IIN'),
        arrival: headers.indexOf('Arrived'),
        departure: headers.indexOf('Departed')
      };
      if (Object.values(idx).some(i => i === -1)) throw new Error('Invalid columns');
      let imported = 0;
      for (let i = 1; i < lines.length; i++) {
        const row = lines[i];
        if (row.length < 4) continue;
        const rawDate = row[idx.date];
        const date = parseDateInput(rawDate);
        if (!date) continue;
        const shift = row[idx.shift].toLowerCase().includes('night') ? 'night' : 'day';
        const iin = (row[idx.iin] || '').replace(/\D/g, '');
        if (iin.length !== 12) continue;
        const visitor = {
          id: Date.now() + i,
          fio: capitalizeWords(row[idx.fio] || ''),
          iin,
          date,
          shift,
          arrival: row[idx.arrival] && /^\d{2}:\d{2}$/.test(row[idx.arrival]) ? row[idx.arrival] : null,
          departure: row[idx.departure] && /^\d{2}:\d{2}$/.test(row[idx.departure]) ? row[idx.departure] : null,
          manualDeparture: false
        };
        if (!visitor.fio) continue;
        visitors.push(visitor);
        if (!shifts.some(s => s.date === date && s.shift === shift)) {
          shifts.push({ date, shift });
        }
        imported++;
      }
      saveShifts();
      saveVisitors();
      renderShifts();
      if (currentShift) renderVisitors();
      alert(`Successfully imported ${imported} records`);
      document.getElementById('importPanel').style.display = 'none';
      document.getElementById('csvFile').value = '';
    } catch (err) {
      alert('Import error: ' + err.message);
    }
  };
  reader.readAsText(file, 'utf-8');
}

// === ХРАНЕНИЕ ===
function saveShifts() { localStorage.setItem('shifts', JSON.stringify(shifts)); }
function saveVisitors() { localStorage.setItem('visitors', JSON.stringify(visitors.map(v => ({ ...v, fio: capitalizeWords(v.fio) })))); }
function loadShifts() { const s = localStorage.getItem('shifts'); if (s) shifts = JSON.parse(s); }
function loadVisitors() {
  const v = localStorage.getItem('visitors');
  if (v) {
    visitors = JSON.parse(v);
    visitors.forEach(v => v.fio = capitalizeWords(v.fio));
  }
}

// === ИНИЦИАЛИЗАЦИЯ ===
document.addEventListener('DOMContentLoaded', () => {
  updateCurrentDate();
  updateCurrentShiftHint();
  loadShifts();
  loadVisitors();
  setViewShift('day');
  renderShifts();

  // Привязка событий
  document.getElementById('selectDay').addEventListener('click', () => setViewShift('day'));
  document.getElementById('selectNight').addEventListener('click', () => setViewShift('night'));
  document.getElementById('addShiftBtn').addEventListener('click', () => {
    document.getElementById('addShiftPanel').classList.add('active');
    document.getElementById('newShiftDate').value = todayKey();
    document.getElementById('newShiftDate').focus();
  });
  document.getElementById('cancelAddShift').addEventListener('click', () => document.getElementById('addShiftPanel').classList.remove('active'));
  document.getElementById('confirmAddShift').addEventListener('click', () => {
    const date = document.getElementById('newShiftDate').value;
    if (!date) return alert('Select date');
    const key = getShiftKey(date, currentViewShift);
    if (shifts.some(s => getShiftKey(s.date, s.shift) === key)) {
      return alert('Shift already exists');
    }
    shifts.push({ date, shift: currentViewShift });
    saveShifts();
    renderShifts();
    document.getElementById('addShiftPanel').classList.remove('active');
    activateShift(date, currentViewShift);
  });
  document.getElementById('searchShiftDate').addEventListener('input', () => {
    searchDate = document.getElementById('searchShiftDate').value;
    renderShifts();
  });
  document.getElementById('exportBtn').addEventListener('click', toggleExportPanel);
  document.getElementById('confirmExport').addEventListener('click', exportToExcel);
  document.getElementById('importBtn').addEventListener('click', toggleImportPanel);
  document.getElementById('confirmImport').addEventListener('click', importFromCSV);
  document.getElementById('addVisitorBtn').addEventListener('click', addVisitor);
  document.getElementById('addDepartedBtn').addEventListener('click', addDeparted);
  visitorFIO.addEventListener('keydown', e => { if (e.key === 'Enter') addVisitor(); });
  visitorIIN.addEventListener('keydown', e => { if (e.key === 'Enter') addVisitor(); });
  document.getElementById('searchVisitor').addEventListener('input', renderVisitors);
  document.getElementById('currentShiftHint').addEventListener('click', () => {
    shiftsVisible = !shiftsVisible;
    document.getElementById('shiftsSection').classList.toggle('hidden', !shiftsVisible);
    document.getElementById('toggleArrow').textContent = shiftsVisible ? '↑' : '↓';
  });
  document.getElementById('visitorList').addEventListener('click', e => {
    const item = e.target.closest('.visitor-item');
    if (item && !e.target.closest('.btn-departure')) {
      toggleVisitorCard({ currentTarget: item });
    }
  });
  document.getElementById('visitorList').addEventListener('dblclick', e => {
    const target = e.target;
    const item = target.closest('.visitor-item');
    if (!item) return;
    const id = parseInt(item.dataset.id, 10);
    if (target.classList.contains('visitor-name')) {
      makeEditable(target, id, 'fio');
    } else if (target.closest('.visitor-iin')) {
      makeEditable(target.querySelector('span') || target, id, 'iin');
    } else if (target.hasAttribute('data-field')) {
      makeEditable(target, id, target.dataset.field, 'time');
    }
  });

  setInterval(() => {
    updateCurrentDate();
    if (currentShift) renderVisitors();
  }, 60000);

  visitorFIO.focus();
});