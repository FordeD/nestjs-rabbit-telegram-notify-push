export type TelegramBotUser = {
  id: number;
  is_bot?: boolean;
  first_name?: string;
  last_name?: string;
  username?: string;
};

export type TelegramBotChat = {
  id: number | string;
  type: string;
  first_name?: string;
  last_name?: string;
  username?: string;
};

export type TelegramBotMessage = {
  message_id: number;
  from?: TelegramBotUser;
  chat: TelegramBotChat;
  text?: string;
};

export type TelegramBotUpdate = {
  update_id: number;
  message?: TelegramBotMessage;
};

export type TelegramBotUpdatesResponse = {
  ok: boolean;
  result: TelegramBotUpdate[];
};
