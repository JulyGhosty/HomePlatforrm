import assistant from './messages/assistant';
import common from './messages/common';
import detail from './messages/detail';
import guides from './messages/guides';
import home from './messages/home';
import map from './messages/map';
import search from './messages/search';
import settings from './messages/settings';

export const messages = {
  ...assistant,
  ...common,
  ...detail,
  ...guides,
  ...home,
  ...map,
  ...search,
  ...settings,
};

export type MessageKey = keyof typeof messages;
