import { MCQConfig } from '../config/mcq.config';
import log from '../utils/mcqlogger';
import { FeedbackManager } from '../components/FeedbackManager';
import { MCQState } from '../types/mcq.types';
import { MCQStateManager } from './MCQState';
import { MCQHelper } from './MCQHelper';
import { SoundManager } from './SoundManager';

export class MCQController {
  private stateManager: MCQStateManager;
  private feedbackManager: FeedbackManager;
  private helper: MCQHelper;
  private soundManager: SoundManager;

  constructor(totalQuestions: number) {
    log.debug(`MCQController: Initializing with ${totalQuestions} questions`);
    this.soundManager = new SoundManager();
    this.stateManager = new MCQStateManager(totalQuestions);
    this.feedbackManager = new FeedbackManager();
    this.helper = new MCQHelper(this.stateManager);
    this.setupEventListeners();

    // Subscribe to state changes before initializing UI
    this.stateManager.subscribe((state) => {
      this.updateUI(state);
    });

    this.initializeUI();
  }

  private initializeUI() {
    log.debug('Controller: Initializing UI');
    this.showCard(0);
    this.setNextButtonDisabled(true);
    this.updateUI(this.stateManager.getState());
  }

  private setNextButtonDisabled(disabled: boolean) {
    const nextButton = document.getElementById('next-button');
    if (nextButton) {
      if (disabled) {
        nextButton.setAttribute('disabled', 'true');
      } else {
        nextButton.removeAttribute('disabled');
      }
      log.debug(`Controller: Next button ${disabled ? 'disabled' : 'enabled'}`);
    }
  }

  private updateQuestionNumber(index: number) {
    const cards = document.querySelectorAll('.mcq-card');
    const currentCard = cards[index] as HTMLElement | undefined;
    if (!currentCard) return;
    const questionNumber = currentCard.querySelector('.question-number');
    if (questionNumber) {
      questionNumber.textContent = `Question ${index + 1}: `;
    }
  }

  private checkAnswer(element: HTMLElement): boolean {
    log.debug('Controller: Checking answer');
    // Remove previous selection styling
    const siblings = element.parentElement!.children;
    Array.from(siblings).forEach((sibling) => {
      sibling.classList.remove('active', 'correct', 'incorrect');
    });

    // Add active class to selected element
    element.classList.add('active');

    // Get correct answer from data attribute
    const card = element.closest('.mcq-card');
    const correctAnswer = card?.getAttribute('data-answer');
    const isCorrect = element.innerText.trim() === correctAnswer?.trim();
    log.debug(`Controller: Answer is ${isCorrect ? 'correct' : 'incorrect'}`);

    // Add appropriate styling
    element.classList.add(isCorrect ? 'correct' : 'incorrect');

    // Extract question text without the ".question-number" prefix
    const questionText =
      card?.querySelector('.question-text')?.textContent?.trim() ||
      card?.querySelector('.card-title')?.textContent?.replace(/^Question\s+\d+:\s*/, '').trim() ||
      '';

    // Update state
    this.stateManager.updateAnswer({
      question: questionText,
      userAnswer: element.innerText.trim(),
      correctAnswer: correctAnswer || '',
      isCorrect,
      feedback: card?.getAttribute('data-feedback') || ''
    });

    return isCorrect;
  }

  private handleAnswer(element: HTMLElement) {
    log.debug(`Controller: Handling answer selection for Question ${this.stateManager.getCurrentQuestion() + 1}`);
    this.soundManager.playClickSound();
    const isCorrect = this.checkAnswer(element);
    const feedback = element.closest('.mcq-card')?.getAttribute('data-feedback');

    if (MCQConfig.showInstantFeedback) {
      this.feedbackManager.showFeedback(isCorrect, feedback ?? undefined);
    }

    this.setNextButtonDisabled(false);
  }

