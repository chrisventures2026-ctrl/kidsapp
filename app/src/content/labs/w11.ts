/** Labs week 11 · Section project: My sorting machine · Strands C + D · Word: Prediction.
 *  Big idea: train a 3-class model (lost property: [soft, playable, paper]) and write Python that acts on its guess. */
import { c, sixLessons } from '../build.js';

const ex = (id: string, label: string, classId: string, features: number[], picture: string = id) => ({
  ...c(id, label, picture),
  classId,
  features,
});

export default sixLessons('labs-w11', {
  word: {
    title: 'Prediction',
    host: 'logic',
    intro: 'This week you build a sorting machine from two parts: a model that guesses, and Python that acts on the guess.',
    activity: {
      type: 'wordCard',
      word: 'Prediction',
      picture: 'tag',
      sentence: 'A prediction is the class a model picks for a new example, together with how confident it is.',
    },
    celebrate: 'Prediction is now in your Lab Log word list.',
  },
  watch: {
    title: 'Code that acts',
    host: 'pip',
    intro: 'A model only makes a guess. Code decides what to do with it. Read this program and predict what it prints when the guess is toys.',
    activity: {
      type: 'codeLab',
      mode: 'read',
      prompt: 'Read the program and predict its output.',
      starter: 'guess = "toys"\nif guess == "clothes":\n    print("Shelf A")\nelif guess == "toys":\n    print("Shelf B")\nelse:\n    print("Shelf C")',
      checks: [],
      question: 'What does the program print?',
      choices: [c('shelf-a', 'Shelf A', 'shirt'), c('shelf-b', 'Shelf B', 'teddy'), c('shelf-c', 'Shelf C', 'book')],
      correct: ['shelf-b'],
      hint: 'Python checks each condition from the top and runs the first one that is true.',
      explain: 'guess is "toys", so the first condition is false and the elif is true. Python prints Shelf B and skips the else.',
    },
    celebrate: 'You traced the decision before running it.',
  },
  try: {
    title: 'Train the sorter',
    host: 'logic',
    intro: 'Step 1: train the model. The lost property box has clothes, toys, and books and paper. Train with a balanced set of examples and check the confusion matrix before you trust it.',
    activity: {
      type: 'trainModel',
      prompt: 'Train a three-class lost property model, then test it.',
      classes: [c('clothes', 'Clothes', 'shirt'), c('toys', 'Toys', 'teddy'), c('books', 'Books and paper', 'book')],
      pool: [
        ex('shirt', 'Shirt', 'clothes', [9, 1, 0]),
        ex('coat', 'Coat', 'clothes', [8, 0, 0]),
        ex('hat', 'Hat', 'clothes', [8, 2, 0]),
        ex('shoe', 'Shoe', 'clothes', [5, 1, 0]),
        ex('ball', 'Ball', 'toys', [2, 9, 0]),
        ex('kite', 'Kite', 'toys', [2, 8, 2]),
        ex('puzzle', 'Puzzle', 'toys', [1, 8, 3]),
        ex('teddy', 'Teddy bear', 'toys', [6, 9, 0]),
        ex('book', 'Book', 'books', [1, 2, 9]),
        ex('map', 'Map', 'books', [1, 1, 9]),
        ex('paper', 'Worksheet', 'books', [1, 0, 10]),
        ex('pencil', 'Notebook', 'books', [1, 1, 8], 'paper'),
      ],
      tests: [
        ex('sock', 'Sock', 'clothes', [9, 1, 0]),
        ex('blocks', 'Building blocks', 'toys', [0, 9, 0]),
        ex('books-2', 'Stack of books', 'books', [1, 2, 9], 'books'),
      ],
      minPerClass: 3,
      showMatrix: true,
      explain: 'Your model now predicts clothes, toys or books for a new item. The next step is code that does something useful with each prediction.',
    },
    celebrate: 'You trained the first half of your machine.',
  },
  fix: {
    title: 'Toys go nowhere',
    host: 'pip',
    intro: 'Step 2: connect the code. My shelf_for function should send every class to a shelf. The model says toys, but the toys end up on Shelf C. Find the bug.',
    activity: {
      type: 'codeLab',
      mode: 'debug',
      prompt: 'Fix shelf_for so each prediction goes to the right shelf.',
      starter:
        'def shelf_for(guess):\n    if guess == "clothes":\n        return "Shelf A"\n    elif guess == "Toys":\n        return "Shelf B"\n    else:\n        return "Shelf C"',
      checks: [
        { call: 'print(shelf_for("clothes"))', expectOutput: 'Shelf A' },
        { call: 'print(shelf_for("toys"))', expectOutput: 'Shelf B' },
        { call: 'print(shelf_for("books"))', expectOutput: 'Shelf C' },
      ],
      hint: 'Compare the class name the model uses with the text in each condition, letter by letter.',
      explain: 'Python treats "Toys" and "toys" as different strings. The condition must match the class name exactly.',
    },
    celebrate: 'You found a one-letter bug between the model and the code.',
  },
  project: {
    title: 'When the model is unsure',
    host: 'duck',
    intro: 'Step 3: make the machine responsible. Models give a confidence with each prediction. Change action so that when confidence is below 70, it returns Check by hand instead of trusting the guess.',
    activity: {
      type: 'codeLab',
      mode: 'edit',
      prompt: 'Add a confidence check to action(guess, confidence).',
      starter:
        'def action(guess, confidence):\n    # Below 70% confidence, return "Check by hand"\n    if guess == "clothes":\n        return "Shelf A"\n    elif guess == "toys":\n        return "Shelf B"\n    else:\n        return "Shelf C"',
      checks: [
        { call: 'print(action("toys", 90))', expectOutput: 'Shelf B' },
        { call: 'print(action("toys", 40))', expectOutput: 'Check by hand' },
        { call: 'print(action("books", 69))', expectOutput: 'Check by hand' },
        { call: 'print(action("clothes", 70))', expectOutput: 'Shelf A' },
      ],
      hint: 'Put a new if at the very top of the function: if confidence < 70: and return "Check by hand" inside it.',
      explain: 'Checking confidence first means unsure guesses go to a person. A sorting machine is more trustworthy when it knows when not to act alone.',
    },
    celebrate: 'You built a sorting machine that knows when to ask.',
  },
  unplugged: {
    title: 'Project notes',
    host: 'logic',
    intro: 'Engineers write down what they built and what they found. Your notes are saved in your Lab Log on this device only. Write about the machine, not about yourself.',
    activity: {
      type: 'writeUp',
      prompt: 'Write short project notes about your sorting machine.',
      fields: [
        { id: 'works', label: 'What did your machine sort well?', placeholder: 'It sorted clothes and books well because…', minChars: 20 },
        { id: 'mixed', label: 'Which classes did it mix up, and why?', placeholder: 'The confusion matrix showed…', minChars: 20 },
        { id: 'unsure', label: 'What happens when the model is unsure?', placeholder: 'When confidence is below 70…', minChars: 20 },
        { id: 'next', label: 'One thing you would improve next', placeholder: 'I would add more examples of…', minChars: 10 },
      ],
      checklist: [
        'I described what the model got right.',
        'I used the confusion matrix to explain a mix-up.',
        'I explained what the code does with unsure guesses.',
      ],
      explain: 'Writing down results, mix-ups and limits is how engineers make their work trustworthy and easier to improve.',
    },
    celebrate: 'Your project notes are saved in your Lab Log.',
  },
});
