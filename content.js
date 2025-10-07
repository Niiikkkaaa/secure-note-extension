const button = document.createElement('div');
button.id = 'secure-notes-button';
button.textContent = '+';
document.body.appendChild(button);

button.addEventListener('click', () => {
  const note = prompt('Enter note:');
  if (note) {
    const domain = location.hostname;
    const encoded = btoa(note); 

    chrome.storage.local.get([domain], (result) => {
      const notes = result[domain] || [];
      notes.push({ text: encoded, timestamp: Date.now() });
      chrome.storage.local.set({ [domain]: notes });
    });
  }
});