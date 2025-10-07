document.addEventListener('DOMContentLoaded', async () => {
  const domainEl = document.getElementById('domain');
  const notesList = document.getElementById('notes-list');
  const addBtn = document.getElementById('add-note');

  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const domain = new URL(tab.url).hostname;
  domainEl.textContent = domain;

  function renderNotes(notes) {
    notesList.innerHTML = '';
    if (notes.length === 0) {
      notesList.innerHTML = '<p>There is no notes yet</p>';
      return;
    }

    notes.forEach((note, index) => {
      const div = document.createElement('div');
      div.className = 'note';

      const text = document.createElement('div');
      text.className = 'note-text'; 
      text.textContent = decode(note.text); 

      const del = document.createElement('button');
      del.className = 'delete-btn';
      del.textContent = '×';
      del.addEventListener('click', () => {
        notes.splice(index, 1);
        chrome.storage.local.set({ [domain]: notes }, () => renderNotes(notes));
      });

      div.appendChild(text);
      div.appendChild(del);
      notesList.appendChild(div);
    });
  }

  chrome.storage.local.get([domain], (result) => {
    renderNotes(result[domain] || []);
  });

  addBtn.addEventListener('click', () => {
    const note = prompt('Enter note:');
    if (note) {
      chrome.storage.local.get([domain], (result) => {
        const notes = result[domain] || [];
        notes.push({ text: encode(note), timestamp: Date.now() });
        chrome.storage.local.set({ [domain]: notes }, () => renderNotes(notes));
      });
    }
  });
});

const exportBtn = document.getElementById('export-notes');

exportBtn.addEventListener('click', async () => {
  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const domain = new URL(tab.url).hostname;

  chrome.storage.local.get([domain], (result) => {
    const notes = result[domain] || [];
    const dataStr = JSON.stringify(notes, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `${domain}-notes.json`;
    a.click();
    URL.revokeObjectURL(url);
  });
});