  private setupEventListeners() {
    // Remove onclick from HTML and handle here only
    const nextButton = document.getElementById('next-button');
    if (nextButton) {
      // Remove any existing listeners first
      nextButton.replaceWith(nextButton.cloneNode(true));
      const newNextButton = document.getElementById('next-button');
      newNextButton?.addEventListener('click', () => this.handleNextQuestion());
    }

    // Handle start over button clicks
    const startOverButton = document.getElementById('start-over-button');
    if (startOverButton) {
      startOverButton.replaceWith(startOverButton.cloneNode(true));
      const newStartOverButton = document.getElementById('start-over-button');
      newStartOverButton?.addEventListener('click', () => this.handleStartOver());
    }

    // Handle option selection
    const options = document.querySelectorAll('.list-group-item');
    options.forEach((option) => {
      // Remove onclick attribute
      option.removeAttribute('onclick');
      option.addEventListener('click', (e) => {
        const element = e.currentTarget as HTMLElement;
        this.handleAnswer(element);
      });
    });
  }

  private handleNextQuestion() {
    const currentIndex = this.stateManager.getCurrentQuestion();
    log.debug(`Controller: Next clicked on Question ${currentIndex + 1} (index ${currentIndex})`);

    if (!this.stateManager.moveToNextQuestion()) {
      log.debug('Controller: Last question completed, finishing quiz');
      this.hideAllCards();
      this.handleQuizComplete();
      return;
    }

    const nextIndex = this.stateManager.getCurrentQuestion();
    log.debug(`Controller: Advancing to Question ${nextIndex + 1} (index ${nextIndex})`);
    this.showCard(nextIndex);
    this.setNextButtonDisabled(true);
  }

  private handleQuizComplete() {
    log.debug('Controller: Quiz completed');
    const startOverButton = document.getElementById('start-over-button');
    const nextButton = document.getElementById('next-button');
    if (startOverButton) startOverButton.style.display = 'block';
    if (nextButton) nextButton.style.display = 'none';

    // First show the completion card in the card area
    this.helper.showCompletionCard();
    // Then show detailed summary below
    this.helper.showDetailedSummary();
  }

  private handleStartOver() {
    log.debug('Controller: Starting quiz over');
    this.hideAllCards();

    // Reset UI elements
    const startOverButton = document.getElementById('start-over-button');
    const nextButton = document.getElementById('next-button');
    const summaryContainer = document.getElementById('summary-container');

    if (startOverButton) startOverButton.style.display = 'none';
    if (nextButton) nextButton.style.display = 'block';
    if (summaryContainer) summaryContainer.innerHTML = '';

    // Remove completion card
    const completionCard = document.querySelector('.completion-card');
    if (completionCard) {
      completionCard.remove();
    }

    // Reset all list-group-item elements
    const options = document.querySelectorAll('.list-group-item');
    options.forEach((option) => {
      option.classList.remove('active', 'correct', 'incorrect');
    });

    this.stateManager.reset();
    this.showCard(0);
    this.setNextButtonDisabled(true);
  }

  private updateUI(state: MCQState) {
    const attempted = this.stateManager.getAttemptedCount();
    const progress = state.totalQuestions > 0 ? (attempted / state.totalQuestions) * 100 : 0;

    // Update progress bar
    const progressBar = document.getElementById('progress-bar');
    if (progressBar) {
      progressBar.style.width = `${progress}%`;
      progressBar.setAttribute('aria-valuenow', String(Math.round(progress)));
    }

    // Update score with "Attempted Questions" label
    const score = document.getElementById('score');
    if (score) {
      score.textContent = `Attempted Questions: ${attempted} / ${state.totalQuestions}`;
    }

    log.debug(
      `Controller: UI updated - attempted=${attempted}/${state.totalQuestions}, currentQuestion=${state.currentQuestion + 1}, progress=${progress.toFixed(1)}%`
    );
  }

  private hideAllCards() {
    const cards = document.querySelectorAll('.mcq-card');
    cards.forEach((card) => ((card as HTMLElement).style.display = 'none'));
  }

  private showCard(index: number) {
    log.debug(`Controller: Showing card at index: ${index}`);
    this.hideAllCards();
    const cards = document.querySelectorAll('.mcq-card');
    if (cards[index]) {
      (cards[index] as HTMLElement).style.display = 'block';
      this.updateQuestionNumber(index);
    }
  }
}
