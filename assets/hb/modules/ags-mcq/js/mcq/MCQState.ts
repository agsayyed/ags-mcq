import { MCQState, UserAnswer } from '../types/mcq.types';
import log from '../utils/mcqlogger'; // Import the logger

export class MCQStateManager {
  private state: MCQState;
  // Array to hold all listener functions
  private listeners: ((state: MCQState) => void)[] = [];

  constructor(totalQuestions: number) {
    this.state = {
      currentQuestion: 0, // 0-based index matching DOM cards and answers array
      totalQuestions,
      correctAnswers: 0,
      answers: [],
      isComplete: false
    };
    log.debug(`State: Initialized with ${totalQuestions} questions (currentQuestion=0)`);
  }

  // Allows components to register for state updates
  public subscribe(listener: (state: MCQState) => void) {
    this.listeners.push(listener);
    // Returns function to unsubscribe if needed
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  // Notifies all listeners when state changes
  private notify() {
    this.listeners.forEach((listener) => listener(this.state));
  }

  public updateAnswer(answer: UserAnswer) {
    const index = this.state.currentQuestion;
    this.state.answers[index] = answer;
    this.state.correctAnswers = this.state.answers.filter((a) => a?.isCorrect).length;
    log.debug(
      `State: Updated answer for Question ${index + 1} (index ${index}), isCorrect=${answer.isCorrect}, attempted=${this.getAttemptedCount()}/${this.state.totalQuestions}, score=${this.state.correctAnswers}`
    );
    this.notify();
  }

  public getAttemptedCount(): number {
    return this.state.answers.filter(Boolean).length;
  }

  public getCurrentQuestion(): number {
    return this.state.currentQuestion;
  }

  public moveToNextQuestion(): boolean {
    if (this.state.currentQuestion >= this.state.totalQuestions - 1) {
      this.state.isComplete = true;
      log.debug(`State: Reached end of quiz at Question ${this.state.currentQuestion + 1}`);
      this.notify();
      return false;
    }

    this.state.currentQuestion++;
    log.debug(`State: Moved to Question ${this.state.currentQuestion + 1} (index ${this.state.currentQuestion})`);

    this.notify();
    return true;
  }

  public getCorrectAnswers(): number {
    return this.state.correctAnswers;
  }

  public getState(): MCQState {
    return this.state; // Fix: remove duplicate return statement
  }

  public reset(): void {
    log.debug('State: Resetting quiz state');
    this.state = {
      currentQuestion: 0,
      totalQuestions: this.state.totalQuestions,
      correctAnswers: 0,
      answers: [],
      isComplete: false
    };
    this.notify();
  }
}
