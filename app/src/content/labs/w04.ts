/** Labs week 4 · Functions with inputs · Strand C · Word: Parameter.
 *  Big idea: functions that take values (def with parameters, return). Checks call the function. */
import { c, sixLessons } from '../build.js';

export default sixLessons('labs-w04', {
  word: {
    title: 'Parameter',
    host: 'pip',
    intro: 'In Builders, a function was a named set of steps. This week, functions take values in and give an answer back.',
    activity: {
      type: 'wordCard',
      word: 'Parameter',
      picture: 'gear',
      sentence: 'A parameter is a value you pass into a function, so the same function can work with different numbers.',
    },
    celebrate: 'Parameter is now in your Lab Log word list.',
  },
  watch: {
    title: 'One function, two answers',
    host: 'pip',
    intro: 'The function double has one parameter called n. Each time it is called, n holds a different value. Read the code and predict the second line of output.',
    activity: {
      type: 'codeLab',
      mode: 'read',
      prompt: 'Read the program and predict its output.',
      starter: 'def double(n):\n    return n * 2\n\nprint(double(4))\nprint(double(10))',
      checks: [],
      question: 'What is printed on the second line?',
      choices: [c('eight', '8', 'numbers'), c('twelve', '12', 'numbers'), c('twenty', '20', 'numbers')],
      correct: ['twenty'],
      hint: 'In the second call, n holds 10.',
      explain: 'double(10) sets n to 10 and returns 10 * 2, which is 20. The same code gave a different answer because the input changed.',
    },
    celebrate: 'You followed the value into the function.',
  },
  try: {
    title: 'Area of a rectangle',
    host: 'pip',
    intro: 'This function takes a width and a height. Right now it adds them, but area means multiplying. Change the return line, then press Check to test it with two rectangles.',
    activity: {
      type: 'codeLab',
      mode: 'edit',
      prompt: 'Make area(width, height) return the area of the rectangle.',
      starter: 'def area(width, height):\n    # Area = width times height\n    return width + height',
      checks: [
        { call: 'print(area(3, 4))', expectOutput: '12' },
        { call: 'print(area(5, 2))', expectOutput: '10' },
      ],
      hint: 'In Python, * means multiply.',
      explain: 'return width * height uses both parameters, so area(3, 4) gives 12 and area(5, 2) gives 10.',
    },
    celebrate: 'Your function works for more than one input.',
  },
  fix: {
    title: 'The ignored input',
    host: 'pip',
    intro: 'This function should turn minutes into seconds. It gives the same answer every time, whatever you pass in. Find the line that ignores the parameter and fix it.',
    activity: {
      type: 'codeLab',
      mode: 'debug',
      prompt: 'Fix to_seconds so it uses its parameter.',
      starter: 'def to_seconds(minutes):\n    seconds = 60 * 2\n    return seconds',
      checks: [
        { call: 'print(to_seconds(3))', expectOutput: '180' },
        { call: 'print(to_seconds(10))', expectOutput: '600' },
      ],
      hint: 'The number 2 is written into the code. The function should use the value of minutes instead.',
      explain: 'seconds = 60 * minutes uses whatever value is passed in, so to_seconds(3) gives 180.',
    },
    celebrate: 'You spotted a value that should have been a parameter.',
  },
  project: {
    title: 'A pattern maker',
    host: 'duck',
    intro: 'Build a function that makes a line of stars. stars(3) should return three stars and stars(5) should return five. Use a loop to add one star at a time.',
    activity: {
      type: 'codeLab',
      mode: 'edit',
      prompt: 'Finish stars(count) so it returns a line of count stars.',
      starter: 'def stars(count):\n    line = ""\n    # Add "*" to line, count times\n    return line',
      checks: [
        { call: 'print(stars(3))', expectOutput: '***' },
        { call: 'print(stars(5))', expectOutput: '*****' },
      ],
      hint: 'Inside the function, try: for i in range(count): and then line = line + "*" indented below it.',
      explain: 'The loop runs count times and adds one star each time, so the parameter decides how long the line is.',
    },
    celebrate: 'You built a reusable function with a parameter.',
  },
  unplugged: {
    title: 'Machines with settings',
    host: 'logic',
    intro: 'Many machines are functions with parameters.',
    activity: {
      type: 'talkCard',
      activity: 'Find a machine at home that takes a setting, like a microwave timer, an oven temperature or a washing machine programme. Name its input and its result.',
      picture: 'gear',
      question: 'How would the machine be less useful if it had no settings at all?',
      tip: 'A setting is like a parameter: the machine does the same job, but the input changes the result.',
    },
    celebrate: 'You found parameters in real machines.',
  },
});
