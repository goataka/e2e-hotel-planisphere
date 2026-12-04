// テストで使う fixture の型。e2e と @e2e-dev/web が公開する型から取り出す。

import type { TestFixtures } from 'e2e';
import type { Browser, FrameScreen } from '@e2e-dev/web';

export type App = TestFixtures['app'];
export type Agent = TestFixtures['agent'];
export type Screen = TestFixtures['screen'];
export type { Browser, FrameScreen };
