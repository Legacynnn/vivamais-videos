import { fixture } from '@screens/fixture';

const noop = () => {};
const none = async () => {};

export function useChat() {
  const messages = (fixture().chatMessages as unknown[] | undefined) ?? [];
  return {
    messages,
    outbox: [],
    isConnected: true,
    isLoadingHistory: false,
    hasMore: false,
    typingName: null,
    unreadCount: 0,
    sendText: none,
    sendFile: none,
    retry: noop,
    discard: noop,
    loadMore: none,
    markRead: noop,
    notifyTyping: noop,
  };
}
