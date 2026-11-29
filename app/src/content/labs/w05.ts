/** Labs week 5 · Three classes · Strand D · Word: Class.
 *  Big idea: train a 3–4-class model (k-nearest, k = 3). Features: try [alive, wheels, sweet];
 *  project [water, air, farm, trees]. Clusters are well apart so any balanced training set sorts the tests. */
import { c, sixLessons } from '../build.js';

const ex = (id: string, label: string, classId: string, features: number[], picture: string = id) => ({
  ...c(id, label, picture),
  classId,
  features,
});

export default sixLessons('labs-w05', {
  word: {
    title: 'Class',
    host: 'logic',
    intro: 'In Builders, your model sorted things into two groups. Real models often sort into many more.',
    activity: {
      type: 'wordCard',
      word: 'Class',
      picture: 'tag',
      sentence: 'A class is one of the groups a model can sort an example into, like fruit, animal or vehicle.',
    },
    celebrate: 'Class is now in your Lab Log word list.',
  },
  watch: {
    title: 'Sorting into three',
    host: 'logic',
    intro: 'Watch how a model with three classes decides. It compares a new example with the examples it was trained on.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'tag', say: 'This model has three classes: fruit, animal and vehicle. Each class has a few training examples.' },
        { picture: 'pear', say: 'A new example arrives: a pear. The model measures how close it is to every training example.' },
        { picture: 'magnifier', say: 'It finds the three closest examples. Two are fruit and one is an animal.' },
        { picture: 'check', say: 'Most of the closest examples are fruit, so the model answers fruit. It found a pattern in the features.' },
        { picture: 'question', say: 'A model can only answer with the classes it has. It has no way to say rocket if rocket is not a class.' },
      ],
    },
    celebrate: 'You watched how a model compares examples.',
  },
  try: {
    title: 'Train three classes',
    host: 'logic',
    intro: 'Add at least three examples to each class, then press Train. Test the model on examples it has never seen. Look at which answers it gets right.',
    activity: {
      type: 'trainModel',
      prompt: 'Add examples to each class, train the model, then test it.',
      classes: [c('fruit', 'Fruit', 'apple'), c('animal', 'Animal', 'dog'), c('vehicle', 'Vehicle', 'car')],
      pool: [
        ex('apple', 'Apple', 'fruit', [1, 0, 8]),
        ex('banana', 'Banana', 'fruit', [1, 0, 9]),
        ex('strawberry', 'Strawberry', 'fruit', [1, 0, 9]),
        ex('orange', 'Orange', 'fruit', [1, 0, 7]),
        ex('dog', 'Dog', 'animal', [9, 0, 1]),
        ex('cat', 'Cat', 'animal', [9, 0, 0]),
        ex('cow', 'Cow', 'animal', [8, 0, 1]),
        ex('rabbit', 'Rabbit', 'animal', [9, 0, 1]),
        ex('car', 'Car', 'vehicle', [0, 9, 0]),
        ex('bike', 'Bike', 'vehicle', [0, 8, 0]),
        ex('train', 'Train', 'vehicle', [0, 10, 0]),
        ex('plane', 'Plane', 'vehicle', [0, 7, 0]),
      ],
      tests: [
        ex('pear', 'Pear', 'fruit', [1, 0, 8]),
        ex('horse', 'Horse', 'animal', [9, 0, 1]),
        ex('bus', 'Bus', 'vehicle', [0, 9, 0]),
      ],
      minPerClass: 3,
      explain: 'Each test example landed closest to examples from its own class, so the model sorted it correctly. More varied examples make a model more reliable.',
    },
    celebrate: 'You trained a model with three classes.',
  },
  fix: {
    title: 'No class for it',
    host: 'logic',
    intro: 'My model sorts fruit, animals and vehicles. I tested it with a sunflower and it answered fruit. The model is not broken, but something is missing.',
    activity: {
      type: 'tapChoice',
      prompt: 'What is the best way to help the model sort sunflowers?',
      choices: [
        c('add-class', 'Add a plant class', 'sunflower'),
        c('more-fruit', 'Add more fruit examples', 'apple'),
        c('retrain', 'Train again unchanged', 'repeat'),
        c('rename', 'Rename fruit to plant', 'tag'),
      ],
      correct: ['add-class'],
      explain: 'A model can only answer with the classes it was given. Adding a plant class with its own examples gives the sunflower somewhere correct to go.',
    },
    celebrate: 'You found the missing class instead of blaming the model.',
  },
  project: {
    title: 'Four habitats',
    host: 'duck',
    intro: 'Build a model with four classes: sea, sky, farm and forest. Give every class at least three examples, then train and test. Notice which test examples are hardest.',
    activity: {
      type: 'trainModel',
      prompt: 'Train a four-class habitat model, then test it.',
      classes: [c('sea', 'Sea', 'whale'), c('sky', 'Sky', 'bird'), c('farm', 'Farm', 'cow'), c('forest', 'Forest', 'tree')],
      pool: [
        ex('fish', 'Fish', 'sea', [9, 0, 1, 0]),
        ex('whale', 'Whale', 'sea', [10, 0, 0, 0]),
        ex('octopus', 'Octopus', 'sea', [9, 1, 0, 0]),
        ex('crab', 'Crab', 'sea', [8, 1, 1, 0]),
        ex('bird', 'Bird', 'sky', [1, 9, 1, 2]),
        ex('bee', 'Bee', 'sky', [0, 8, 2, 1]),
        ex('butterfly', 'Butterfly', 'sky', [0, 9, 1, 2]),
        ex('cow', 'Cow', 'farm', [1, 0, 9, 0]),
        ex('pig', 'Pig', 'farm', [1, 0, 9, 1]),
        ex('sheep', 'Sheep', 'farm', [0, 0, 10, 0]),
        ex('horse', 'Horse', 'farm', [1, 1, 8, 1]),
        ex('fox', 'Fox', 'forest', [0, 0, 1, 9]),
        ex('bear', 'Bear', 'forest', [1, 0, 0, 9]),
        ex('hedgehog', 'Hedgehog', 'forest', [0, 0, 1, 8]),
        ex('owl', 'Owl', 'forest', [0, 4, 0, 8]),
      ],
      tests: [
        ex('tropical-fish', 'Tropical fish', 'sea', [9, 0, 0, 0]),
        ex('ladybug', 'Ladybird', 'sky', [0, 7, 1, 3]),
        ex('hen', 'Hen', 'farm', [1, 1, 9, 0]),
        ex('squirrel', 'Squirrel', 'forest', [0, 2, 0, 9]),
      ],
      minPerClass: 3,
      explain: 'With four classes, each class needs its own clear examples. The ladybird and the owl sit between sky and forest, so those classes are the easiest to mix up.',
    },
    celebrate: 'You built and tested a four-class model.',
  },
  unplugged: {
    title: 'Sort a drawer',
    host: 'logic',
    intro: 'People sort things into classes all the time.',
    activity: {
      type: 'talkCard',
      activity: 'Sort the things in a drawer, bag or shelf into three or four groups. Give each group a name.',
      picture: 'box',
      question: 'Was there something that did not fit any group? What did you decide to do with it?',
      tip: 'Choosing the classes is a human decision. A model can only use the classes people give it.',
    },
    celebrate: 'You designed your own classes.',
  },
});
