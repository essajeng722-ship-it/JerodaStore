import { statusEl, messages, FIELD_IDS } from './dom.js';

// Feedback shown to the user: status line, error list, invalid field borders.
let statusTimer;
export function showStatus(text, isError) {
  statusEl.textContent = text;
  statusEl.className = isError ? 'error' : 'success';
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => {
    statusEl.textContent = '';
    statusEl.className = '';
  }, 5000);
}

// Adds the .invalid class (2px solid crimson border) to one input.
function markInvalid(id) {
  const input = document.getElementById(id);
  if (input) input.classList.add('invalid');
}

function clearInvalid() {
  FIELD_IDS.forEach((id) => {
    const input = document.getElementById(id);
    if (input) input.classList.remove('invalid');
  });
}

// `errors` is a list of strings or of { field, message } objects.
export function showErrors(errors) {
  messages.innerHTML = '';
  clearInvalid();
  let firstInvalid = null;

  errors.forEach((error) => {
    const text = typeof error === 'string' ? error : error.message;
    const li = document.createElement('li');
    li.textContent = text;
    messages.appendChild(li);

    if (error.field) {
      markInvalid(error.field);
      if (!firstInvalid) firstInvalid = error.field;
    }
  });

  if (firstInvalid) document.getElementById(firstInvalid).focus();
}

export function clearErrors() {
  messages.innerHTML = '';
  clearInvalid();
}

// Remove the red border from a field as soon as the user edits it.
export function enableLiveInvalidReset() {
  FIELD_IDS.forEach((id) => {
    const input = document.getElementById(id);
    if (!input) return;
    const reset = () => input.classList.remove('invalid');
    input.addEventListener('input', reset);
    input.addEventListener('change', reset);
  });
}
