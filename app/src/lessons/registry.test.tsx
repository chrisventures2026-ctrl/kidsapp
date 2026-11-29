import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../content', () => ({
  storyCards: { who: [{ id: 'PIP_ROBOT', picture: 'robot', label: 'Pip' }], action: [], place: [], mood: [] },
}));
vi.mock('../content/stories', () => ({
  findStory: () => ({ title: 'Pip Plays', pages: [{ picture: 'robot', text: 'Pip plays.' }] }),
}));

const { ActivityView, activityComponents } = await import('./registry');

afterEach(cleanup);

describe('activity registry', () => {
  it('has a component for every activity type', () => {
    expect(Object.keys(activityComponents).sort()).toEqual(
      [
        'robotBuild', 'robotFix', 'robotWatch', 'scene', 'sequence', 'sillinessDial', 'sort', 'storyCards', 'talkCard', 'tapChoice', 'teachPip', 'weatherCount', 'wordCard',
        'blockCode', 'spinner', 'trendLine', 'trainModel', 'chartLab', 'promptLab', 'factCheck', 'codeLab', 'tokenLab', 'rubric', 'writeUp',
      ].sort(),
    );
  });
  it('ActivityView renders the matching component and completes a talk card', () => {
    const onComplete = vi.fn();
    render(
      <ActivityView
        activity={{ type: 'talkCard', activity: 'Find three red things.', picture: 'red', question: 'What else is red?', tip: 'Point and name.' }}
        host="bunny"
        speak={() => {}}
        onComplete={onComplete}
        reducedMotion
      />,
    );
    fireEvent.click(screen.getByLabelText('We talked!'));
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 0, attempts: 1 });
  });
  it('story cards: pick, read, finish', () => {
    const onComplete = vi.fn();
    render(<ActivityView activity={{ type: 'storyCards', prompt: 'Make a story!', slots: ['who'] }} host="bunny" speak={() => {}} onComplete={onComplete} reducedMotion />);
    fireEvent.click(screen.getByRole('button', { name: 'Pip' }));
    expect(screen.getByText('✎ Written and checked by people')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('The end'));
    expect(onComplete).toHaveBeenCalledWith({ hintsUsed: 0, attempts: 1, answer: 'PIP_ROBOT' });
  });
});
