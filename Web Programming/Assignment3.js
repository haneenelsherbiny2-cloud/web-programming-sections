const ANSWERS = {};
const QUESTION_ORDER = ['one', 'two', 'three'];

const choiceItems = document.querySelectorAll('.choice-item');
const resultsContainer =
  document.getElementById('results-container') || createResultsContainer();

function createResultsContainer() {
  const container = document.createElement('section');
  container.id = 'results-container';
  container.hidden = true;
  const main = document.querySelector('.page-content') || document.body;
  main.appendChild(container);
  return container;
}

function isQuizComplete() {
  return QUESTION_ORDER.every((qId) => Boolean(ANSWERS[qId]));
}

function handleChoiceClick(event) {
  if (isQuizComplete()) {
    return;
  }

  const item = event.currentTarget;
  const questionId = item.dataset.questionId;
  const choiceId = item.dataset.choiceId;

  if (!questionId || !choiceId) {
    return;
  }

  ANSWERS[questionId] = choiceId;

  const questionChoices = document.querySelectorAll(
    `.choice-item[data-question-id="${questionId}"]`
  );

  questionChoices.forEach((choice) => {
    const isSelected = choice === item;
    choice.classList.toggle('selected', isSelected);
    choice.classList.toggle('unselected', !isSelected);

    const checkbox = choice.querySelector('.checkbox-icon');
    if (checkbox) {
      checkbox.src = isSelected ? 'images/checked.png' : 'images/unchecked.png';
      checkbox.alt = isSelected ? 'Checked' : 'Unchecked';
    }

    const status = choice.querySelector('.choice-status');
    if (status) {
      status.textContent = isSelected ? 'Choice: selected' : 'Choice: unanswered';
    }
  });

  if (isQuizComplete()) {
    showResults();
  }
}

function computeResultKey() {
  const counts = {};

  for (const qId of QUESTION_ORDER) {
    const choiceId = ANSWERS[qId];
    counts[choiceId] = (counts[choiceId] || 0) + 1;
  }

  let bestKey = ANSWERS[QUESTION_ORDER[0]];
  let bestCount = counts[bestKey] || 0;

  for (const qId of QUESTION_ORDER) {
    const key = ANSWERS[qId];
    const count = counts[key] || 0;
    if (count > bestCount) {
      bestCount = count;
      bestKey = key;
    }
  }

  return bestKey;
}

function showResults() {
  const resultKey = computeResultKey();
  const resultData =
    (typeof RESULTS_MAP !== 'undefined' && RESULTS_MAP[resultKey]) || {
      title: `You got: ${resultKey}`,
      contents: 'Personality result details are loaded from constants.js.',
    };

  resultsContainer.innerHTML = '';

  const titleEl = document.createElement('h2');
  titleEl.textContent = resultData.title;

  const contentsEl = document.createElement('p');
  contentsEl.textContent = resultData.contents;

  const restartBtn = document.createElement('button');
  restartBtn.id = 'restart-quiz-btn';
  restartBtn.type = 'button';
  restartBtn.textContent = 'Restart quiz';
  restartBtn.addEventListener('click', restartQuiz);

  resultsContainer.append(titleEl, contentsEl, restartBtn);
  resultsContainer.hidden = false;
  resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function restartQuiz() {
  for (const qId of QUESTION_ORDER) {
    delete ANSWERS[qId];
  }

  choiceItems.forEach((choice) => {
    choice.classList.remove('selected', 'unselected');

    const checkbox = choice.querySelector('.checkbox-icon');
    if (checkbox) {
      checkbox.src = 'images/unchecked.png';
      checkbox.alt = 'Unchecked';
    }

    const status = choice.querySelector('.choice-status');
    if (status) {
      status.textContent = 'Choice: unanswered';
    }
  });

  resultsContainer.innerHTML = '';
  resultsContainer.hidden = true;

  const firstQuestion =
    document.getElementById('question-one') ||
    document.querySelector('.question-block');

  if (firstQuestion) {
    firstQuestion.scrollIntoView();
  }
}

choiceItems.forEach((item) => {
  item.addEventListener('click', handleChoiceClick);
});