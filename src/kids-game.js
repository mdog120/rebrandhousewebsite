const board = document.querySelector('[data-memory-board]');

if (board) {
  const status = document.querySelector('[data-memory-status]');
  const movesLabel = document.querySelector('[data-memory-moves]');
  const pairsLabel = document.querySelector('[data-memory-pairs]');
  const reset = document.querySelector('[data-memory-reset]');
  const symbols = [
    { name: 'Dove', symbol: '🕊️' },
    { name: 'Lion', symbol: '🦁' },
    { name: 'Sheep', symbol: '🐑' },
    { name: 'Fish', symbol: '🐟' },
    { name: 'Star', symbol: '⭐' },
    { name: 'Rainbow', symbol: '🌈' },
  ];
  let firstCard = null;
  let moves = 0;
  let pairs = 0;
  let locked = false;
  let mismatchTimeout;

  const showCard = (card) => {
    card.textContent = card.dataset.symbol;
    card.classList.add('is-flipped');
    card.setAttribute('aria-label', `${card.dataset.name}, face up`);
    card.setAttribute('aria-pressed', 'true');
  };

  const hideCard = (card) => {
    card.textContent = '?';
    card.classList.remove('is-flipped');
    card.setAttribute('aria-label', `Card ${card.dataset.position}, face down`);
    card.setAttribute('aria-pressed', 'false');
  };

  const chooseCard = (card) => {
    if (locked || card === firstCard || card.disabled) return;
    showCard(card);
    if (!firstCard) {
      firstCard = card;
      status.textContent = `${card.dataset.name}! Find its matching friend.`;
      return;
    }
    moves += 1;
    movesLabel.textContent = String(moves);
    if (firstCard.dataset.name === card.dataset.name) {
      for (const match of [firstCard, card]) {
        match.disabled = true;
        match.classList.add('is-matched');
        match.setAttribute('aria-label', `${match.dataset.name}, matched`);
      }
      firstCard = null;
      pairs += 1;
      pairsLabel.textContent = `${pairs} / ${symbols.length}`;
      status.textContent = pairs === symbols.length
        ? `You found every pair in ${moves} moves! Great job. Want to play again?`
        : 'A perfect pair! Keep going—you’ve got this.';
      board.classList.toggle('is-complete', pairs === symbols.length);
      return;
    }
    locked = true;
    status.textContent = 'Not a match yet. Remember these two and try again!';
    const previousCard = firstCard;
    mismatchTimeout = window.setTimeout(() => {
      hideCard(previousCard);
      hideCard(card);
      firstCard = null;
      locked = false;
    }, 1100);
  };

  const startGame = () => {
    window.clearTimeout(mismatchTimeout);
    firstCard = null;
    locked = false;
    moves = 0;
    pairs = 0;
    movesLabel.textContent = '0';
    pairsLabel.textContent = `0 / ${symbols.length}`;
    status.textContent = 'Pick two cards. Can you find all six matching pairs?';
    board.classList.remove('is-complete');
    const cards = [...symbols, ...symbols];
    for (let index = cards.length - 1; index > 0; index -= 1) {
      const otherIndex = Math.floor(Math.random() * (index + 1));
      [cards[index], cards[otherIndex]] = [cards[otherIndex], cards[index]];
    }
    board.replaceChildren(...cards.map((item, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'memory-card';
      card.dataset.name = item.name;
      card.dataset.symbol = item.symbol;
      card.dataset.position = String(index + 1);
      hideCard(card);
      card.addEventListener('click', () => chooseCard(card));
      return card;
    }));
  };

  reset.addEventListener('click', startGame);
  startGame();
}
