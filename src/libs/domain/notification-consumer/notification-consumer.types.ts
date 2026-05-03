export type NotificationQueueMessage = {
  eventId: string;
  recipient: string | null;
  message: string;
};

export type QueueHandlingResult = {
  ack: boolean;
  requeue: boolean;
};
