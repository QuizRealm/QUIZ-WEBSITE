/* "Suggest a world" box. Saves text only to Firestore; the rules allow adding and nothing else.
   The web API key is the same public one the rest of the site already ships. */
(() => {
const URL_ = 'https://firestore.googleapis.com/v1/projects/thequizrealm-ef52c/databases/(default)/documents/elsewhen_suggestions?key=AIzaSyDqRiQs_ezSxSpaYo0BO8WAcJF9LKvyOwo';
const box = document.createElement('form');
box.className = 'suggest';
box.innerHTML = `<h3>Suggest a world</h3>
<label for="sugText">What if history had gone differently?</label>
<textarea id="sugText" maxlength="300" rows="3" placeholder="What if..."></textarea>
<input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="sug-trap">
<button class="primary" type="submit">Send idea</button>
<p class="sug-note">Your idea is saved so we can read it. Please leave out names and contact details. Not every idea gets built.</p>
<p class="sug-state" role="status"></p>`;
const text = box.querySelector('textarea'), state = box.querySelector('.sug-state'), button = box.querySelector('button');
const last = () => { try { return +localStorage.getItem('elsewhen.suggested') || 0; } catch { return 0; } };
box.addEventListener('submit', async e => {
  e.preventDefault(); e.stopPropagation();
  const idea = text.value.trim();
  if (box.website.value) return;
  if (idea.length < 10) { state.textContent = 'Write a little more, at least 10 characters.'; return; }
  if (Date.now() - last() < 60000) { state.textContent = 'Please wait a minute before sending another.'; return; }
  button.disabled = true; state.textContent = 'Sending...';
  try {
    const r = await fetch(URL_, {method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({fields: {text: {stringValue: idea}, created: {timestampValue: new Date().toISOString()}}})});
    if (!r.ok) throw new Error(r.status);
    text.value = ''; state.textContent = 'Thank you. Your idea has been saved.';
    try { localStorage.setItem('elsewhen.suggested', Date.now()); } catch {}
  } catch { state.textContent = 'That did not send. Please try again later.'; }
  button.disabled = false;
});
/* the home panel is redrawn often, so put the box back under the world list each time */
const place = () => { const list = document.querySelector('.worlds'); if (list && box.previousElementSibling !== list) list.after(box); };
new MutationObserver(place).observe(document.body, {childList: true, subtree: true});
place();
})();
