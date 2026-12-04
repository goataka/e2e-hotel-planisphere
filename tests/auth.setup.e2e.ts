// 会員ごとにサインインしてセッションを保存する。ログイン後のテストは保存したセッションを使う。
import { test } from '@e2e-dev/web';
import { credentials } from 'e2e';
import { expectPageUrl } from './support/checks.ts';
import { SITE_PATH } from './support/site.ts';
import { SIGN_IN_GOAL } from './support/goals.ts';

test.setup(
  'プレミアム会員でサインインし、セッションを保存する',
  { sessions: ['premiumMember'] },
  async ({ agent, app, browser, screen, session }) => {
    const member = credentials.user('premiumMember');
    await app.open(SITE_PATH.home);

    await agent.act(SIGN_IN_GOAL, { params: { email: member.username, password: member.password } });

    await expectPageUrl({ browser, screen }, SITE_PATH.mypage);
    await session.save('premiumMember');
  },
);

test.setup(
  '一般会員でサインインし、セッションを保存する',
  { sessions: ['normalMember'] },
  async ({ agent, app, browser, screen, session }) => {
    const member = credentials.user('normalMember');
    await app.open(SITE_PATH.home);

    await agent.act(SIGN_IN_GOAL, { params: { email: member.username, password: member.password } });

    await expectPageUrl({ browser, screen }, SITE_PATH.mypage);
    await session.save('normalMember');
  },
);
