/** Labs week 6 · How good is it? · Strand D · Word: Accuracy.
 *  Big idea: accuracy and the confusion matrix. Try: fruit colours [red, yellow, green] with a borderline peach.
 *  Project: animal groups [fur, feathers, swims, flies]; the whale (a mammal) looks like a fish by these features. */
import { c, sixLessons } from '../build.js';

const ex = (id: string, label: string, classId: string, features: number[], picture: string = id) => ({
  ...c(id, label, picture),
  classId,
  features,
});

export default sixLessons('labs-w06', {
  word: {
    title: 'Accuracy',
    host: 'logic',
    intro: 'A model that sorts things is only useful if you know how often it is right. This week you will measure it.',
    activity: {
      type: 'wordCard',
      word: 'Accuracy',
      picture: 'check',
      sentence: 'Accuracy is how often a model is right: 9 correct answers out of 10 tests is 90% accuracy.',
    },
    celebrate: 'Accuracy is now in your Lab Log word list.',
  },
  watch: {
    title: 'Filling in the matrix',
    host: 'logic',
    intro: 'Watch me test a model on ten examples it has never seen. Each answer goes into a grid called a confusion matrix.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'chart', say: 'A confusion matrix has one row for each real class and one column for each answer the model gave.' },
        { picture: 'cat', say: 'Test 1 is a cat and the model answers cat. That goes in the cat row, cat column.' },
        { picture: 'dog', say: 'Test 7 is a dog, but the model answers cat. That goes in the dog row, cat column.' },
        { picture: 'check', say: 'Answers on the diagonal are correct. Here 9 of 10 are on the diagonal, so accuracy is 90%.' },
        { picture: 'magnifier', say: 'The square off the diagonal shows exactly which classes the model mixes up. A single number cannot show that.' },
      ],
    },
    celebrate: 'You learned to read a confusion matrix.',
  },
  try: {
    title: 'Test on held-back examples',
    host: 'logic',
    intro: 'Train a fruit colour model. The test examples are held back, so the model has never seen them. After testing, read the accuracy and the confusion matrix.',
    activity: {
      type: 'trainModel',
      prompt: 'Train the model, test it, then read the confusion matrix.',
      classes: [c('red', 'Red fruit', 'red-apple'), c('yellow', 'Yellow fruit', 'banana'), c('green', 'Green fruit', 'green-apple')],
      pool: [
        ex('red-apple', 'Red apple', 'red', [9, 1, 1]),
        ex('strawberry', 'Strawberry', 'red', [9, 0, 1]),
        ex('cherry', 'Cherry', 'red', [10, 0, 0]),
        ex('tomato', 'Tomato', 'red', [9, 1, 1]),
        ex('banana', 'Banana', 'yellow', [0, 9, 1]),
        ex('lemon', 'Lemon', 'yellow', [0, 10, 1]),
        ex('pineapple', 'Pineapple', 'yellow', [1, 8, 2]),
        ex('corn', 'Corn', 'yellow', [0, 9, 1]),
        ex('green-apple', 'Green apple', 'green', [1, 1, 9]),
        ex('pear', 'Pear', 'green', [0, 3, 8]),
        ex('broccoli', 'Broccoli', 'green', [0, 0, 10]),
        ex('grapes', 'Green grapes', 'green', [0, 1, 9]),
      ],
      tests: [
        ex('cherry-2', 'Cherry', 'red', [10, 0, 0], 'cherry'),
        ex('watermelon', 'Watermelon slice', 'red', [8, 0, 3]),
        ex('lemon-2', 'Lemon', 'yellow', [0, 9, 1], 'lemon'),
        ex('peach', 'Peach', 'yellow', [5, 5, 0]),
        ex('green-apple-2', 'Green apple', 'green', [1, 1, 9], 'green-apple'),
        ex('pear-2', 'Pear', 'green', [0, 3, 8], 'pear'),
      ],
      minPerClass: 3,
      showMatrix: true,
      explain: 'The peach is half red and half yellow, so it sits between two classes. If it lands in the wrong column, the matrix shows exactly where.',
    },
    celebrate: 'You measured your model instead of trusting it.',
  },
  fix: {
    title: '90% but unfair',
    host: 'logic',
    intro: 'My pet model got 9 out of 10 tests right. But the one it missed was the only cat in the test, and it called it a dog. Looking at the training data, there were 20 dogs and 2 cats.',
    activity: {
      type: 'tapChoice',
      prompt: 'Why does the model miss cats even with 90% accuracy?',
      choices: [
        c('few-cats', 'Too few cat examples', 'cat'),
        c('always-right', '90% means always right', 'check'),
        c('cats-hard', 'Cats cannot be learned', 'cross'),
        c('test-small', 'Only one cat was tested', 'magnifier'),
      ],
      correct: ['few-cats', 'test-small'],
      explain: 'With only 2 cats to learn from, cats are easily mistaken for dogs, and with 1 cat in the test, 90% hides that cats were all wrong. The confusion matrix shows it clearly.',
    },
    celebrate: 'You looked past one number to find the real problem.',
  },
  project: {
    title: 'Before and after',
    host: 'duck',
    intro: 'Train an animal model and note its accuracy. Look at the confusion matrix to find the whale. Then change your training examples, train again and compare before and after.',
    activity: {
      type: 'trainModel',
      prompt: 'Train, test, read the matrix, then improve the model and compare.',
      classes: [c('mammal', 'Mammal', 'dog'), c('bird', 'Bird', 'bird'), c('fish', 'Fish', 'fish')],
      pool: [
        ex('dog', 'Dog', 'mammal', [9, 0, 1, 0]),
        ex('cow', 'Cow', 'mammal', [8, 0, 0, 0]),
        ex('elephant', 'Elephant', 'mammal', [3, 0, 2, 0]),
        ex('mouse', 'Mouse', 'mammal', [9, 0, 0, 0]),
        ex('whale', 'Whale', 'mammal', [1, 0, 10, 0]),
        ex('bird', 'Bird', 'bird', [0, 9, 0, 9]),
        ex('owl', 'Owl', 'bird', [0, 10, 0, 8]),
        ex('chick', 'Chick', 'bird', [0, 8, 0, 3]),
        ex('penguin', 'Penguin', 'bird', [0, 8, 8, 0]),
        ex('fish', 'Fish', 'fish', [0, 0, 10, 0]),
        ex('tropical-fish', 'Tropical fish', 'fish', [0, 0, 10, 0]),
        ex('shark', 'Shark', 'fish', [0, 0, 10, 0]),
      ],
      tests: [
        ex('horse', 'Horse', 'mammal', [9, 0, 1, 0]),
        ex('whale-2', 'Another whale', 'mammal', [1, 0, 10, 0], 'whale'),
        ex('duck', 'Duck', 'bird', [0, 9, 6, 7]),
        ex('hen', 'Hen', 'bird', [0, 9, 0, 2]),
        ex('fish-2', 'Another fish', 'fish', [0, 0, 10, 0], 'fish'),
      ],
      minPerClass: 3,
      showMatrix: true,
      explain: 'A whale is a mammal, but its features look like a fish. The matrix shows the mix-up, and a whale in the mammal training examples helps. Some mix-ups stay, and that is worth writing down.',
    },
    celebrate: 'You compared before and after like a scientist.',
  },
  unplugged: {
    title: 'Good enough?',
    host: 'logic',
    intro: 'Whether 90% is good depends on the job.',
    activity: {
      type: 'talkCard',
      activity: 'Sort ten real things by hand, like coins, socks or leaves, and count how many you sorted correctly. Work out your own accuracy.',
      picture: 'check',
      question: 'When would 90% right be good enough, and when would it not be good enough?',
      tip: 'For a game, 90% may be fine. For medicine or safety, the 10% that goes wrong matters a lot.',
    },
    celebrate: 'You talked about when accuracy matters.',
  },
});
