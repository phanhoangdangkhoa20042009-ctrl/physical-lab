
import { Flashcard } from '@/src/domain/types';

/**
 * Calculates the new state of a flashcard based on the SuperMemo-2 algorithm.
 * 
 * @param card Current state of the flashcard
 * @param grade User rating of recall quality (0-5)
 *  - 5: perfect response
 *  - 4: correct response after hesitation
 *  - 3: correct response recalled with serious difficulty
 *  - 2: incorrect response; where the correct one seemed easy to recall
 *  - 1: incorrect response; the correct one remembered
 *  - 0: complete blackout
 */
export const calculateSRS = (card: Flashcard, grade: number): Partial<Flashcard> => {
    let { interval, repetition, easeFactor } = card;

    // Default values if missing
    if (!interval) interval = 0;
    if (!repetition) repetition = 0;
    if (!easeFactor) easeFactor = 2.5;

    if (grade >= 3) {
        // Correct response
        if (repetition === 0) {
            interval = 1;
        } else if (repetition === 1) {
            interval = 6;
        } else {
            interval = Math.round(interval * easeFactor);
        }
        repetition += 1;
    } else {
        // Incorrect response - reset interval
        repetition = 0;
        interval = 1;
    }

    // Update Ease Factor (EF)
    // EF' = EF + (0.1 - (5-q) * (0.08 + (5-q) * 0.02))
    easeFactor = easeFactor + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02));
    if (easeFactor < 1.3) easeFactor = 1.3;

    // Next review date
    const nextReview = Date.now() + interval * 24 * 60 * 60 * 1000;

    return {
        interval,
        repetition,
        easeFactor,
        nextReview,
        lastReviewed: Date.now(),
        status: grade >= 4 ? 'mastered' : (grade >= 3 ? 'reviewing' : 'learning')
    };
};
