// <mcq answer="B" topic="Coterminal angles"> multiple-choice question.
//
//   <mcq answer="B" topic="...">
//     <mcq-q>question (KaTeX ok)</mcq-q>
//     <mcq-choice>A text</mcq-choice> ... (2 to 5 of them, lettered A, B, C, ...)
//     <mcq-why>worked solution (KaTeX ok), shown once the question is answered or revealed</mcq-why>
//   </mcq>
//
// Instructor-run, like every other tag here: the class votes (hands, whiteboards), the instructor clicks the
// choice they picked. A wrong click marks that choice red and leaves the rest open (so the tempting trap is
// visible and the class can try again); the right click marks it green and shows the worked solution.
// "Show answer" does the same without a vote, and becomes "Hide answer", which resets the question. No scores or teams (removed on request, 2026-11-30).
//
// Built on DOMContentLoaded (like reveal.js) so KaTeX's later `load`-time render pass still finds the math text.

function buildMcq(el, id) {
  const correct = (el.getAttribute('answer') || '').trim().toUpperCase();
  const topic = el.getAttribute('topic') || '';
  const q = el.querySelector(':scope > mcq-q');
  const why = el.querySelector(':scope > mcq-why');
  const choices = Array.from(el.querySelectorAll(':scope > mcq-choice'));
  const letters = choices.map((_, i) => String.fromCharCode(65 + i));
  if (!letters.includes(correct)) console.error('<mcq> ' + id + ': answer="' + correct + '" is not one of ' + letters.join(', '));

  const head = document.createElement('div');
  head.className = 'mcq-head';
  head.innerHTML = '<span class="mcq-badge"></span><span class="mcq-topic"></span>';
  head.querySelector('.mcq-badge').textContent = 'Q' + (id + 1);
  head.querySelector('.mcq-topic').textContent = topic;

  const grid = document.createElement('div');
  grid.className = 'mcq-choices';
  const buttons = choices.map((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mcq-choice';
    const tag = document.createElement('span'); tag.className = 'mcq-letter'; tag.textContent = letters[i];
    const body = document.createElement('span'); body.className = 'mcq-choice-body';
    while (c.firstChild) body.appendChild(c.firstChild);
    b.append(tag, body);
    grid.appendChild(b);
    return b;
  });

  const foot = document.createElement('div');
  foot.className = 'mcq-foot';
  const showBtn = document.createElement('button');
  showBtn.type = 'button'; showBtn.className = 'mcq-show'; showBtn.textContent = 'Show answer';
  foot.appendChild(showBtn);

  if (why) { why.classList.add('mcq-why'); why.hidden = true; }

  let done = false;
  const finish = () => {
    done = true;
    buttons.forEach((b, i) => {
      b.disabled = true;
      b.classList.toggle('is-correct', letters[i] === correct);
    });
    showBtn.textContent = 'Hide answer';
    if (why) why.hidden = false;
    el.classList.add('is-done');
  };
  // Hide answer puts the question back to its unanswered state (wrong marks cleared) so it can be replayed.
  const reset = () => {
    done = false;
    buttons.forEach(b => { b.disabled = false; b.classList.remove('is-correct', 'is-wrong'); });
    showBtn.textContent = 'Show answer';
    if (why) why.hidden = true;
    el.classList.remove('is-done');
  };
  buttons.forEach((b, i) => b.addEventListener('click', () => {
    if (done) return;
    if (letters[i] === correct) finish();
    else { b.disabled = true; b.classList.add('is-wrong'); }
  }));
  showBtn.addEventListener('click', () => (done ? reset() : finish()));

  el.textContent = '';
  const frag = [head];
  if (q) { q.classList.add('mcq-q'); frag.push(q); }
  frag.push(grid, foot);
  if (why) frag.push(why);
  frag.forEach(n => el.appendChild(n));
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('mcq').forEach((el, i) => buildMcq(el, i));
});
