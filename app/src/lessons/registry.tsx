import type { ComponentType } from 'react';
import type { Activity, ActivityProps, ActivityType } from '../contracts';
import BlockCode from './BlockCode';
import ChartLab from './ChartLab';
import CodeLab from './CodeLab';
import FactCheck from './FactCheck';
import PromptLab from './PromptLab';
import RobotBuild from './RobotBuild';
import Rubric from './Rubric';
import Spinner from './Spinner';
import TokenLab from './TokenLab';
import TrainModel from './TrainModel';
import TrendLine from './TrendLine';
import WriteUp from './WriteUp';
import RobotFix from './RobotFix';
import RobotWatch from './RobotWatch';
import Scene from './Scene';
import SillinessDial from './SillinessDial';
import Sequence from './Sequence';
import Sort from './Sort';
import StoryCards from './StoryCards';
import TalkCard from './TalkCard';
import TapChoice from './TapChoice';
import TeachPip from './TeachPip';
import WeatherCount from './WeatherCount';
import WordCard from './WordCard';

export const activityComponents: { [K in ActivityType]: ComponentType<ActivityProps<Extract<Activity, { type: K }>>> } = {
  wordCard: WordCard,
  robotWatch: RobotWatch,
  robotBuild: RobotBuild,
  robotFix: RobotFix,
  sort: Sort,
  tapChoice: TapChoice,
  sequence: Sequence,
  teachPip: TeachPip,
  storyCards: StoryCards,
  scene: Scene,
  weatherCount: WeatherCount,
  sillinessDial: SillinessDial,
  talkCard: TalkCard,
  // Builders & Labs (Sprint 6)
  blockCode: BlockCode,
  spinner: Spinner,
  trendLine: TrendLine,
  trainModel: TrainModel,
  chartLab: ChartLab,
  promptLab: PromptLab,
  factCheck: FactCheck,
  codeLab: CodeLab,
  tokenLab: TokenLab,
  rubric: Rubric,
  writeUp: WriteUp,
};

/**
 * Renders the right component for `props.activity.type`. Give it a `key` (e.g. the lesson id) when
 * switching activities so state resets.
 */
export function ActivityView(props: ActivityProps) {
  const C = activityComponents[props.activity.type] as ComponentType<ActivityProps>;
  return <C {...props} />;
}

export default ActivityView;
