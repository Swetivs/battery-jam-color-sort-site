(() => {
  'use strict';
  const root = document.querySelector('[data-sort-demo]');
  if (!root) return;
  const en = root.dataset.lang === 'en';
  const local = (ro, english) => en ? english : ro;
  // Starting boards from LevelEngine.generate(1..4), bottom cell first.
  const levels = [
    [[2,2,0,0],[0,0,1,1],[1,1,2,2],[],[]],
    [[2,2,3,3],[3,3,0,0],[1,1,2,2],[0,0,1,1],[],[]],
    [[0,0,3,3],[2,2,1,1],[1,1,0,2],[3,3,2,0],[],[]],
    [[4,4,1,1],[1,1,0,4],[0,0,3,3],[3,3,2,2],[2,2,4,0],[],[]]
  ];
  const colors = ['cyan','pink','amber','violet','green'];
  const names = en ? colors : ['turcoaz','roz','chihlimbar','violet','verde'];
  const get = selector => root.querySelector(selector);
  const rack = get('.demo-batteries');
  const template = get('[data-tube]').content.firstElementChild;
  const undo = get('[data-action="undo"]');
  const reset = get('[data-action="reset"]');
  const next = get('[data-next]');
  const charged = tube => tube.length === 4 && tube.every(cell => cell === tube[0]);
  const say = message => { get('[data-status]').textContent = message; };
  let level = 0, selected, board, history, undos;

  function start(index) {
    level = index;
    board = levels[level].map(tube => tube.slice());
    selected = -1;
    history = [];
    undos = 5;
    rack.replaceChildren(...board.map((tube, i) => {
      const button = template.cloneNode(true);
      button.dataset.battery = String(i);
      button.querySelector('.battery-label').textContent = String(i + 1).padStart(2, '0');
      button.addEventListener('click', () => tap(i));
      return button;
    }));
    say(local('Alege o baterie, apoi atinge o baterie goală sau aceeași culoare.', 'Pick a battery, then tap an empty battery or the same color.'));
    render();
  }

  function render() {
    const count = board.filter(charged).length;
    const goal = board.length - 2;
    const won = count === goal;
    board.forEach((tube, i) => {
      const button = rack.children[i];
      const slots = Array.from({length: 4}, (_, position) => {
        const slot = document.createElement('span');
        slot.className = 'cell-slot';
        if (position < tube.length) {
          const cell = document.createElement('span');
          cell.className = 'demo-cell ' + colors[tube[position]];
          slot.append(cell);
        }
        return slot;
      });
      button.querySelector('[data-cells]').replaceChildren(...slots);
      button.classList.toggle('is-charged', charged(tube));
      button.setAttribute('aria-pressed', String(i === selected));
      const contents = tube.map(id => names[id]).join(', ') || local('goală','empty');
      button.setAttribute('aria-label', local('Bateria ','Battery ') + (i + 1) + ': ' + contents);
    });
    get('[data-level]').textContent = (level + 1) + ' / ' + levels.length;
    get('[data-moves]').textContent = local('Mutări · ', 'Moves · ') + history.length;
    get('[data-progress]').textContent = count + ' / ' + goal;
    get('[data-meter]').style.width = (100 * count / goal) + '%';
    undo.textContent = local('Anulează','Undo') + ' (' + undos + ')';
    undo.disabled = !history.length || !undos;
    reset.textContent = local('Reia nivelul','Restart level');
    next.hidden = !won;
    next.textContent = level === levels.length - 1 ? local('Joacă din nou','Play again') : local('Nivelul următor →','Next level →');
    get('.demo-download').hidden = !(won && level === levels.length - 1);
    if (won) say(level === levels.length - 1 ? local('Ai terminat toate cele patru niveluri!', 'You finished all four levels!') : local('Încărcare completă! Nivel rezolvat.', 'Fully charged! Level complete.'));
  }

  function tap(i) {
    const target = board[i];
    if (selected === i) {
      selected = -1;
    } else {
      const source = board[selected];
      if (source && target.length < 4 && (!target.length || target.at(-1) === source.at(-1))) {
        const color = source.at(-1);
        history.push(board.map(tube => tube.slice()));
        while (target.length < 4 && source.at(-1) === color) target.push(source.pop());
        selected = -1;
      } else if (target.length && !charged(target)) {
        selected = i;
      } else {
        say(charged(target) ? local('Baterie încărcată și blocată.', 'Fully charged and locked.') : local('Alege întâi o baterie cu celule.', 'Pick a battery with cells first.'));
        return;
      }
    }
    say(selected < 0 ? local('Alege următoarea baterie.', 'Pick your next battery.') : local('Mută pe aceeași culoare sau într-o baterie goală.', 'Move onto the same color or into an empty battery.'));
    render();
  }

  undo.addEventListener('click', () => {
    if (!history.length || !undos) return;
    board = history.pop();
    undos--;
    selected = -1;
    say(local('Ultima mutare a fost anulată.', 'Last move undone.'));
    render();
  });
  reset.addEventListener('click', () => start(level));
  next.addEventListener('click', () => { start((level + 1) % levels.length); rack.firstElementChild.focus(); });
  start(0);
})();
