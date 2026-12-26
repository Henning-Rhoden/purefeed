/* SPDX-License-Identifier: GPL-3.0-only | Copyright (C) 2026 Henning Rhoden */
const $ = (id) => document.getElementById(id);
const t = (key, subs) => self.pfI18n?.t(key, subs) ?? chrome.i18n?.getMessage?.(key, subs) ?? key;

$('open').onclick = () => $('about').showModal();
$('version').textContent = chrome.runtime?.getManifest?.().version ?? $('version').textContent;
const timers = new Map();
// A locally edited field wins over incoming changes until it is committed.
const dirty = new Set();
const reportError = (error) => {
  console.error(error);
  $('storage-error').hidden = false;
};
const persist = async (values) => {
  try {
    await chrome.storage.sync.set(values);
  } catch {
    // Ein zweiter Versuch deckt kurze Schreibpausen von chrome.storage.sync ab.
    await new Promise((done) => setTimeout(done, 1200));
    try {
      await chrome.storage.sync.set(values);
    } catch (error) {
      reportError(error);
    }
  }
};
const flushDirty = () => {
  for (const timer of timers.values()) clearTimeout(timer);
  timers.clear();
  const values = {};
  for (const key of dirty) {
    const radios = document.querySelectorAll(`input[name="${key}"]`);
    if (radios.length) {
      const checked = [...radios].find((radio) => radio.checked);
      if (checked) values[key] = checked.value;
      continue;
    }
    const el = $(key);
    if (!el) continue;
    values[key] = el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value;
  }
  if (Object.keys(values).length) persist(values);
};

function render(s) {
  for (const [key, value] of Object.entries(s)) {
    const radios = document.querySelectorAll(`input[name="${key}"]`);
    if (radios.length) {
      radios.forEach((r) => {
        r.checked = r.value === value;
        r.onchange = () => persist({ [key]: r.value });
      });
      continue;
    }
    const el = $(key);
    if (!el) continue;
    const box = el.type === 'checkbox';
    el[box ? 'checked' : 'value'] = value;
    const show = () => {
      if (!el.dataset.unit) return;
      const out = el.previousElementSibling;
      if (out && out.tagName === 'OUTPUT') out.textContent = el.value + el.dataset.unit;
      document.body.style.setProperty('--v-' + key, el.value);
      el.style.setProperty('--fill', (100 * (el.value - el.min)) / (el.max - el.min) + '%');
    };
    show();
    const save = () => persist({ [key]: box ? el.checked : el.type === 'range' ? +el.value : el.value });
    // Update the preview immediately; only write when interaction pauses.
    el.oninput = () => {
      dirty.add(key);
      show();
      clearTimeout(timers.get(key));
      timers.set(
        key,
        setTimeout(() => {
          timers.delete(key);
          save();
        }, 800)
      );
    };
    el.onchange = () => {
      clearTimeout(timers.get(key));
      timers.delete(key);
      dirty.delete(key);
      save();
    };
    el.onblur = () => {
      if (dirty.has(key)) {
        clearTimeout(timers.get(key));
        timers.delete(key);
        dirty.delete(key);
        save();
      }
    };
  }
}

addEventListener('pagehide', flushDirty);
addEventListener('blur', flushDirty);
addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flushDirty();
});
let stateChanged = false;
const markTouched = () => {
  stateChanged = true;
};
document.addEventListener('input', markTouched, true);
document.addEventListener('change', markTouched, true);
chrome.storage.sync
  .get(DEFAULTS)
  .then((stored) => {
    // A very fast edit or storage event already owns the current state.
    if (!stateChanged) render(stored);
  })
  .catch(reportError);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'sync') return;
  stateChanged = true;
  const updates = {};
  for (const [key, value] of Object.entries(changes)) {
    if (Object.hasOwn(DEFAULTS, key) && !dirty.has(key)) updates[key] = value.newValue ?? DEFAULTS[key];
  }
  render(updates);
});

// zweiter Klick bestätigt, weil auch die Wortliste gelöscht wird
let armed = 0;
$('reset').onclick = async () => {
  const button = $('reset');
  clearTimeout(armed);
  if (!armed) {
    button.textContent = t('resetConfirm');
    button.classList.add('armed');
    armed = setTimeout(() => {
      armed = 0;
      button.textContent = t('reset');
      button.classList.remove('armed');
    }, 3000);
    return;
  }
  armed = 0;
  button.textContent = t('reset');
  button.classList.remove('armed');
  for (const timer of timers.values()) clearTimeout(timer);
  timers.clear();
  dirty.clear();
  stateChanged = true;
  try {
    await chrome.storage.sync.set(DEFAULTS);
    render(DEFAULTS);
  } catch (error) {
    reportError(error);
  }
};

// Sicherung: alle Einstellungen als JSON-Datei sichern und wieder laden.
const backupStatus = $('backup-status');
const setBackupStatus = (text) => {
  backupStatus.textContent = text;
  backupStatus.hidden = !text;
};

$('export').onclick = async () => {
  try {
    const current = await chrome.storage.sync.get(DEFAULTS);
    const blob = new Blob([PF_SETTINGS.serialize(current)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `purefeed-settings-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    setBackupStatus(t('backupExported'));
  } catch (error) {
    console.error(error);
    setBackupStatus(t('backupFailed'));
  }
};

$('import').onclick = () => $('import-file').click();

$('import-file').onchange = async (event) => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    const { values, rejected } = PF_SETTINGS.parse(await file.text(), DEFAULTS);
    if (!Object.keys(values).length) throw new Error('no settings in file');
    await chrome.storage.sync.set(values);
    render(values);
    setBackupStatus(rejected.length ? t('backupPartial', [String(rejected.length)]) : t('backupImported'));
  } catch (error) {
    console.error(error);
    setBackupStatus(t('backupFailed'));
  }
};
